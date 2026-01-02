from app.schemas.auth import (
    Token,
    TokenData,
    LoginRequest,
    RegisterRequest,
    PasswordResetRequest,
    PasswordResetConfirmRequest,
    ChangePasswordRequest
)

from app.schemas.user import (
    UserCreate,
    UserUpdate,
    UserResponse,
    RoleCreate,
    RoleUpdate,
    RoleResponse,
    PermissionCreate,
    PermissionUpdate,
    PermissionResponse
)

from app.schemas.question import (
    QuestionBankCreate,
    QuestionBankUpdate,
    QuestionBankResponse,
    QuestionCreate,
    QuestionUpdate,
    QuestionResponse,
    QuestionOption
)

from app.schemas.answer_sheet import (
    AnswerSheetTemplateCreate,
    AnswerSheetTemplateUpdate,
    AnswerSheetTemplateResponse,
    AnswerSheetCreate,
    AnswerSheetUpdate,
    AnswerSheetResponse,
    AnswerSheetItemCreate,
    AnswerSheetItemUpdate,
    AnswerSheetItemResponse,
    UserAnswerCreate,
    UserAnswerUpdate,
    UserAnswerResponse,
    ScoreCreate,
    ScoreUpdate,
    ScoreResponse,
    ScoreDetailCreate,
    ScoreDetailUpdate,
    ScoreDetailResponse
)

from app.schemas.exam import (
    ExamCreate,
    ExamUpdate,
    ExamResponse,
    ExamSessionCreate,
    ExamSessionUpdate,
    ExamSessionResponse,
    ExamQuestionCreate,
    ExamQuestionUpdate,
    ExamQuestionResponse,
    ExamQuestionDetailResponse,
    ExamParticipantCreate,
    ExamParticipantUpdate,
    ExamParticipantResponse,
    ExamParticipantDetailResponse,
    ExamResultCreate,
    ExamResultUpdate,
    ExamResultResponse,
    ExamResultDetailResponse
)

__all__ = [
    # Auth
    "Token",
    "TokenData",
    "LoginRequest",
    "RegisterRequest",
    "PasswordResetRequest",
    "PasswordResetConfirmRequest",
    "ChangePasswordRequest",
    # User
    "UserCreate",
    "UserUpdate",
    "UserResponse",
    "RoleCreate",
    "RoleUpdate",
    "RoleResponse",
    "PermissionCreate",
    "PermissionUpdate",
    "PermissionResponse",
    # Question
    "QuestionBankCreate",
    "QuestionBankUpdate",
    "QuestionBankResponse",
    "QuestionCreate",
    "QuestionUpdate",
    "QuestionResponse",
    "QuestionOption",
    # Answer Sheet
    "AnswerSheetTemplateCreate",
    "AnswerSheetTemplateUpdate",
    "AnswerSheetTemplateResponse",
    "AnswerSheetCreate",
    "AnswerSheetUpdate",
    "AnswerSheetResponse",
    "AnswerSheetItemCreate",
    "AnswerSheetItemUpdate",
    "AnswerSheetItemResponse",
    "UserAnswerCreate",
    "UserAnswerUpdate",
    "UserAnswerResponse",
    "ScoreCreate",
    "ScoreUpdate",
    "ScoreResponse",
    "ScoreDetailCreate",
    "ScoreDetailUpdate",
    "ScoreDetailResponse",
    # Exam
    "ExamCreate",
    "ExamUpdate",
    "ExamResponse",
    "ExamSessionCreate",
    "ExamSessionUpdate",
    "ExamSessionResponse",
    "ExamQuestionCreate",
    "ExamQuestionUpdate",
    "ExamQuestionResponse",
    "ExamQuestionDetailResponse",
    "ExamParticipantCreate",
    "ExamParticipantUpdate",
    "ExamParticipantResponse",
    "ExamParticipantDetailResponse",
    "ExamResultCreate",
    "ExamResultUpdate",
    "ExamResultResponse",
    "ExamResultDetailResponse"
]