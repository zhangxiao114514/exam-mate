from pydantic import BaseModel, Field
from typing import Optional, List, Dict, Any
from datetime import datetime
from app.models import ScoreStatus

# 答题卡模板相关Schema
class AnswerSheetTemplateBase(BaseModel):
    name: str
    description: Optional[str] = None
    config: Dict[str, Any]
    is_active: Optional[bool] = True

class AnswerSheetTemplateCreate(AnswerSheetTemplateBase):
    pass

class AnswerSheetTemplateUpdate(AnswerSheetTemplateBase):
    name: Optional[str] = None
    config: Optional[Dict[str, Any]] = None

class AnswerSheetTemplateResponse(AnswerSheetTemplateBase):
    id: int
    created_by: int
    created_at: datetime
    updated_at: Optional[datetime] = None
    
    class Config:
        from_attributes = True

# 答题卡相关Schema
class AnswerSheetBase(BaseModel):
    template_id: Optional[int] = None
    name: str
    description: Optional[str] = None
    total_score: float = 0.0
    is_published: bool = False

class AnswerSheetCreate(AnswerSheetBase):
    pass

class AnswerSheetUpdate(AnswerSheetBase):
    name: Optional[str] = None
    total_score: Optional[float] = None
    is_published: Optional[bool] = None

class AnswerSheetResponse(AnswerSheetBase):
    id: int
    created_by: int
    created_at: datetime
    updated_at: Optional[datetime] = None
    
    class Config:
        from_attributes = True

# 答题卡题目项相关Schema
class AnswerSheetItemBase(BaseModel):
    question_id: int
    question_order: int
    score: float = 0.0

class AnswerSheetItemCreate(AnswerSheetItemBase):
    pass

class AnswerSheetItemUpdate(AnswerSheetItemBase):
    question_id: Optional[int] = None
    question_order: Optional[int] = None
    score: Optional[float] = None

class AnswerSheetItemResponse(AnswerSheetItemBase):
    id: int
    answer_sheet_id: int
    created_at: datetime
    
    class Config:
        from_attributes = True

# 用户答题相关Schema
class UserAnswerBase(BaseModel):
    answer_sheet_item_id: int
    answer: Any
    is_encrypted: Optional[bool] = False

class UserAnswerCreate(UserAnswerBase):
    pass

class UserAnswerUpdate(UserAnswerBase):
    answer: Optional[Any] = None

class UserAnswerResponse(UserAnswerBase):
    id: int
    user_id: int
    answer_sheet_id: int
    created_at: datetime
    updated_at: Optional[datetime] = None
    
    class Config:
        from_attributes = True

# 成绩相关Schema
class ScoreBase(BaseModel):
    total_score: float = 0.0
    status: ScoreStatus = ScoreStatus.PENDING
    scored_by: Optional[int] = None

class ScoreCreate(ScoreBase):
    user_id: int
    answer_sheet_id: int

class ScoreUpdate(ScoreBase):
    total_score: Optional[float] = None
    status: Optional[ScoreStatus] = None
    scored_by: Optional[int] = None

class ScoreResponse(ScoreBase):
    id: int
    user_id: int
    answer_sheet_id: int
    scored_at: Optional[datetime] = None
    created_at: datetime
    updated_at: Optional[datetime] = None
    
    class Config:
        from_attributes = True

# 成绩详情相关Schema
class ScoreDetailBase(BaseModel):
    score: float = 0.0
    comments: Optional[str] = None
    scoring_criteria: Optional[str] = None

class ScoreDetailCreate(ScoreDetailBase):
    score_id: int
    user_answer_id: int

class ScoreDetailUpdate(ScoreDetailBase):
    score: Optional[float] = None
    comments: Optional[str] = None
    scoring_criteria: Optional[str] = None

class ScoreDetailResponse(ScoreDetailBase):
    id: int
    score_id: int
    user_answer_id: int
    created_at: datetime
    updated_at: Optional[datetime] = None
    
    class Config:
        from_attributes = True