from typing import List, Optional, Dict, Any
from fastapi import APIRouter, Depends, HTTPException, status, Query, Response
from fastapi.responses import StreamingResponse
from sqlalchemy.orm import Session
from app.database import get_db
from app.models import User, AnswerSheetTemplate, AnswerSheet, AnswerSheetItem, Question
from app.schemas import (
    AnswerSheetTemplateCreate, AnswerSheetTemplateUpdate, AnswerSheetTemplateResponse,
    AnswerSheetCreate, AnswerSheetUpdate, AnswerSheetResponse,
    AnswerSheetItemCreate, AnswerSheetItemUpdate, AnswerSheetItemResponse
)
from app.auth.auth import get_current_active_user
from app.utils.rbac import has_permission
import json
import io
from reportlab.lib.pagesizes import A4, landscape
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import cm, mm
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, Image
from reportlab.lib.enums import TA_CENTER, TA_LEFT, TA_RIGHT
from reportlab.lib import colors

router = APIRouter()

# 答题卡模板管理API

@router.get("/templates", response_model=List[AnswerSheetTemplateResponse])
def get_answer_sheet_templates(
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=100),
    is_active: Optional[bool] = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """获取答题卡模板列表"""
    # 检查权限
    if not has_permission(current_user, "answer_sheet_template:list"):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Permission denied"
        )
    
    # 构建查询
    query = db.query(AnswerSheetTemplate)
    if is_active is not None:
        query = query.filter(AnswerSheetTemplate.is_active == is_active)
    
    templates = query.offset(skip).limit(limit).all()
    
    # 转换JSON字段
    for template in templates:
        if template.config:
            template.config = json.loads(template.config)
    
    return templates

@router.post("/templates", response_model=AnswerSheetTemplateResponse, status_code=status.HTTP_201_CREATED)
def create_answer_sheet_template(
    template_create: AnswerSheetTemplateCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """创建答题卡模板"""
    # 检查权限
    if not has_permission(current_user, "answer_sheet_template:create"):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Permission denied"
        )
    
    # 转换JSON字段
    template_data = template_create.dict()
    if template_data.get("config"):
        template_data["config"] = json.dumps(template_data["config"])
    
    # 创建模板
    db_template = AnswerSheetTemplate(
        **template_data,
        created_by=current_user.id
    )
    db.add(db_template)
    db.commit()
    db.refresh(db_template)
    
    # 转换回JSON对象
    if db_template.config:
        db_template.config = json.loads(db_template.config)
    
    return db_template

@router.get("/templates/{template_id}", response_model=AnswerSheetTemplateResponse)
def get_answer_sheet_template(
    template_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """获取答题卡模板详情"""
    # 检查权限
    if not has_permission(current_user, "answer_sheet_template:detail"):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Permission denied"
        )
    
    template = db.query(AnswerSheetTemplate).filter(AnswerSheetTemplate.id == template_id).first()
    if not template:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Answer sheet template not found"
        )
    
    # 转换JSON字段
    if template.config:
        template.config = json.loads(template.config)
    
    return template

@router.put("/templates/{template_id}", response_model=AnswerSheetTemplateResponse)
def update_answer_sheet_template(
    template_id: int,
    template_update: AnswerSheetTemplateUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """更新答题卡模板"""
    # 检查权限
    if not has_permission(current_user, "answer_sheet_template:update"):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Permission denied"
        )
    
    template = db.query(AnswerSheetTemplate).filter(AnswerSheetTemplate.id == template_id).first()
    if not template:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Answer sheet template not found"
        )
    
    # 转换JSON字段
    update_data = template_update.dict(exclude_unset=True)
    if "config" in update_data:
        update_data["config"] = json.dumps(update_data["config"])
    
    # 更新模板信息
    for field, value in update_data.items():
        setattr(template, field, value)
    
    db.commit()
    db.refresh(template)
    
    # 转换回JSON对象
    if template.config:
        template.config = json.loads(template.config)
    
    return template

@router.delete("/templates/{template_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_answer_sheet_template(
    template_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """删除答题卡模板"""
    # 检查权限
    if not has_permission(current_user, "answer_sheet_template:delete"):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Permission denied"
        )
    
    template = db.query(AnswerSheetTemplate).filter(AnswerSheetTemplate.id == template_id).first()
    if not template:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Answer sheet template not found"
        )
    
    # 删除模板
    db.delete(template)
    db.commit()
    
    return None

# 答题卡管理API

@router.get("/", response_model=List[AnswerSheetResponse])
def get_answer_sheets(
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=100),
    is_published: Optional[bool] = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """获取答题卡列表"""
    # 检查权限
    if not has_permission(current_user, "answer_sheet:list"):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Permission denied"
        )
    
    # 构建查询
    query = db.query(AnswerSheet)
    if is_published is not None:
        query = query.filter(AnswerSheet.is_published == is_published)
    
    answer_sheets = query.offset(skip).limit(limit).all()
    return answer_sheets

@router.post("/", response_model=AnswerSheetResponse, status_code=status.HTTP_201_CREATED)
def create_answer_sheet(
    answer_sheet_create: AnswerSheetCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """创建答题卡"""
    # 检查权限
    if not has_permission(current_user, "answer_sheet:create"):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Permission denied"
        )
    
    # 检查模板是否存在
    if answer_sheet_create.template_id:
        template = db.query(AnswerSheetTemplate).filter(AnswerSheetTemplate.id == answer_sheet_create.template_id).first()
        if not template:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Answer sheet template not found"
            )
    
    # 创建答题卡
    db_answer_sheet = AnswerSheet(
        **answer_sheet_create.dict(),
        created_by=current_user.id
    )
    db.add(db_answer_sheet)
    db.commit()
    db.refresh(db_answer_sheet)
    
    return db_answer_sheet

@router.get("/{answer_sheet_id}", response_model=AnswerSheetResponse)
def get_answer_sheet(
    answer_sheet_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """获取答题卡详情"""
    # 检查权限
    if not has_permission(current_user, "answer_sheet:detail"):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Permission denied"
        )
    
    answer_sheet = db.query(AnswerSheet).filter(AnswerSheet.id == answer_sheet_id).first()
    if not answer_sheet:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Answer sheet not found"
        )
    
    return answer_sheet

@router.put("/{answer_sheet_id}", response_model=AnswerSheetResponse)
def update_answer_sheet(
    answer_sheet_id: int,
    answer_sheet_update: AnswerSheetUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """更新答题卡"""
    # 检查权限
    if not has_permission(current_user, "answer_sheet:update"):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Permission denied"
        )
    
    answer_sheet = db.query(AnswerSheet).filter(AnswerSheet.id == answer_sheet_id).first()
    if not answer_sheet:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Answer sheet not found"
        )
    
    # 更新模板关联（如果提供）
    if answer_sheet_update.template_id:
        template = db.query(AnswerSheetTemplate).filter(AnswerSheetTemplate.id == answer_sheet_update.template_id).first()
        if not template:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Answer sheet template not found"
            )
    
    # 更新答题卡信息
    update_data = answer_sheet_update.dict(exclude_unset=True)
    for field, value in update_data.items():
        setattr(answer_sheet, field, value)
    
    db.commit()
    db.refresh(answer_sheet)
    
    return answer_sheet

@router.delete("/{answer_sheet_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_answer_sheet(
    answer_sheet_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """删除答题卡"""
    # 检查权限
    if not has_permission(current_user, "answer_sheet:delete"):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Permission denied"
        )
    
    answer_sheet = db.query(AnswerSheet).filter(AnswerSheet.id == answer_sheet_id).first()
    if not answer_sheet:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Answer sheet not found"
        )
    
    # 删除答题卡
    db.delete(answer_sheet)
    db.commit()
    
    return None

# 答题卡题目项管理API

@router.get("/{answer_sheet_id}/items", response_model=List[AnswerSheetItemResponse])
def get_answer_sheet_items(
    answer_sheet_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """获取答题卡题目项列表"""
    # 检查权限
    if not has_permission(current_user, "answer_sheet_item:list"):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Permission denied"
        )
    
    # 检查答题卡是否存在
    answer_sheet = db.query(AnswerSheet).filter(AnswerSheet.id == answer_sheet_id).first()
    if not answer_sheet:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Answer sheet not found"
        )
    
    items = db.query(AnswerSheetItem).filter(AnswerSheetItem.answer_sheet_id == answer_sheet_id).order_by(AnswerSheetItem.question_order).all()
    return items

@router.post("/{answer_sheet_id}/items", response_model=AnswerSheetItemResponse, status_code=status.HTTP_201_CREATED)
def create_answer_sheet_item(
    answer_sheet_id: int,
    item_create: AnswerSheetItemCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """创建答题卡题目项"""
    # 检查权限
    if not has_permission(current_user, "answer_sheet_item:create"):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Permission denied"
        )
    
    # 检查答题卡是否存在
    answer_sheet = db.query(AnswerSheet).filter(AnswerSheet.id == answer_sheet_id).first()
    if not answer_sheet:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Answer sheet not found"
        )
    
    # 检查题目是否存在
    question = db.query(Question).filter(Question.id == item_create.question_id).first()
    if not question:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Question not found"
        )
    
    # 创建答题卡题目项
    db_item = AnswerSheetItem(
        **item_create.dict(),
        answer_sheet_id=answer_sheet_id
    )
    db.add(db_item)
    db.commit()
    db.refresh(db_item)
    
    # 更新答题卡总分
    update_total_score(answer_sheet_id, db)
    
    return db_item

@router.put("/items/{item_id}", response_model=AnswerSheetItemResponse)
def update_answer_sheet_item(
    item_id: int,
    item_update: AnswerSheetItemUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """更新答题卡题目项"""
    # 检查权限
    if not has_permission(current_user, "answer_sheet_item:update"):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Permission denied"
        )
    
    item = db.query(AnswerSheetItem).filter(AnswerSheetItem.id == item_id).first()
    if not item:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Answer sheet item not found"
        )
    
    # 检查题目是否存在（如果更新了题目）
    if item_update.question_id:
        question = db.query(Question).filter(Question.id == item_update.question_id).first()
        if not question:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Question not found"
            )
    
    # 更新答题卡题目项
    update_data = item_update.dict(exclude_unset=True)
    for field, value in update_data.items():
        setattr(item, field, value)
    
    db.commit()
    db.refresh(item)
    
    # 更新答题卡总分
    update_total_score(item.answer_sheet_id, db)
    
    return item

@router.delete("/items/{item_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_answer_sheet_item(
    item_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """删除答题卡题目项"""
    # 检查权限
    if not has_permission(current_user, "answer_sheet_item:delete"):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Permission denied"
        )
    
    item = db.query(AnswerSheetItem).filter(AnswerSheetItem.id == item_id).first()
    if not item:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Answer sheet item not found"
        )
    
    # 保存答题卡ID用于更新总分
    answer_sheet_id = item.answer_sheet_id
    
    # 删除答题卡题目项
    db.delete(item)
    db.commit()
    
    # 更新答题卡总分
    update_total_score(answer_sheet_id, db)
    
    return None

# 辅助函数：更新答题卡总分
def update_total_score(answer_sheet_id: int, db: Session):
    """更新答题卡总分"""
    answer_sheet = db.query(AnswerSheet).filter(AnswerSheet.id == answer_sheet_id).first()
    if answer_sheet:
        # 计算总分
        items = db.query(AnswerSheetItem).filter(AnswerSheetItem.answer_sheet_id == answer_sheet_id).all()
        total_score = sum(item.score for item in items)
        answer_sheet.total_score = total_score
        db.commit()

# 生成PDF答题卡

@router.get("/{answer_sheet_id}/pdf")
def generate_answer_sheet_pdf(
    answer_sheet_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """生成PDF答题卡"""
    # 检查权限
    if not has_permission(current_user, "answer_sheet:generate_pdf"):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Permission denied"
        )
    
    # 检查答题卡是否存在
    answer_sheet = db.query(AnswerSheet).filter(AnswerSheet.id == answer_sheet_id).first()
    if not answer_sheet:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Answer sheet not found"
        )
    
    # 获取答题卡题目项
    items = db.query(AnswerSheetItem).filter(AnswerSheetItem.answer_sheet_id == answer_sheet_id).order_by(AnswerSheetItem.question_order).all()
    if not items:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="No items found in answer sheet"
        )
    
    # 获取题目详情
    questions = []
    for item in items:
        question = db.query(Question).filter(Question.id == item.question_id).first()
        if question:
            # 转换JSON字段
            if question.options:
                question.options = json.loads(question.options)
            if question.correct_answer:
                question.correct_answer = json.loads(question.correct_answer)
            questions.append({
                "item": item,
                "question": question
            })
    
    # 创建PDF
    buffer = io.BytesIO()
    doc = SimpleDocTemplate(
        buffer,
        pagesize=A4,
        rightMargin=2*cm,
        leftMargin=2*cm,
        topMargin=2*cm,
        bottomMargin=2*cm
    )
    
    styles = getSampleStyleSheet()
    
    # 自定义样式
    title_style = ParagraphStyle(
        'TitleStyle',
        parent=styles['Heading1'],
        fontSize=24,
        alignment=TA_CENTER,
        spaceAfter=1*cm
    )
    
    subtitle_style = ParagraphStyle(
        'SubtitleStyle',
        parent=styles['Heading2'],
        fontSize=16,
        alignment=TA_CENTER,
        spaceAfter=0.5*cm
    )
    
    question_style = ParagraphStyle(
        'QuestionStyle',
        parent=styles['BodyText'],
        fontSize=12,
        spaceAfter=0.5*cm
    )
    
    option_style = ParagraphStyle(
        'OptionStyle',
        parent=styles['BodyText'],
        fontSize=11,
        leftIndent=1*cm,
        spaceAfter=0.2*cm
    )
    
    # PDF内容
    content = []
    
    # 添加标题
    content.append(Paragraph(answer_sheet.name, title_style))
    content.append(Paragraph(answer_sheet.description or "", subtitle_style))
    content.append(Spacer(1, 1*cm))
    
    # 添加总分信息
    content.append(Paragraph(f"总分: {answer_sheet.total_score} 分", subtitle_style))
    content.append(Spacer(1, 1*cm))
    
    # 添加题目
    for idx, q_data in enumerate(questions, 1):
        item = q_data["item"]
        question = q_data["question"]
        
        # 题目内容
        question_text = f"{idx}. {question.content} ({item.score}分)"
        content.append(Paragraph(question_text, question_style))
        
        # 选项内容
        if question.type in ["single_choice", "multiple_choice", "true_false"] and question.options:
            for key, value in question.options.items():
                option_text = f"{key}. {value}"
                content.append(Paragraph(option_text, option_style))
        elif question.type == "fill_blank":
            # 填空题，添加横线
            content.append(Paragraph("________________________", option_style))
        elif question.type in ["short_answer", "essay"]:
            # 简答题或论述题，添加答题区域
            content.append(Paragraph("答题区域：", option_style))
            content.append(Spacer(1, 2*cm))
        
        content.append(Spacer(1, 0.5*cm))
    
    # 生成PDF
    doc.build(content)
    buffer.seek(0)
    
    return StreamingResponse(
        buffer,
        media_type="application/pdf",
        headers={
            "Content-Disposition": f"attachment; filename={answer_sheet.name}_答题卡.pdf"
        }
    )