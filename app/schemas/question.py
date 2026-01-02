from pydantic import BaseModel, Field
from typing import Optional, List, Dict, Any
from datetime import datetime
from app.models import QuestionType

# 题库相关Schema
class QuestionBankBase(BaseModel):
    name: str
    description: Optional[str] = None
    is_active: Optional[bool] = True

class QuestionBankCreate(QuestionBankBase):
    pass

class QuestionBankUpdate(QuestionBankBase):
    pass

class QuestionBankResponse(QuestionBankBase):
    id: int
    created_by: int
    created_at: datetime
    updated_at: Optional[datetime] = None
    
    class Config:
        from_attributes = True

# 题目相关Schema
class QuestionBase(BaseModel):
    question_bank_id: int
    type: QuestionType
    content: str
    options: Optional[Dict[str, Any]] = None
    correct_answer: Any
    score: float = 0.0
    difficulty: float = 0.5
    tags: Optional[str] = None
    is_active: Optional[bool] = True

class QuestionCreate(QuestionBase):
    pass

class QuestionUpdate(QuestionBase):
    question_bank_id: Optional[int] = None
    type: Optional[QuestionType] = None
    content: Optional[str] = None
    correct_answer: Optional[Any] = None
    score: Optional[float] = None
    difficulty: Optional[float] = None

class QuestionResponse(QuestionBase):
    id: int
    created_by: int
    created_at: datetime
    updated_at: Optional[datetime] = None
    
    class Config:
        from_attributes = True

class QuestionOption(BaseModel):
    key: str
    value: str
    is_correct: Optional[bool] = False