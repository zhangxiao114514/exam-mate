from datetime import timedelta
from fastapi import APIRouter, Depends, HTTPException, status, Query
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy.orm import Session
from pydantic import BaseModel, EmailStr, Field
from app.database import get_db
from app.models import User, UserStatus
from app.schemas import Token, UserResponse
from app.utils.jwt import create_access_token
from app.utils.password import verify_password, get_password_hash
from app.config import settings
from app.auth.auth import get_current_user

router = APIRouter()

# 更严格的输入验证模型
class LoginRequest(BaseModel):
    username: str = Field(..., min_length=3, max_length=50, description="用户名，长度3-50个字符")
    password: str = Field(..., min_length=8, description="密码，至少8个字符")

class RegisterRequest(BaseModel):
    username: str = Field(..., min_length=3, max_length=50, description="用户名，长度3-50个字符")
    email: EmailStr = Field(..., description="有效的电子邮件地址")
    password: str = Field(..., min_length=8, description="密码，至少8个字符")
    full_name: str = Field(..., min_length=2, max_length=100, description="真实姓名，长度2-100个字符")

@router.post("/login", response_model=Token)
def login(
    form_data: OAuth2PasswordRequestForm = Depends(),
    db: Session = Depends(get_db)
):
    """用户登录"""
    # 查找用户
    user = db.query(User).filter(User.username == form_data.username).first()
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="用户名不存在",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    # 检查用户状态
    if user.status != UserStatus.active:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail=f"用户状态异常: {user.status}",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    # 验证密码
    if not verify_password(form_data.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="密码错误",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    # 创建访问令牌
    access_token_expires = timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = create_access_token(
        data={"sub": user.username},
        expires_delta=access_token_expires
    )
    
    return {
        "access_token": access_token,
        "token_type": "bearer",
        "expires_in": settings.ACCESS_TOKEN_EXPIRE_MINUTES * 60
    }

@router.post("/register", response_model=UserResponse, status_code=status.HTTP_201_CREATED)
def register(
    register_data: RegisterRequest,
    db: Session = Depends(get_db)
):
    """用户注册"""
    # 检查用户名是否已存在
    existing_user = db.query(User).filter(
        (User.username == register_data.username) | (User.email == register_data.email)
    ).first()
    
    if existing_user:
        if existing_user.username == register_data.username:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="用户名已注册"
            )
        else:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="邮箱已注册"
            )
    
    # 创建新用户
    hashed_password = get_password_hash(register_data.password)
    new_user = User(
        username=register_data.username,
        email=register_data.email,
        full_name=register_data.full_name,
        hashed_password=hashed_password,
        status=UserStatus.active
    )
    
    try:
        db.add(new_user)
        db.commit()
        db.refresh(new_user)
    except Exception as e:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="用户注册失败，请稍后重试"
        ) from e
    
    return new_user

@router.post("/logout")
def logout(
    current_user: User = Depends(get_current_user)
):
    """用户登出
    注意：JWT是无状态的，客户端需要自行删除令牌
    """
    return {"message": "登出成功"}

@router.post("/refresh-token", response_model=Token)
def refresh_token(
    current_user: User = Depends(get_current_user)
):
    """刷新访问令牌"""
    # 检查用户状态
    if current_user.status != UserStatus.active:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail=f"用户状态异常: {current_user.status}"
        )
    
    access_token_expires = timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = create_access_token(
        data={"sub": current_user.username},
        expires_delta=access_token_expires
    )
    
    return {
        "access_token": access_token,
        "token_type": "bearer",
        "expires_in": settings.ACCESS_TOKEN_EXPIRE_MINUTES * 60
    }