from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session
from sqlalchemy.sql import func
from app.database import get_db
from app.models import User, Exam, ExamSession, ExamQuestion, ExamParticipant, ExamResult
from app.schemas import (
    ExamCreate, ExamUpdate, ExamResponse,
    ExamSessionCreate, ExamSessionUpdate, ExamSessionResponse,
    ExamQuestionCreate, ExamQuestionUpdate, ExamQuestionResponse, ExamQuestionDetailResponse,
    ExamParticipantCreate, ExamParticipantUpdate, ExamParticipantResponse, ExamParticipantDetailResponse,
    ExamResultCreate, ExamResultUpdate, ExamResultResponse, ExamResultDetailResponse
)
from app.auth.auth import get_current_active_user
from app.utils.rbac import has_permission

router = APIRouter()

# 考试管理API

@router.get("/", response_model=List[ExamResponse])
async def get_exams(
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=100),
    status: Optional[str] = None,
    subject: Optional[str] = None,
    is_public: Optional[bool] = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """获取考试列表"""
    # 检查权限
    if not has_permission(current_user, "exam:list"):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Permission denied"
        )
    
    # 构建查询
    query = db.query(Exam)
    
    if status:
        query = query.filter(Exam.status == status)
    if subject:
        query = query.filter(Exam.subject == subject)
    if is_public is not None:
        query = query.filter(Exam.is_public == is_public)
    
    # 只有非管理员只能查看自己创建的公开考试
    if not any(role.name == "admin" for role in current_user.roles):
        query = query.filter((Exam.is_public == True) | (Exam.created_by == current_user.id))
    
    exams = query.offset(skip).limit(limit).all()
    return exams

@router.post("/", response_model=ExamResponse, status_code=status.HTTP_201_CREATED)
async def create_exam(
    exam_create: ExamCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """创建考试"""
    # 检查权限
    if not has_permission(current_user, "exam:create"):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Permission denied"
        )
    
    # 创建考试
    db_exam = Exam(
        **exam_create.dict(),
        created_by=current_user.id
    )
    db.add(db_exam)
    db.commit()
    db.refresh(db_exam)
    
    return db_exam

@router.get("/{exam_id}", response_model=ExamResponse)
async def get_exam(
    exam_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """获取考试详情"""
    # 检查权限
    if not has_permission(current_user, "exam:detail"):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Permission denied"
        )
    
    exam = db.query(Exam).filter(Exam.id == exam_id).first()
    if not exam:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Exam not found"
        )
    
    # 检查访问权限
    if not any(role.name == "admin" for role in current_user.roles):
        if exam.is_public is False and exam.created_by != current_user.id:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="You don't have permission to access this exam"
            )
    
    return exam

@router.put("/{exam_id}", response_model=ExamResponse)
async def update_exam(
    exam_id: int,
    exam_update: ExamUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """更新考试"""
    # 检查权限
    if not has_permission(current_user, "exam:update"):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Permission denied"
        )
    
    exam = db.query(Exam).filter(Exam.id == exam_id).first()
    if not exam:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Exam not found"
        )
    
    # 检查修改权限
    if not any(role.name == "admin" for role in current_user.roles) and exam.created_by != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You don't have permission to modify this exam"
        )
    
    # 更新考试信息
    update_data = exam_update.dict(exclude_unset=True)
    for field, value in update_data.items():
        setattr(exam, field, value)
    
    db.commit()
    db.refresh(exam)
    
    return exam

@router.delete("/{exam_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_exam(
    exam_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """删除考试"""
    # 检查权限
    if not has_permission(current_user, "exam:delete"):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Permission denied"
        )
    
    exam = db.query(Exam).filter(Exam.id == exam_id).first()
    if not exam:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Exam not found"
        )
    
    # 检查删除权限
    if not any(role.name == "admin" for role in current_user.roles) and exam.created_by != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You don't have permission to delete this exam"
        )
    
    # 删除考试
    db.delete(exam)
    db.commit()
    
    return None

# 考试场次管理API

@router.get("/{exam_id}/sessions", response_model=List[ExamSessionResponse])
async def get_exam_sessions(
    exam_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """获取考试场次列表"""
    # 检查权限
    if not has_permission(current_user, "exam_session:list"):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Permission denied"
        )
    
    # 检查考试是否存在
    exam = db.query(Exam).filter(Exam.id == exam_id).first()
    if not exam:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Exam not found"
        )
    
    sessions = db.query(ExamSession).filter(ExamSession.exam_id == exam_id).all()
    return sessions

@router.post("/{exam_id}/sessions", response_model=ExamSessionResponse, status_code=status.HTTP_201_CREATED)
async def create_exam_session(
    exam_id: int,
    session_create: ExamSessionCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """创建考试场次"""
    # 检查权限
    if not has_permission(current_user, "exam_session:create"):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Permission denied"
        )
    
    # 检查考试是否存在
    exam = db.query(Exam).filter(Exam.id == exam_id).first()
    if not exam:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Exam not found"
        )
    
    # 检查创建权限
    if not any(role.name == "admin" for role in current_user.roles) and exam.created_by != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You don't have permission to create sessions for this exam"
        )
    
    # 创建考试场次
    db_session = ExamSession(
        **session_create.dict(),
        exam_id=exam_id
    )
    db.add(db_session)
    db.commit()
    db.refresh(db_session)
    
    return db_session

@router.get("/sessions/{session_id}", response_model=ExamSessionResponse)
async def get_exam_session(
    session_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """获取考试场次详情"""
    # 检查权限
    if not has_permission(current_user, "exam_session:detail"):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Permission denied"
        )
    
    session = db.query(ExamSession).filter(ExamSession.id == session_id).first()
    if not session:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Exam session not found"
        )
    
    return session

@router.put("/sessions/{session_id}", response_model=ExamSessionResponse)
async def update_exam_session(
    session_id: int,
    session_update: ExamSessionUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """更新考试场次"""
    # 检查权限
    if not has_permission(current_user, "exam_session:update"):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Permission denied"
        )
    
    # 检查场次是否存在
    session = db.query(ExamSession).filter(ExamSession.id == session_id).first()
    if not session:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Exam session not found"
        )
    
    # 检查考试
    exam = db.query(Exam).filter(Exam.id == session.exam_id).first()
    if not exam:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Exam not found"
        )
    
    # 检查修改权限
    if not any(role.name == "admin" for role in current_user.roles) and exam.created_by != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You don't have permission to update this session"
        )
    
    # 更新场次信息
    update_data = session_update.dict(exclude_unset=True)
    for field, value in update_data.items():
        setattr(session, field, value)
    
    db.commit()
    db.refresh(session)
    
    return session

@router.delete("/sessions/{session_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_exam_session(
    session_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """删除考试场次"""
    # 检查权限
    if not has_permission(current_user, "exam_session:delete"):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Permission denied"
        )
    
    # 检查场次是否存在
    session = db.query(ExamSession).filter(ExamSession.id == session_id).first()
    if not session:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Exam session not found"
        )
    
    # 检查考试
    exam = db.query(Exam).filter(Exam.id == session.exam_id).first()
    if not exam:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Exam not found"
        )
    
    # 检查删除权限
    if not any(role.name == "admin" for role in current_user.roles) and exam.created_by != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You don't have permission to delete this session"
        )
    
    # 删除场次
    db.delete(session)
    db.commit()
    
    return None

# 考试题目关联管理API

@router.get("/{exam_id}/questions", response_model=List[ExamQuestionResponse])
async def get_exam_questions(
    exam_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """获取考试题目列表"""
    # 检查权限
    if not has_permission(current_user, "exam_question:list"):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Permission denied"
        )
    
    # 检查考试是否存在
    exam = db.query(Exam).filter(Exam.id == exam_id).first()
    if not exam:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Exam not found"
        )
    
    questions = db.query(ExamQuestion).filter(ExamQuestion.exam_id == exam_id).order_by(ExamQuestion.question_order).all()
    return questions

@router.post("/{exam_id}/questions", response_model=ExamQuestionResponse, status_code=status.HTTP_201_CREATED)
async def create_exam_question(
    exam_id: int,
    question_create: ExamQuestionCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """添加考试题目"""
    # 检查权限
    if not has_permission(current_user, "exam_question:create"):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Permission denied"
        )
    
    # 检查考试是否存在
    exam = db.query(Exam).filter(Exam.id == exam_id).first()
    if not exam:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Exam not found"
        )
    
    # 检查题目是否存在
    from app.models import Question
    question = db.query(Question).filter(Question.id == question_create.question_id).first()
    if not question:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Question not found"
        )
    
    # 检查创建权限
    if not any(role.name == "admin" for role in current_user.roles) and exam.created_by != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You don't have permission to add questions to this exam"
        )
    
    # 创建考试题目关联
    db_exam_question = ExamQuestion(
        **question_create.dict(),
        exam_id=exam_id
    )
    db.add(db_exam_question)
    
    # 更新考试总分
    exam.total_score += question_create.assigned_score
    
    db.commit()
    db.refresh(db_exam_question)
    
    return db_exam_question

@router.delete("/questions/{exam_question_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_exam_question(
    exam_question_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """删除考试题目"""
    # 检查权限
    if not has_permission(current_user, "exam_question:delete"):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Permission denied"
        )
    
    # 检查考试题目关联是否存在
    exam_question = db.query(ExamQuestion).filter(ExamQuestion.id == exam_question_id).first()
    if not exam_question:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Exam question not found"
        )
    
    # 检查考试
    exam = db.query(Exam).filter(Exam.id == exam_question.exam_id).first()
    if not exam:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Exam not found"
        )
    
    # 检查删除权限
    if not any(role.name == "admin" for role in current_user.roles) and exam.created_by != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You don't have permission to delete questions from this exam"
        )
    
    # 更新考试总分
    exam.total_score -= exam_question.assigned_score
    
    # 删除考试题目关联
    db.delete(exam_question)
    db.commit()
    
    return None

# 考试参与者管理API

@router.get("/{exam_id}/participants", response_model=List[ExamParticipantResponse])
async def get_exam_participants(
    exam_id: int,
    status: Optional[str] = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """获取考试参与者列表"""
    # 检查权限
    if not has_permission(current_user, "exam_participant:list"):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Permission denied"
        )
    
    # 检查考试是否存在
    exam = db.query(Exam).filter(Exam.id == exam_id).first()
    if not exam:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Exam not found"
        )
    
    # 构建查询
    query = db.query(ExamParticipant).filter(ExamParticipant.exam_id == exam_id)
    
    if status:
        query = query.filter(ExamParticipant.status == status)
    
    participants = query.all()
    return participants

@router.post("/{exam_id}/participants", response_model=ExamParticipantResponse, status_code=status.HTTP_201_CREATED)
async def add_exam_participant(
    exam_id: int,
    participant_create: ExamParticipantCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """添加考试参与者"""
    # 检查权限
    if not has_permission(current_user, "exam_participant:create"):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Permission denied"
        )
    
    # 检查考试是否存在
    exam = db.query(Exam).filter(Exam.id == exam_id).first()
    if not exam:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Exam not found"
        )
    
    # 检查场次是否存在
    session = db.query(ExamSession).filter(ExamSession.id == participant_create.session_id).first()
    if not session:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Exam session not found"
        )
    
    # 检查用户是否存在
    user = db.query(User).filter(User.id == participant_create.user_id).first()
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found"
        )
    
    # 检查创建权限
    if not any(role.name == "admin" for role in current_user.roles) and exam.created_by != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You don't have permission to add participants to this exam"
        )
    
    # 检查用户是否已经是该考试的参与者
    existing_participant = db.query(ExamParticipant).filter(
        ExamParticipant.exam_id == exam_id,
        ExamParticipant.user_id == participant_create.user_id
    ).first()
    if existing_participant:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="User is already a participant of this exam"
        )
    
    # 创建考试参与者
    db_participant = ExamParticipant(
        **participant_create.dict(),
        exam_id=exam_id
    )
    db.add(db_participant)
    db.commit()
    db.refresh(db_participant)
    
    return db_participant

@router.put("/participants/{participant_id}", response_model=ExamParticipantResponse)
async def update_exam_participant(
    participant_id: int,
    participant_update: ExamParticipantUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """更新考试参与者状态"""
    # 检查权限
    if not has_permission(current_user, "exam_participant:update"):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Permission denied"
        )
    
    # 检查参与者是否存在
    participant = db.query(ExamParticipant).filter(ExamParticipant.id == participant_id).first()
    if not participant:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Exam participant not found"
        )
    
    # 检查考试
    exam = db.query(Exam).filter(Exam.id == participant.exam_id).first()
    if not exam:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Exam not found"
        )
    
    # 检查修改权限
    if not any(role.name == "admin" for role in current_user.roles) and exam.created_by != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You don't have permission to update this participant"
        )
    
    # 更新参与者信息
    update_data = participant_update.dict(exclude_unset=True)
    for field, value in update_data.items():
        setattr(participant, field, value)
    
    db.commit()
    db.refresh(participant)
    
    return participant

@router.delete("/participants/{participant_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_exam_participant(
    participant_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """删除考试参与者"""
    # 检查权限
    if not has_permission(current_user, "exam_participant:delete"):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Permission denied"
        )
    
    # 检查参与者是否存在
    participant = db.query(ExamParticipant).filter(ExamParticipant.id == participant_id).first()
    if not participant:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Exam participant not found"
        )
    
    # 检查考试
    exam = db.query(Exam).filter(Exam.id == participant.exam_id).first()
    if not exam:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Exam not found"
        )
    
    # 检查删除权限
    if not any(role.name == "admin" for role in current_user.roles) and exam.created_by != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You don't have permission to delete this participant"
        )
    
    # 删除参与者
    db.delete(participant)
    db.commit()
    
    return None

# 考试结果管理API

@router.get("/{exam_id}/results", response_model=List[ExamResultResponse])
async def get_exam_results(
    exam_id: int,
    status: Optional[str] = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """获取考试结果列表"""
    # 检查权限
    if not has_permission(current_user, "exam_result:list"):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Permission denied"
        )
    
    # 检查考试是否存在
    exam = db.query(Exam).filter(Exam.id == exam_id).first()
    if not exam:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Exam not found"
        )
    
    # 构建查询
    query = db.query(ExamResult).join(ExamParticipant).filter(ExamParticipant.exam_id == exam_id)
    
    if status:
        query = query.filter(ExamResult.score_status == status)
    
    results = query.all()
    return results

@router.get("/results/{result_id}", response_model=ExamResultDetailResponse)
async def get_exam_result(
    result_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """获取考试结果详情"""
    # 检查权限
    if not has_permission(current_user, "exam_result:detail"):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Permission denied"
        )
    
    # 检查结果是否存在
    result = db.query(ExamResult).filter(ExamResult.id == result_id).first()
    if not result:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Exam result not found"
        )
    
    return result

@router.put("/results/{result_id}", response_model=ExamResultResponse)
async def update_exam_result(
    result_id: int,
    result_update: ExamResultUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """更新考试结果"""
    # 检查权限
    if not has_permission(current_user, "exam_result:update"):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Permission denied"
        )
    
    # 检查结果是否存在
    result = db.query(ExamResult).filter(ExamResult.id == result_id).first()
    if not result:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Exam result not found"
        )
    
    # 检查参与者和考试
    participant = db.query(ExamParticipant).filter(ExamParticipant.id == result.participant_id).first()
    if not participant:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Exam participant not found"
        )
    
    exam = db.query(Exam).filter(Exam.id == participant.exam_id).first()
    if not exam:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Exam not found"
        )
    
    # 检查修改权限
    if not any(role.name == "admin" for role in current_user.roles) and exam.created_by != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You don't have permission to update this result"
        )
    
    # 更新结果信息
    update_data = result_update.dict(exclude_unset=True)
    for field, value in update_data.items():
        setattr(result, field, value)
    
    # 设置评分人和评分时间
    if result_update.score_status == "completed" and not result.scored_by:
        result.scored_by = current_user.id
        result.scored_at = db.query(func.now()).scalar()
    
    db.commit()
    db.refresh(result)
    
    return result