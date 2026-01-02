from sqlalchemy import Column, Integer, String, Boolean, Float, Text, DateTime, ForeignKey, Enum as SQLEnum
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.database import Base
import enum

# 枚举类型定义
class QuestionType(str, enum.Enum):
    SINGLE_CHOICE = "single_choice"  # 单选题
    MULTIPLE_CHOICE = "multiple_choice"  # 多选题
    TRUE_FALSE = "true_false"  # 判断题
    FILL_BLANK = "fill_blank"  # 填空题
    SHORT_ANSWER = "short_answer"  # 简答题
    ESSAY = "essay"  # 论述题

class UserStatus(str, enum.Enum):
    ACTIVE = "active"  # 活跃
    INACTIVE = "inactive"  # 非活跃
    SUSPENDED = "suspended"  # 已暂停

class ScoreStatus(str, enum.Enum):
    PENDING = "pending"  # 待评分
    COMPLETED = "completed"  # 已完成
    PARTIAL = "partial"  # 部分完成

class ExamStatus(str, enum.Enum):
    DRAFT = "draft"  # 草稿
    PUBLISHED = "published"  # 已发布
    ONGOING = "ongoing"  # 进行中
    ENDED = "ended"  # 已结束
    ARCHIVED = "archived"  # 已归档

class ExamParticipantStatus(str, enum.Enum):
    NOT_STARTED = "not_started"  # 未开始
    IN_PROGRESS = "in_progress"  # 进行中
    SUBMITTED = "submitted"  # 已提交
    ABSENT = "absent"  # 缺席
    LATE = "late"  # 迟到
    CHEATED = "cheated"  # 作弊

# 用户模型
class User(Base):
    __tablename__ = "users"
    
    id = Column(Integer, primary_key=True, index=True)
    username = Column(String(50), unique=True, index=True, nullable=False)
    email = Column(String(100), unique=True, index=True, nullable=False)
    hashed_password = Column(String(255), nullable=False)
    full_name = Column(String(100), nullable=False)
    status = Column(SQLEnum(UserStatus), default=UserStatus.ACTIVE, nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    
    # 关系
    roles = relationship("Role", secondary="user_roles", back_populates="users")
    user_answers = relationship("UserAnswer", back_populates="user")
    scores = relationship("Score", back_populates="user")
    gpg_key = relationship("GPGKey", back_populates="user", uselist=False)

# 角色模型
class Role(Base):
    __tablename__ = "roles"
    
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(50), unique=True, nullable=False)
    description = Column(String(255))
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    
    # 关系
    users = relationship("User", secondary="user_roles", back_populates="roles")
    permissions = relationship("Permission", secondary="role_permissions", back_populates="roles")

# 权限模型
class Permission(Base):
    __tablename__ = "permissions"
    
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(50), unique=True, nullable=False)
    description = Column(String(255))
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    
    # 关系
    roles = relationship("Role", secondary="role_permissions", back_populates="permissions")

# 用户角色关联表
class UserRole(Base):
    __tablename__ = "user_roles"
    
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), primary_key=True)
    role_id = Column(Integer, ForeignKey("roles.id", ondelete="CASCADE"), primary_key=True)

# 角色权限关联表
class RolePermission(Base):
    __tablename__ = "role_permissions"
    
    role_id = Column(Integer, ForeignKey("roles.id", ondelete="CASCADE"), primary_key=True)
    permission_id = Column(Integer, ForeignKey("permissions.id", ondelete="CASCADE"), primary_key=True)

# 题库模型
class QuestionBank(Base):
    __tablename__ = "question_banks"
    
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), nullable=False)
    description = Column(Text)
    is_active = Column(Boolean, default=True, index=True)
    created_by = Column(Integer, ForeignKey("users.id"), index=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    
    # 关系
    questions = relationship("Question", back_populates="question_bank")
    creator = relationship("User")

# 题目模型
class Question(Base):
    __tablename__ = "questions"
    
    id = Column(Integer, primary_key=True, index=True)
    question_bank_id = Column(Integer, ForeignKey("question_banks.id"), nullable=False, index=True)
    type = Column(SQLEnum(QuestionType), nullable=False, index=True)
    content = Column(Text, nullable=False)
    options = Column(Text)  # JSON格式存储选项
    correct_answer = Column(Text, nullable=False)  # JSON格式存储正确答案
    score = Column(Float, default=0.0, nullable=False)
    difficulty = Column(Float, default=0.5, nullable=False, index=True)  # 难度系数：0-1
    tags = Column(String(255))  # 标签，用逗号分隔
    is_active = Column(Boolean, default=True, index=True)
    created_by = Column(Integer, ForeignKey("users.id"), index=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    
    # 关系
    question_bank = relationship("QuestionBank", back_populates="questions")
    creator = relationship("User")
    answer_sheet_items = relationship("AnswerSheetItem", back_populates="question")

# 答题卡模板模型
class AnswerSheetTemplate(Base):
    __tablename__ = "answer_sheet_templates"
    
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), nullable=False)
    description = Column(Text)
    config = Column(Text, nullable=False)  # JSON格式存储答题卡配置
    is_active = Column(Boolean, default=True)
    created_by = Column(Integer, ForeignKey("users.id"))
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    
    # 关系
    creator = relationship("User")
    answer_sheets = relationship("AnswerSheet", back_populates="template")

# 答题卡模型
class AnswerSheet(Base):
    __tablename__ = "answer_sheets"
    
    id = Column(Integer, primary_key=True, index=True)
    template_id = Column(Integer, ForeignKey("answer_sheet_templates.id"), index=True)
    name = Column(String(100), nullable=False)
    description = Column(Text)
    total_score = Column(Float, default=0.0)
    is_published = Column(Boolean, default=False, index=True)
    created_by = Column(Integer, ForeignKey("users.id"), index=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    
    # 关系
    template = relationship("AnswerSheetTemplate", back_populates="answer_sheets")
    creator = relationship("User")
    items = relationship("AnswerSheetItem", back_populates="answer_sheet")
    user_answers = relationship("UserAnswer", back_populates="answer_sheet")
    scores = relationship("Score", back_populates="answer_sheet")

# 答题卡题目项模型
class AnswerSheetItem(Base):
    __tablename__ = "answer_sheet_items"
    
    id = Column(Integer, primary_key=True, index=True)
    answer_sheet_id = Column(Integer, ForeignKey("answer_sheets.id", ondelete="CASCADE"), nullable=False)
    question_id = Column(Integer, ForeignKey("questions.id"), nullable=False)
    question_order = Column(Integer, nullable=False)
    score = Column(Float, default=0.0, nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    
    # 关系
    answer_sheet = relationship("AnswerSheet", back_populates="items")
    question = relationship("Question", back_populates="answer_sheet_items")

# 用户答题模型
class UserAnswer(Base):
    __tablename__ = "user_answers"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    answer_sheet_id = Column(Integer, ForeignKey("answer_sheets.id", ondelete="CASCADE"), nullable=False, index=True)
    answer_sheet_item_id = Column(Integer, ForeignKey("answer_sheet_items.id", ondelete="CASCADE"), nullable=False, index=True)
    answer = Column(Text, nullable=False)  # JSON格式存储用户答案
    encrypted_answer = Column(Text)  # 加密后的答案
    is_encrypted = Column(Boolean, default=False, index=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    
    # 关系
    user = relationship("User", back_populates="user_answers")
    answer_sheet = relationship("AnswerSheet", back_populates="user_answers")
    answer_sheet_item = relationship("AnswerSheetItem")
    score_detail = relationship("ScoreDetail", back_populates="user_answer", uselist=False)

# 成绩模型
class Score(Base):
    __tablename__ = "scores"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    answer_sheet_id = Column(Integer, ForeignKey("answer_sheets.id", ondelete="CASCADE"), nullable=False, index=True)
    total_score = Column(Float, default=0.0)
    status = Column(SQLEnum(ScoreStatus), default=ScoreStatus.PENDING, nullable=False, index=True)
    scored_by = Column(Integer, ForeignKey("users.id"), index=True)
    scored_at = Column(DateTime(timezone=True))
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    
    # 关系
    user = relationship("User", back_populates="scores", foreign_keys=[user_id])
    answer_sheet = relationship("AnswerSheet", back_populates="scores")
    scorer = relationship("User", foreign_keys=[scored_by])
    score_details = relationship("ScoreDetail", back_populates="score")

# 成绩详情模型
class ScoreDetail(Base):
    __tablename__ = "score_details"
    
    id = Column(Integer, primary_key=True, index=True)
    score_id = Column(Integer, ForeignKey("scores.id", ondelete="CASCADE"), nullable=False)
    user_answer_id = Column(Integer, ForeignKey("user_answers.id", ondelete="CASCADE"), nullable=False)
    score = Column(Float, default=0.0)
    comments = Column(Text)  # 评分评语
    scoring_criteria = Column(Text)  # 评分标准
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    
    # 关系
    score = relationship("Score", back_populates="score_details")
    user_answer = relationship("UserAnswer", back_populates="score_detail")

# GPG密钥模型
class GPGKey(Base):
    __tablename__ = "gpg_keys"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), unique=True, nullable=False)
    public_key = Column(Text, nullable=False)
    private_key = Column(Text, nullable=False)  # 加密存储
    fingerprint = Column(String(100), unique=True, nullable=False)
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    
    # 关系
    user = relationship("User", back_populates="gpg_key")

# 考试模型
class Exam(Base):
    __tablename__ = "exams"
    
    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(100), nullable=False)
    description = Column(Text)
    subject = Column(String(50), nullable=False)
    total_score = Column(Float, default=0.0)
    duration = Column(Integer, nullable=False)  # 考试时长（分钟）
    status = Column(SQLEnum(ExamStatus), default=ExamStatus.DRAFT, nullable=False, index=True)
    is_public = Column(Boolean, default=False)
    created_by = Column(Integer, ForeignKey("users.id"), index=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    
    # 关系
    creator = relationship("User")
    sessions = relationship("ExamSession", back_populates="exam", cascade="all, delete-orphan")
    questions = relationship("ExamQuestion", back_populates="exam", cascade="all, delete-orphan")
    participants = relationship("ExamParticipant", back_populates="exam", cascade="all, delete-orphan")

# 考试场次模型
class ExamSession(Base):
    __tablename__ = "exam_sessions"
    
    id = Column(Integer, primary_key=True, index=True)
    exam_id = Column(Integer, ForeignKey("exams.id", ondelete="CASCADE"), nullable=False, index=True)
    session_name = Column(String(50), nullable=False)
    start_time = Column(DateTime(timezone=True), nullable=False, index=True)
    end_time = Column(DateTime(timezone=True), nullable=False, index=True)
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    
    # 关系
    exam = relationship("Exam", back_populates="sessions")
    participants = relationship("ExamParticipant", back_populates="session", cascade="all, delete-orphan")

# 考试题目关联模型
class ExamQuestion(Base):
    __tablename__ = "exam_questions"
    
    id = Column(Integer, primary_key=True, index=True)
    exam_id = Column(Integer, ForeignKey("exams.id", ondelete="CASCADE"), nullable=False, index=True)
    question_id = Column(Integer, ForeignKey("questions.id"), nullable=False, index=True)
    question_order = Column(Integer, nullable=False)
    assigned_score = Column(Float, default=0.0, nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    
    # 关系
    exam = relationship("Exam", back_populates="questions")
    question = relationship("Question")

# 考试参与者模型
class ExamParticipant(Base):
    __tablename__ = "exam_participants"
    
    id = Column(Integer, primary_key=True, index=True)
    exam_id = Column(Integer, ForeignKey("exams.id", ondelete="CASCADE"), nullable=False, index=True)
    session_id = Column(Integer, ForeignKey("exam_sessions.id", ondelete="CASCADE"), nullable=False, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    status = Column(SQLEnum(ExamParticipantStatus), default=ExamParticipantStatus.NOT_STARTED, nullable=False, index=True)
    start_time = Column(DateTime(timezone=True))
    end_time = Column(DateTime(timezone=True))
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    
    # 关系
    exam = relationship("Exam", back_populates="participants")
    session = relationship("ExamSession", back_populates="participants")
    user = relationship("User")
    result = relationship("ExamResult", back_populates="participant", uselist=False, cascade="all, delete-orphan")

# 考试结果模型
class ExamResult(Base):
    __tablename__ = "exam_results"
    
    id = Column(Integer, primary_key=True, index=True)
    participant_id = Column(Integer, ForeignKey("exam_participants.id", ondelete="CASCADE"), unique=True, nullable=False, index=True)
    total_score = Column(Float, default=0.0)
    correct_count = Column(Integer, default=0)
    wrong_count = Column(Integer, default=0)
    unanswered_count = Column(Integer, default=0)
    is_passed = Column(Boolean, default=False)
    score_status = Column(SQLEnum(ScoreStatus), default=ScoreStatus.PENDING, nullable=False, index=True)
    scored_by = Column(Integer, ForeignKey("users.id"), index=True)
    scored_at = Column(DateTime(timezone=True))
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    
    # 关系
    participant = relationship("ExamParticipant", back_populates="result")
    scorer = relationship("User")