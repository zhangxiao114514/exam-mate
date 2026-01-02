from typing import List, Optional
from fastapi import HTTPException, status
from sqlalchemy.orm import Session
from app.models import Role, Permission, User


def has_permission(user: User, permission_name: str) -> bool:
    """检查用户是否拥有指定权限"""
    for role in user.roles:
        for permission in role.permissions:
            if permission.name == permission_name:
                return True
    return False


def require_permission(permission_name: str):
    """权限验证装饰器生成器"""
    def decorator(func):
        async def wrapper(*args, **kwargs):
            # 从 kwargs 中获取 current_user
            current_user = kwargs.get("current_user")
            if not current_user:
                # 如果 current_user 不在 kwargs 中，尝试从 args 中获取
                for arg in args:
                    if isinstance(arg, User):
                        current_user = arg
                        break
            
            if not current_user:
                raise HTTPException(
                    status_code=status.HTTP_401_UNAUTHORIZED,
                    detail="User not authenticated"
                )
            
            if not has_permission(current_user, permission_name):
                raise HTTPException(
                    status_code=status.HTTP_403_FORBIDDEN,
                    detail="Permission denied"
                )
            
            return await func(*args, **kwargs)
        return wrapper
    return decorator


def get_user_permissions(user: User) -> List[str]:
    """获取用户的所有权限"""
    permissions = set()
    for role in user.roles:
        for permission in role.permissions:
            permissions.add(permission.name)
    return list(permissions)


def assign_role_to_user(db: Session, user_id: int, role_id: int) -> bool:
    """为用户分配角色"""
    user = db.query(User).filter(User.id == user_id).first()
    role = db.query(Role).filter(Role.id == role_id).first()
    
    if not user or not role:
        return False
    
    if role not in user.roles:
        user.roles.append(role)
        db.commit()
    
    return True


def remove_role_from_user(db: Session, user_id: int, role_id: int) -> bool:
    """从用户移除角色"""
    user = db.query(User).filter(User.id == user_id).first()
    role = db.query(Role).filter(Role.id == role_id).first()
    
    if not user or not role:
        return False
    
    if role in user.roles:
        user.roles.remove(role)
        db.commit()
    
    return True


def assign_permission_to_role(db: Session, role_id: int, permission_id: int) -> bool:
    """为角色分配权限"""
    role = db.query(Role).filter(Role.id == role_id).first()
    permission = db.query(Permission).filter(Permission.id == permission_id).first()
    
    if not role or not permission:
        return False
    
    if permission not in role.permissions:
        role.permissions.append(permission)
        db.commit()
    
    return True


def remove_permission_from_role(db: Session, role_id: int, permission_id: int) -> bool:
    """从角色移除权限"""
    role = db.query(Role).filter(Role.id == role_id).first()
    permission = db.query(Permission).filter(Permission.id == permission_id).first()
    
    if not role or not permission:
        return False
    
    if permission in role.permissions:
        role.permissions.remove(permission)
        db.commit()
    
    return True