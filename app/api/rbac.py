from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session
from app.database import get_db
from app.models import Role, Permission, User
from app.schemas import RoleCreate, RoleUpdate, RoleResponse, PermissionCreate, PermissionUpdate, PermissionResponse
from app.auth.auth import get_current_active_user
from app.utils.rbac import has_permission, assign_permission_to_role, remove_permission_from_role

router = APIRouter()

# 角色管理API

@router.get("/roles", response_model=List[RoleResponse])
def get_roles(
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=100),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """获取角色列表"""
    # 检查权限
    if not has_permission(current_user, "role:list"):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Permission denied"
        )
    
    roles = db.query(Role).offset(skip).limit(limit).all()
    
    # 转换为响应模型，包含权限信息
    response_roles = []
    for role in roles:
        role_dict = role.__dict__.copy()
        role_dict.pop("_sa_instance_state")
        role_dict["permissions"] = [permission.name for permission in role.permissions]
        response_roles.append(RoleResponse(**role_dict))
    
    return response_roles

@router.post("/roles", response_model=RoleResponse, status_code=status.HTTP_201_CREATED)
def create_role(
    role_create: RoleCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """创建角色"""
    # 检查权限
    if not has_permission(current_user, "role:create"):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Permission denied"
        )
    
    # 检查角色名称是否已存在
    existing_role = db.query(Role).filter(Role.name == role_create.name).first()
    if existing_role:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Role name already exists"
        )
    
    # 创建角色
    db_role = Role(**role_create.dict())
    db.add(db_role)
    db.commit()
    db.refresh(db_role)
    
    # 转换为响应模型，包含权限信息
    role_dict = db_role.__dict__.copy()
    role_dict.pop("_sa_instance_state")
    role_dict["permissions"] = []
    
    return RoleResponse(**role_dict)

@router.get("/roles/{role_id}", response_model=RoleResponse)
def get_role(
    role_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """获取角色详情"""
    # 检查权限
    if not has_permission(current_user, "role:detail"):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Permission denied"
        )
    
    role = db.query(Role).filter(Role.id == role_id).first()
    if not role:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Role not found"
        )
    
    # 转换为响应模型，包含权限信息
    role_dict = role.__dict__.copy()
    role_dict.pop("_sa_instance_state")
    role_dict["permissions"] = [permission.name for permission in role.permissions]
    
    return RoleResponse(**role_dict)

@router.put("/roles/{role_id}", response_model=RoleResponse)
def update_role(
    role_id: int,
    role_update: RoleUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """更新角色"""
    # 检查权限
    if not has_permission(current_user, "role:update"):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Permission denied"
        )
    
    role = db.query(Role).filter(Role.id == role_id).first()
    if not role:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Role not found"
        )
    
    # 检查角色名称是否已存在（排除当前角色）
    if role_update.name and role_update.name != role.name:
        existing_role = db.query(Role).filter(Role.name == role_update.name).first()
        if existing_role:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Role name already exists"
            )
    
    # 更新角色信息
    update_data = role_update.dict(exclude_unset=True)
    for field, value in update_data.items():
        setattr(role, field, value)
    
    db.commit()
    db.refresh(role)
    
    # 转换为响应模型，包含权限信息
    role_dict = role.__dict__.copy()
    role_dict.pop("_sa_instance_state")
    role_dict["permissions"] = [permission.name for permission in role.permissions]
    
    return RoleResponse(**role_dict)

@router.delete("/roles/{role_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_role(
    role_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """删除角色"""
    # 检查权限
    if not has_permission(current_user, "role:delete"):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Permission denied"
        )
    
    role = db.query(Role).filter(Role.id == role_id).first()
    if not role:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Role not found"
        )
    
    # 删除角色
    db.delete(role)
    db.commit()
    
    return None

# 权限管理API

@router.get("/permissions", response_model=List[PermissionResponse])
def get_permissions(
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=100),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """获取权限列表"""
    # 检查权限
    if not has_permission(current_user, "permission:list"):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Permission denied"
        )
    
    permissions = db.query(Permission).offset(skip).limit(limit).all()
    return permissions

@router.post("/permissions", response_model=PermissionResponse, status_code=status.HTTP_201_CREATED)
def create_permission(
    permission_create: PermissionCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """创建权限"""
    # 检查权限
    if not has_permission(current_user, "permission:create"):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Permission denied"
        )
    
    # 检查权限名称是否已存在
    existing_permission = db.query(Permission).filter(Permission.name == permission_create.name).first()
    if existing_permission:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Permission name already exists"
        )
    
    # 创建权限
    db_permission = Permission(**permission_create.dict())
    db.add(db_permission)
    db.commit()
    db.refresh(db_permission)
    
    return db_permission

@router.get("/permissions/{permission_id}", response_model=PermissionResponse)
def get_permission(
    permission_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """获取权限详情"""
    # 检查权限
    if not has_permission(current_user, "permission:detail"):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Permission denied"
        )
    
    permission = db.query(Permission).filter(Permission.id == permission_id).first()
    if not permission:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Permission not found"
        )
    
    return permission

@router.put("/permissions/{permission_id}", response_model=PermissionResponse)
def update_permission(
    permission_id: int,
    permission_update: PermissionUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """更新权限"""
    # 检查权限
    if not has_permission(current_user, "permission:update"):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Permission denied"
        )
    
    permission = db.query(Permission).filter(Permission.id == permission_id).first()
    if not permission:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Permission not found"
        )
    
    # 检查权限名称是否已存在（排除当前权限）
    if permission_update.name and permission_update.name != permission.name:
        existing_permission = db.query(Permission).filter(Permission.name == permission_update.name).first()
        if existing_permission:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Permission name already exists"
            )
    
    # 更新权限信息
    update_data = permission_update.dict(exclude_unset=True)
    for field, value in update_data.items():
        setattr(permission, field, value)
    
    db.commit()
    db.refresh(permission)
    
    return permission

@router.delete("/permissions/{permission_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_permission(
    permission_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """删除权限"""
    # 检查权限
    if not has_permission(current_user, "permission:delete"):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Permission denied"
        )
    
    permission = db.query(Permission).filter(Permission.id == permission_id).first()
    if not permission:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Permission not found"
        )
    
    # 删除权限
    db.delete(permission)
    db.commit()
    
    return None

# 角色权限关联管理API

@router.post("/roles/{role_id}/permissions/{permission_id}")
def assign_permission(
    role_id: int,
    permission_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """为角色分配权限"""
    # 检查权限
    if not has_permission(current_user, "role:assign_permission"):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Permission denied"
        )
    
    success = assign_permission_to_role(db, role_id, permission_id)
    if not success:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Role or Permission not found"
        )
    
    return {"message": "Permission assigned to role successfully"}

@router.delete("/roles/{role_id}/permissions/{permission_id}")
def remove_permission(
    role_id: int,
    permission_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """从角色移除权限"""
    # 检查权限
    if not has_permission(current_user, "role:remove_permission"):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Permission denied"
        )
    
    success = remove_permission_from_role(db, role_id, permission_id)
    if not success:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Role or Permission not found"
        )
    
    return {"message": "Permission removed from role successfully"}