from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session
from app.database import get_db
from app.models import User, GPGKey
from app.auth.auth import get_current_user, get_current_active_user
from app.utils.rbac import has_permission
from app.utils.gpg import (
    generate_key_pair,
    import_public_key,
    import_private_key,
    encrypt_data,
    decrypt_data,
    delete_key
)

router = APIRouter()

# GPG密钥管理API

@router.post("/generate-key-pair")
def generate_user_key_pair(
    passphrase: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """为用户生成GPG密钥对"""
    # 检查权限
    if not has_permission(current_user, "gpg:generate_key"):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Permission denied"
        )
    
    # 检查用户是否已有密钥
    existing_key = db.query(GPGKey).filter(GPGKey.user_id == current_user.id).first()
    if existing_key:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="User already has a GPG key pair"
        )
    
    # 生成密钥对
    try:
        public_key, private_key, fingerprint = generate_key_pair(
            username=current_user.username,
            email=current_user.email,
            passphrase=passphrase
        )
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to generate key pair: {str(e)}"
        )
    
    # 保存密钥到数据库
    gpg_key = GPGKey(
        user_id=current_user.id,
        public_key=public_key,
        private_key=private_key,
        fingerprint=fingerprint
    )
    db.add(gpg_key)
    db.commit()
    db.refresh(gpg_key)
    
    return {
        "message": "GPG key pair generated successfully",
        "fingerprint": fingerprint
    }

@router.get("/key")
def get_user_key(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """获取用户的GPG密钥信息"""
    # 检查权限
    if not has_permission(current_user, "gpg:get_key"):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Permission denied"
        )
    
    # 获取用户密钥
    gpg_key = db.query(GPGKey).filter(GPGKey.user_id == current_user.id).first()
    if not gpg_key:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="GPG key not found for user"
        )
    
    return {
        "fingerprint": gpg_key.fingerprint,
        "public_key": gpg_key.public_key,
        "is_active": gpg_key.is_active,
        "created_at": gpg_key.created_at
    }

@router.post("/encrypt")
def encrypt_user_data(
    data: str,
    recipient_fingerprint: Optional[str] = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """加密数据"""
    # 检查权限
    if not has_permission(current_user, "gpg:encrypt"):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Permission denied"
        )
    
    # 如果没有提供接收者指纹，使用当前用户的指纹
    if not recipient_fingerprint:
        gpg_key = db.query(GPGKey).filter(GPGKey.user_id == current_user.id).first()
        if not gpg_key:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="GPG key not found for user"
            )
        recipient_fingerprint = gpg_key.fingerprint
    
    # 加密数据
    try:
        encrypted_data = encrypt_data(data, recipient_fingerprint)
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to encrypt data: {str(e)}"
        )
    
    return {
        "encrypted_data": encrypted_data,
        "recipient_fingerprint": recipient_fingerprint
    }

@router.post("/decrypt")
def decrypt_user_data(
    encrypted_data: str,
    passphrase: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """解密数据"""
    # 检查权限
    if not has_permission(current_user, "gpg:decrypt"):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Permission denied"
        )
    
    # 解密数据
    try:
        decrypted_data = decrypt_data(encrypted_data, passphrase)
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to decrypt data: {str(e)}"
        )
    
    return {
        "decrypted_data": decrypted_data
    }

@router.delete("/delete-key")
def delete_user_key(
    passphrase: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """删除用户的GPG密钥"""
    # 检查权限
    if not has_permission(current_user, "gpg:delete_key"):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Permission denied"
        )
    
    # 获取用户密钥
    gpg_key = db.query(GPGKey).filter(GPGKey.user_id == current_user.id).first()
    if not gpg_key:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="GPG key not found for user"
        )
    
    # 删除密钥
    try:
        delete_key(gpg_key.fingerprint, passphrase)
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to delete key: {str(e)}"
        )
    
    # 从数据库中删除密钥记录
    db.delete(gpg_key)
    db.commit()
    
    return {"message": "GPG key deleted successfully"}

@router.post("/import-public-key")
def import_user_public_key(
    public_key: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """导入用户公钥"""
    # 检查权限
    if not has_permission(current_user, "gpg:import_public_key"):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Permission denied"
        )
    
    # 检查用户是否已有密钥
    existing_key = db.query(GPGKey).filter(GPGKey.user_id == current_user.id).first()
    if existing_key:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="User already has a GPG key pair"
        )
    
    # 导入公钥
    try:
        fingerprint = import_public_key(public_key)
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to import public key: {str(e)}"
        )
    
    # 保存公钥到数据库
    gpg_key = GPGKey(
        user_id=current_user.id,
        public_key=public_key,
        fingerprint=fingerprint
    )
    db.add(gpg_key)
    db.commit()
    db.refresh(gpg_key)
    
    return {
        "message": "Public key imported successfully",
        "fingerprint": fingerprint
    }

@router.post("/import-private-key")
def import_user_private_key(
    private_key: str,
    passphrase: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """导入用户私钥"""
    # 检查权限
    if not has_permission(current_user, "gpg:import_private_key"):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Permission denied"
        )
    
    # 检查用户是否已有密钥
    existing_key = db.query(GPGKey).filter(GPGKey.user_id == current_user.id).first()
    if not existing_key:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Public key not found for user. Please import public key first."
        )
    
    # 导入私钥
    try:
        fingerprint = import_private_key(private_key, passphrase)
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to import private key: {str(e)}"
        )
    
    # 验证私钥与公钥是否匹配
    if fingerprint != existing_key.fingerprint:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Private key does not match the imported public key"
        )
    
    # 保存私钥到数据库
    existing_key.private_key = private_key
    db.commit()
    db.refresh(existing_key)
    
    return {"message": "Private key imported successfully"}