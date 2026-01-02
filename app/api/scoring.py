from typing import List, Optional, Dict, Any
from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session
from app.database import get_db
from app.models import User, Score, ScoreDetail, UserAnswer, AnswerSheetItem, Question
from app.schemas import ScoreResponse, ScoreUpdate, ScoreDetailResponse, ScoreDetailUpdate
from app.auth.auth import get_current_active_user
from app.utils.rbac import has_permission
import json
import difflib

router = APIRouter()

# 评分管理API

@router.get("/", response_model=List[ScoreResponse])
def get_scores(
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=100),
    user_id: Optional[int] = None,
    answer_sheet_id: Optional[int] = None,
    status: Optional[str] = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """获取成绩列表"""
    # 检查权限
    if not has_permission(current_user, "score:list"):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Permission denied"
        )
    
    # 构建查询
    query = db.query(Score)
    if user_id:
        query = query.filter(Score.user_id == user_id)
    if answer_sheet_id:
        query = query.filter(Score.answer_sheet_id == answer_sheet_id)
    if status:
        query = query.filter(Score.status == status)
    
    scores = query.offset(skip).limit(limit).all()
    return scores

@router.get("/{score_id}", response_model=ScoreResponse)
def get_score(
    score_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """获取成绩详情"""
    # 检查权限
    if not has_permission(current_user, "score:detail"):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Permission denied"
        )
    
    score = db.query(Score).filter(Score.id == score_id).first()
    if not score:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Score not found"
        )
    
    return score

@router.get("/{score_id}/details", response_model=List[ScoreDetailResponse])
def get_score_details(
    score_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """获取成绩详情列表"""
    # 检查权限
    if not has_permission(current_user, "score:detail_list"):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Permission denied"
        )
    
    # 检查成绩是否存在
    score = db.query(Score).filter(Score.id == score_id).first()
    if not score:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Score not found"
        )
    
    details = db.query(ScoreDetail).filter(ScoreDetail.score_id == score_id).all()
    return details

@router.put("/details/{detail_id}", response_model=ScoreDetailResponse)
def update_score_detail(
    detail_id: int,
    detail_update: ScoreDetailUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """更新成绩详情"""
    # 检查权限
    if not has_permission(current_user, "score:update_detail"):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Permission denied"
        )
    
    detail = db.query(ScoreDetail).filter(ScoreDetail.id == detail_id).first()
    if not detail:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Score detail not found"
        )
    
    # 更新成绩详情
    update_data = detail_update.dict(exclude_unset=True)
    for field, value in update_data.items():
        setattr(detail, field, value)
    
    db.commit()
    db.refresh(detail)
    
    # 更新总分
    update_total_score(detail.score_id, db)
    
    return detail

@router.post("/manual", response_model=ScoreResponse)
def manual_score(
    data: dict,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """人工评分"""
    # 检查权限
    if not has_permission(current_user, "score:manual_score"):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Permission denied"
        )
    
    # 获取参数
    answer_sheet_id = data.get("answer_sheet_id")
    total_score = data.get("total_score")
    correct_count = data.get("correct_count")
    wrong_count = data.get("wrong_count")
    comments = data.get("comments", "")
    
    if not answer_sheet_id or not total_score:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Missing required parameters"
        )
    
    # 获取用户ID
    # 这里简化处理，假设从请求中获取user_id
    user_id = data.get("user_id")
    if not user_id:
        # 从用户答题记录中获取用户ID
        user_answer = db.query(UserAnswer).filter(
            UserAnswer.answer_sheet_id == answer_sheet_id
        ).first()
        if user_answer:
            user_id = user_answer.user_id
        else:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="User not found for this answer sheet"
            )
    
    # 检查是否已存在成绩记录
    existing_score = db.query(Score).filter(
        Score.user_id == user_id,
        Score.answer_sheet_id == answer_sheet_id
    ).first()
    
    if existing_score:
        # 更新现有成绩
        existing_score.total_score = total_score
        existing_score.status = "completed"
        existing_score.scored_by = current_user.id
        db.commit()
        db.refresh(existing_score)
        return existing_score
    else:
        # 创建新成绩记录
        score = Score(
            user_id=user_id,
            answer_sheet_id=answer_sheet_id,
            total_score=total_score,
            status="completed",
            scored_by=current_user.id
        )
        db.add(score)
        db.commit()
        db.refresh(score)
        return score

# 自动评分API

@router.post("/auto-score/{answer_sheet_id}/{user_id}")
def auto_score_answer_sheet(
    answer_sheet_id: int,
    user_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """自动评分答题卡"""
    # 检查权限
    if not has_permission(current_user, "score:auto_score"):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Permission denied"
        )
    
    # 获取用户答题记录
    user_answers = db.query(UserAnswer).filter(
        UserAnswer.answer_sheet_id == answer_sheet_id,
        UserAnswer.user_id == user_id
    ).all()
    
    if not user_answers:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="No answers found for this user and answer sheet"
        )
    
    # 检查是否已存在成绩记录
    existing_score = db.query(Score).filter(
        Score.user_id == user_id,
        Score.answer_sheet_id == answer_sheet_id
    ).first()
    
    if existing_score:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Score already exists for this user and answer sheet"
        )
    
    # 创建成绩记录
    score = Score(
        user_id=user_id,
        answer_sheet_id=answer_sheet_id,
        total_score=0.0,
        status="pending",
        scored_by=current_user.id
    )
    db.add(score)
    db.commit()
    db.refresh(score)
    
    # 开始评分
    total_score = 0.0
    all_graded = True
    
    for user_answer in user_answers:
        # 获取答题卡题目项
        item = db.query(AnswerSheetItem).filter(
            AnswerSheetItem.id == user_answer.answer_sheet_item_id
        ).first()
        if not item:
            continue
        
        # 获取题目
        question = db.query(Question).filter(Question.id == item.question_id).first()
        if not question:
            continue
        
        # 转换JSON字段
        if question.options:
            question.options = json.loads(question.options)
        if question.correct_answer:
            question.correct_answer = json.loads(question.correct_answer)
        
        # 获取用户答案
        user_answer_data = json.loads(user_answer.answer)
        
        # 自动评分
        scored_points, comments, scoring_criteria = auto_grade_question(
            question, user_answer_data, item.score
        )
        
        total_score += scored_points
        
        # 检查是否所有题目都已评分
        if question.type in ["short_answer", "essay"]:
            all_graded = False
        
        # 创建成绩详情
        score_detail = ScoreDetail(
            score_id=score.id,
            user_answer_id=user_answer.id,
            score=scored_points,
            comments=comments,
            scoring_criteria=scoring_criteria
        )
        db.add(score_detail)
    
    # 更新总分和状态
    score.total_score = total_score
    if all_graded:
        score.status = "completed"
    else:
        score.status = "partial"
    
    db.commit()
    db.refresh(score)
    
    return {
        "message": "Auto scoring completed",
        "score_id": score.id,
        "total_score": score.total_score,
        "status": score.status
    }

# 辅助函数：自动评分题目
def auto_grade_question(question, user_answer, full_score):
    """自动评分题目
    
    Args:
        question: 题目对象
        user_answer: 用户答案
        full_score: 题目满分
    
    Returns:
        得分、评语、评分标准
    """
    if question.type == "single_choice":
        # 单选题评分
        if user_answer == question.correct_answer:
            return full_score, "回答正确", "答案匹配正确选项"
        else:
            return 0.0, "回答错误", "答案与正确选项不匹配"
    
    elif question.type == "multiple_choice":
        # 多选题评分
        # 计算正确选项数量
        correct_options = set(question.correct_answer)
        user_options = set(user_answer)
        
        # 计算交集和并集
        intersection = correct_options.intersection(user_options)
        union = correct_options.union(user_options)
        
        # 使用Jaccard相似度计算得分
        if len(union) == 0:
            similarity = 1.0
        else:
            similarity = len(intersection) / len(union)
        
        # 根据相似度计算得分
        scored_points = similarity * full_score
        
        if similarity == 1.0:
            return scored_points, "回答完全正确", "所有选项都正确"
        elif similarity > 0.5:
            return scored_points, "回答部分正确", f"正确选项: {list(correct_options)}, 你的选项: {list(user_options)}"
        else:
            return scored_points, "回答错误", f"正确选项: {list(correct_options)}, 你的选项: {list(user_options)}"
    
    elif question.type == "true_false":
        # 判断题评分
        if user_answer == question.correct_answer:
            return full_score, "回答正确", "答案匹配正确选项"
        else:
            return 0.0, "回答错误", "答案与正确选项不匹配"
    
    elif question.type == "fill_blank":
        # 填空题评分
        # 支持多个空的情况
        if isinstance(question.correct_answer, list):
            # 多个空
            total_correct = 0
            for i, (correct, user) in enumerate(zip(question.correct_answer, user_answer)):
                if isinstance(correct, list):
                    # 支持多个正确答案
                    if user in correct:
                        total_correct += 1
                else:
                    # 单个正确答案
                    if user.strip().lower() == correct.strip().lower():
                        total_correct += 1
            
            similarity = total_correct / len(question.correct_answer)
            scored_points = similarity * full_score
            
            return scored_points, f"{total_correct}/{len(question.correct_answer)}个空回答正确", f"共{len(question.correct_answer)}个空，正确{total_correct}个"
        else:
            # 单个空
            if isinstance(question.correct_answer, list):
                # 支持多个正确答案
                if user_answer in question.correct_answer:
                    return full_score, "回答正确", "答案匹配正确选项"
                else:
                    return 0.0, "回答错误", f"正确答案: {question.correct_answer}"
            else:
                # 单个正确答案
                if user_answer.strip().lower() == question.correct_answer.strip().lower():
                    return full_score, "回答正确", "答案匹配正确选项"
                else:
                    return 0.0, "回答错误", f"正确答案: {question.correct_answer}"
    
    elif question.type in ["short_answer", "essay"]:
        # 主观题辅助评分
        # 关键词匹配
        keywords = extract_keywords(question.correct_answer)
        user_keywords = extract_keywords(user_answer)
        
        # 计算关键词匹配度
        if keywords:
            matched_keywords = set(keywords).intersection(set(user_keywords))
            keyword_match_rate = len(matched_keywords) / len(keywords)
        else:
            keyword_match_rate = 0.0
        
        # 计算文本相似度
        text_similarity = calculate_text_similarity(str(question.correct_answer), str(user_answer))
        
        # 综合评分（主观题暂不自动打分，只提供参考）
        reference_score = (keyword_match_rate * 0.6 + text_similarity * 0.4) * full_score
        
        return 0.0, f"主观题需要人工评分，参考分数: {reference_score:.2f}, 关键词匹配率: {keyword_match_rate:.2f}, 文本相似度: {text_similarity:.2f}", f"关键词: {keywords}, 匹配关键词: {list(matched_keywords)}"
    
    else:
        return 0.0, "暂不支持该题型自动评分", "不支持的题型"

# 辅助函数：提取关键词
def extract_keywords(text: str) -> List[str]:
    """从文本中提取关键词"""
    # 简单实现：提取中文关键词（这里使用简单的分词，实际项目中可使用更复杂的NLP库）
    import jieba
    return list(jieba.cut(text))

# 辅助函数：计算文本相似度
def calculate_text_similarity(text1: str, text2: str) -> float:
    """计算两个文本的相似度"""
    return difflib.SequenceMatcher(None, text1, text2).ratio()

# 辅助函数：更新总分
def update_total_score(score_id: int, db: Session):
    """更新总分"""
    score = db.query(Score).filter(Score.id == score_id).first()
    if score:
        # 计算总分
        details = db.query(ScoreDetail).filter(ScoreDetail.score_id == score_id).all()
        total_score = sum(detail.score for detail in details)
        score.total_score = total_score
        
        # 检查是否所有题目都已评分
        all_graded = True
        for detail in details:
            if detail.score is None or detail.score == 0:
                user_answer = db.query(UserAnswer).filter(UserAnswer.id == detail.user_answer_id).first()
                if user_answer:
                    item = db.query(AnswerSheetItem).filter(AnswerSheetItem.id == user_answer.answer_sheet_item_id).first()
                    if item:
                        question = db.query(Question).filter(Question.id == item.question_id).first()
                        if question and question.type in ["short_answer", "essay"]:
                            all_graded = False
        
        if all_graded:
            score.status = "completed"
        else:
            score.status = "partial"
        
        db.commit()

# 安装jieba依赖
try:
    import jieba
except ImportError:
    import subprocess
    import sys
    subprocess.check_call([sys.executable, "-m", "pip", "install", "jieba"])