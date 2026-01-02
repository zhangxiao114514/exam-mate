from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, status, Query, UploadFile, File
from sqlalchemy.orm import Session
from app.database import get_db
from app.models import User, QuestionBank, Question
from app.schemas import QuestionBankCreate, QuestionBankUpdate, QuestionBankResponse, QuestionCreate, QuestionUpdate, QuestionResponse
from app.auth.auth import get_current_active_user
from app.utils.rbac import has_permission
import json

router = APIRouter()

# 题库管理API

@router.get("/banks", response_model=List[QuestionBankResponse])
def get_question_banks(
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=100),
    is_active: Optional[bool] = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """获取题库列表"""
    # 检查权限
    if not has_permission(current_user, "question_bank:list"):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Permission denied"
        )
    
    # 构建查询
    query = db.query(QuestionBank)
    if is_active is not None:
        query = query.filter(QuestionBank.is_active == is_active)
    
    question_banks = query.offset(skip).limit(limit).all()
    return question_banks

@router.post("/banks", response_model=QuestionBankResponse, status_code=status.HTTP_201_CREATED)
def create_question_bank(
    question_bank_create: QuestionBankCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """创建题库"""
    # 检查权限
    if not has_permission(current_user, "question_bank:create"):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Permission denied"
        )
    
    # 创建题库
    db_question_bank = QuestionBank(
        **question_bank_create.dict(),
        created_by=current_user.id
    )
    db.add(db_question_bank)
    db.commit()
    db.refresh(db_question_bank)
    
    return db_question_bank

@router.get("/banks/{bank_id}", response_model=QuestionBankResponse)
def get_question_bank(
    bank_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """获取题库详情"""
    # 检查权限
    if not has_permission(current_user, "question_bank:detail"):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Permission denied"
        )
    
    question_bank = db.query(QuestionBank).filter(QuestionBank.id == bank_id).first()
    if not question_bank:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Question bank not found"
        )
    
    return question_bank

@router.put("/banks/{bank_id}", response_model=QuestionBankResponse)
def update_question_bank(
    bank_id: int,
    question_bank_update: QuestionBankUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """更新题库"""
    # 检查权限
    if not has_permission(current_user, "question_bank:update"):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Permission denied"
        )
    
    question_bank = db.query(QuestionBank).filter(QuestionBank.id == bank_id).first()
    if not question_bank:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Question bank not found"
        )
    
    # 更新题库信息
    update_data = question_bank_update.dict(exclude_unset=True)
    for field, value in update_data.items():
        setattr(question_bank, field, value)
    
    db.commit()
    db.refresh(question_bank)
    
    return question_bank

@router.delete("/banks/{bank_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_question_bank(
    bank_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """删除题库"""
    # 检查权限
    if not has_permission(current_user, "question_bank:delete"):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Permission denied"
        )
    
    question_bank = db.query(QuestionBank).filter(QuestionBank.id == bank_id).first()
    if not question_bank:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Question bank not found"
        )
    
    # 删除题库
    db.delete(question_bank)
    db.commit()
    
    return None

# 题目管理API

@router.get("/", response_model=List[QuestionResponse])
def get_questions(
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=100),
    bank_id: Optional[int] = None,
    type: Optional[str] = None,
    is_active: Optional[bool] = None,
    difficulty: Optional[float] = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """获取题目列表"""
    # 检查权限
    if not has_permission(current_user, "question:list"):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Permission denied"
        )
    
    # 构建查询
    query = db.query(Question)
    if bank_id:
        query = query.filter(Question.question_bank_id == bank_id)
    if type:
        query = query.filter(Question.type == type)
    if is_active is not None:
        query = query.filter(Question.is_active == is_active)
    if difficulty:
        query = query.filter(Question.difficulty == difficulty)
    
    questions = query.offset(skip).limit(limit).all()
    
    # 转换JSON字段
    for question in questions:
        if question.options:
            question.options = json.loads(question.options)
        if question.correct_answer:
            question.correct_answer = json.loads(question.correct_answer)
    
    return questions

@router.post("/", response_model=QuestionResponse, status_code=status.HTTP_201_CREATED)
def create_question(
    question_create: QuestionCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """创建题目"""
    # 检查权限
    if not has_permission(current_user, "question:create"):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Permission denied"
        )
    
    # 检查题库是否存在
    question_bank = db.query(QuestionBank).filter(QuestionBank.id == question_create.question_bank_id).first()
    if not question_bank:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Question bank not found"
        )
    
    # 转换JSON字段
    question_data = question_create.dict()
    if question_data.get("options"):
        question_data["options"] = json.dumps(question_data["options"])
    if question_data.get("correct_answer"):
        question_data["correct_answer"] = json.dumps(question_data["correct_answer"])
    
    # 创建题目
    db_question = Question(
        **question_data,
        created_by=current_user.id
    )
    db.add(db_question)
    db.commit()
    db.refresh(db_question)
    
    # 转换回JSON对象
    if db_question.options:
        db_question.options = json.loads(db_question.options)
    if db_question.correct_answer:
        db_question.correct_answer = json.loads(db_question.correct_answer)
    
    return db_question

@router.get("/{question_id}", response_model=QuestionResponse)
def get_question(
    question_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """获取题目详情"""
    # 检查权限
    if not has_permission(current_user, "question:detail"):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Permission denied"
        )
    
    question = db.query(Question).filter(Question.id == question_id).first()
    if not question:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Question not found"
        )
    
    # 转换JSON字段
    if question.options:
        question.options = json.loads(question.options)
    if question.correct_answer:
        question.correct_answer = json.loads(question.correct_answer)
    
    return question

@router.put("/{question_id}", response_model=QuestionResponse)
def update_question(
    question_id: int,
    question_update: QuestionUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """更新题目"""
    # 检查权限
    if not has_permission(current_user, "question:update"):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Permission denied"
        )
    
    question = db.query(Question).filter(Question.id == question_id).first()
    if not question:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Question not found"
        )
    
    # 更新题库关联（如果提供）
    if question_update.question_bank_id:
        question_bank = db.query(QuestionBank).filter(QuestionBank.id == question_update.question_bank_id).first()
        if not question_bank:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Question bank not found"
            )
    
    # 转换JSON字段
    update_data = question_update.dict(exclude_unset=True)
    if "options" in update_data:
        update_data["options"] = json.dumps(update_data["options"])
    if "correct_answer" in update_data:
        update_data["correct_answer"] = json.dumps(update_data["correct_answer"])
    
    # 更新题目信息
    for field, value in update_data.items():
        setattr(question, field, value)
    
    db.commit()
    db.refresh(question)
    
    # 转换回JSON对象
    if question.options:
        question.options = json.loads(question.options)
    if question.correct_answer:
        question.correct_answer = json.loads(question.correct_answer)
    
    return question

@router.delete("/{question_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_question(
    question_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """删除题目"""
    # 检查权限
    if not has_permission(current_user, "question:delete"):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Permission denied"
        )
    
    question = db.query(Question).filter(Question.id == question_id).first()
    if not question:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Question not found"
        )
    
    # 删除题目
    db.delete(question)
    db.commit()
    
    return None

# 题目导入导出API

@router.post("/import")
def import_questions(
    bank_id: int,
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """导入题目"""
    # 检查权限
    if not has_permission(current_user, "question:import"):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Permission denied"
        )
    
    # 检查题库是否存在
    question_bank = db.query(QuestionBank).filter(QuestionBank.id == bank_id).first()
    if not question_bank:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Question bank not found"
        )
    
    # 读取文件内容
    content = file.file.read()
    try:
        questions_data = json.loads(content.decode("utf-8"))
    except json.JSONDecodeError:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid JSON format"
        )
    
    # 导入题目
    imported_count = 0
    for question_data in questions_data:
        # 转换JSON字段
        if "options" in question_data:
            question_data["options"] = json.dumps(question_data["options"])
        if "correct_answer" in question_data:
            question_data["correct_answer"] = json.dumps(question_data["correct_answer"])
        
        # 创建题目
        db_question = Question(
            **question_data,
            question_bank_id=bank_id,
            created_by=current_user.id
        )
        db.add(db_question)
        imported_count += 1
    
    db.commit()
    
    return {"message": f"Imported {imported_count} questions successfully"}

@router.get("/export/{bank_id}")
def export_questions(
    bank_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """导出题目"""
    # 检查权限
    if not has_permission(current_user, "question:export"):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Permission denied"
        )
    
    # 检查题库是否存在
    question_bank = db.query(QuestionBank).filter(QuestionBank.id == bank_id).first()
    if not question_bank:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Question bank not found"
        )
    
    # 获取题目列表
    questions = db.query(Question).filter(Question.question_bank_id == bank_id).all()
    
    # 转换为JSON格式
    questions_data = []
    for question in questions:
        question_dict = question.__dict__.copy()
        question_dict.pop("_sa_instance_state")
        question_dict.pop("created_by")
        question_dict.pop("question_bank_id")
        
        # 转换JSON字段
        if question.options:
            question_dict["options"] = json.loads(question.options)
        if question.correct_answer:
            question_dict["correct_answer"] = json.loads(question.correct_answer)
        
        questions_data.append(question_dict)
    
    return {"questions": questions_data, "bank_name": question_bank.name}