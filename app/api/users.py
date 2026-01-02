from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session, joinedload
from app.database import get_db
from app.models import User, Role
from app.schemas import UserResponse, UserUpdate, RoleResponse
from app.auth.auth import get_current_user, get_current_active_user
from app.utils.rbac import has_permission

router = APIRouter()

@router.get("/", response_model=List[UserResponse])
def get_users(
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=100),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """获取用户列表"""
    # 检查权限
    if not has_permission(current_user, "user:list"):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Permission denied"
        )
    
    # 使用joinedload预加载角色，解决N+1查询问题
    users = db.query(User).options(joinedload(User.roles)).offset(skip).limit(limit).all()
    
    # 转换为响应模型，包含角色信息
    response_users = []
    for user in users:
        # 使用更高效的方式构建响应数据
        response_users.append(UserResponse(
            id=user.id,
            username=user.username,
            email=user.email,
            full_name=user.full_name,
            status=user.status,
            created_at=user.created_at,
            updated_at=user.updated_at,
            roles=[role.name for role in user.roles]
        ))
    
    return response_users

@router.get("/{user_id}", response_model=UserResponse)
def get_user(
    user_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """获取用户详情"""
    # 检查权限：如果是查看自己的信息，不需要特殊权限；否则需要 user:detail 权限
    if current_user.id != user_id and not has_permission(current_user, "user:detail"):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Permission denied"
        )
    
    # 使用joinedload预加载角色，解决N+1查询问题
    user = db.query(User).options(joinedload(User.roles)).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found"
        )
    
    # 转换为响应模型，包含角色信息
    return UserResponse(
        id=user.id,
        username=user.username,
        email=user.email,
        full_name=user.full_name,
        status=user.status,
        created_at=user.created_at,
        updated_at=user.updated_at,
        roles=[role.name for role in user.roles]
    )

@router.put("/{user_id}", response_model=UserResponse)
def update_user(
    user_id: int,
    user_update: UserUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """更新用户信息"""
    # 检查权限：如果是更新自己的信息，不需要特殊权限；否则需要 user:update 权限
    if current_user.id != user_id and not has_permission(current_user, "user:update"):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Permission denied"
        )
    
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found"
        )
    
    # 更新用户信息
    update_data = user_update.dict(exclude_unset=True)
    for field, value in update_data.items():
        setattr(user, field, value)
    
    db.commit()
    db.refresh(user)
    
    # 转换为响应模型，包含角色信息
    user_dict = user.__dict__.copy()
    user_dict.pop("_sa_instance_state")
    user_dict["roles"] = [role.name for role in user.roles]
    
    return UserResponse(**user_dict)

@router.post("/{user_id}/roles/{role_id}")
def assign_role_to_user(
    user_id: int,
    role_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """为用户分配角色"""
    # 检查权限
    if not has_permission(current_user, "user:assign_role"):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Permission denied"
        )
    
    user = db.query(User).filter(User.id == user_id).first()
    role = db.query(Role).filter(Role.id == role_id).first()
    
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found"
        )
    
    if not role:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Role not found"
        )
    
    # 检查角色是否已分配
    if role in user.roles:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Role already assigned to user"
        )
    
    # 分配角色
    user.roles.append(role)
    db.commit()
    
    return {"message": f"Role {role.name} assigned to user {user.username} successfully"}

@router.delete("/{user_id}/roles/{role_id}")
def remove_role_from_user(
    user_id: int,
    role_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """从用户移除角色"""
    # 检查权限
    if not has_permission(current_user, "user:remove_role"):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Permission denied"
        )
    
    user = db.query(User).filter(User.id == user_id).first()
    role = db.query(Role).filter(Role.id == role_id).first()
    
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found"
        )
    
    if not role:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Role not found"
        )
    
    # 检查角色是否已分配
    if role not in user.roles:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Role not assigned to user"
        )
    
    # 移除角色
    user.roles.remove(role)
    db.commit()
    
    return {"message": f"Role {role.name} removed from user {user.username} successfully"}