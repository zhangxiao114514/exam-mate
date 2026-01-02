from pydantic import BaseModel, Field
from typing import Optional, List, Dict, Any
from datetime import datetime
from app.models import ExamStatus, ExamParticipantStatus, ScoreStatus

# 考试相关Schema
class ExamBase(BaseModel):
    title: str
    description: Optional[str] = None
    subject: str
    total_score: float = 0.0
    duration: int = Field(..., gt=0, description="考试时长（分钟）必须大于0")
    is_public: Optional[bool] = False

class ExamCreate(ExamBase):
    pass

class ExamUpdate(ExamBase):
    title: Optional[str] = None
    subject: Optional[str] = None
    duration: Optional[int] = Field(None, gt=0, description="考试时长（分钟）必须大于0")
    status: Optional[ExamStatus] = None

class ExamResponse(ExamBase):
    id: int
    status: ExamStatus
    created_by: int
    created_at: datetime
    updated_at: Optional[datetime] = None
    
    class Config:
        from_attributes = True

# 考试场次相关Schema
class ExamSessionBase(BaseModel):
    session_name: str
    start_time: datetime
    end_time: datetime
    is_active: Optional[bool] = True

class ExamSessionCreate(ExamSessionBase):
    pass

class ExamSessionUpdate(ExamSessionBase):
    session_name: Optional[str] = None
    start_time: Optional[datetime] = None
    end_time: Optional[datetime] = None

class ExamSessionResponse(ExamSessionBase):
    id: int
    exam_id: int
    created_at: datetime
    updated_at: Optional[datetime] = None
    
    class Config:
        from_attributes = True

# 考试题目关联相关Schema
class ExamQuestionBase(BaseModel):
    question_id: int
    question_order: int
    assigned_score: float = Field(..., ge=0, description="题目分数必须大于等于0")

class ExamQuestionCreate(ExamQuestionBase):
    pass

class ExamQuestionUpdate(ExamQuestionBase):
    question_id: Optional[int] = None
    question_order: Optional[int] = None
    assigned_score: Optional[float] = Field(None, ge=0, description="题目分数必须大于等于0")

class ExamQuestionResponse(ExamQuestionBase):
    id: int
    exam_id: int
    
    class Config:
        from_attributes = True

class ExamQuestionDetailResponse(ExamQuestionResponse):
    question: Dict[str, Any]
    
    class Config:
        from_attributes = True

# 考试参与者相关Schema
class ExamParticipantBase(BaseModel):
    session_id: int
    user_id: int
    status: Optional[ExamParticipantStatus] = ExamParticipantStatus.NOT_STARTED

class ExamParticipantCreate(ExamParticipantBase):
    pass

class ExamParticipantUpdate(BaseModel):
    status: Optional[ExamParticipantStatus] = None

class ExamParticipantResponse(ExamParticipantBase):
    id: int
    exam_id: int
    start_time: Optional[datetime] = None
    end_time: Optional[datetime] = None
    created_at: datetime
    updated_at: Optional[datetime] = None
    
    class Config:
        from_attributes = True

class ExamParticipantDetailResponse(ExamParticipantResponse):
    user: Dict[str, Any]
    session: Dict[str, Any]
    result: Optional[Dict[str, Any]] = None
    
    class Config:
        from_attributes = True

# 考试结果相关Schema
class ExamResultBase(BaseModel):
    total_score: float = 0.0
    correct_count: int = 0
    wrong_count: int = 0
    unanswered_count: int = 0
    is_passed: Optional[bool] = False
    score_status: Optional[ScoreStatus] = ScoreStatus.PENDING

class ExamResultCreate(ExamResultBase):
    pass

class ExamResultUpdate(ExamResultBase):
    total_score: Optional[float] = None
    correct_count: Optional[int] = None
    wrong_count: Optional[int] = None
    unanswered_count: Optional[int] = None
    is_passed: Optional[bool] = None
    score_status: Optional[ScoreStatus] = None

class ExamResultResponse(ExamResultBase):
    id: int
    participant_id: int
    scored_by: Optional[int] = None
    scored_at: Optional[datetime] = None
    created_at: datetime
    updated_at: Optional[datetime] = None
    
    class Config:
        from_attributes = True

class ExamResultDetailResponse(ExamResultResponse):
    participant: Dict[str, Any]
    
    class Config:
        from_attributes = True