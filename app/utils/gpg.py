import os
import gnupg
from typing import Optional, Tuple
from app.config import settings

# 初始化GPG实例
gpg = None

try:
    gpg_kwargs = {
        "gnupghome": settings.GPG_HOME
    }
    
    # 只有当GPG_BINARY不为None时才传递这个参数
    if settings.GPG_BINARY:
        gpg_kwargs["gpgbinary"] = settings.GPG_BINARY
    
    gpg = gnupg.GPG(**gpg_kwargs)
    
    # 确保GPG目录存在
    os.makedirs(settings.GPG_HOME, exist_ok=True)
except OSError:
    # 如果gpg命令不可用，将gpg设置为None
    gpg = None
    import logging
    logging.warning("GPG command not found, GPG functionality will be disabled")


def generate_key_pair(
    username: str,
    email: str,
    passphrase: str,
    key_type: str = "RSA",
    key_length: int = 2048,
    expires: str = "0"  # 0表示永不过期
) -> Tuple[str, str, str]:
    """生成GPG密钥对
    
    Args:
        username: 用户名
        email: 邮箱
        passphrase: 密钥密码
        key_type: 密钥类型，默认为RSA
        key_length: 密钥长度，默认为2048
        expires: 密钥过期时间，默认为永不过期
    
    Returns:
        公钥、私钥、指纹
    """
    if gpg is None:
        raise Exception("GPG is not available")
        
    input_data = gpg.gen_key_input(
        key_type=key_type,
        key_length=key_length,
        name_real=username,
        name_email=email,
        passphrase=passphrase,
        expire_date=expires
    )
    
    key = gpg.gen_key(input_data)
    
    # 获取公钥
    public_key = gpg.export_keys(key.fingerprint)
    
    # 获取私钥
    private_key = gpg.export_keys(key.fingerprint, secret=True, passphrase=passphrase)
    
    return public_key, private_key, key.fingerprint


def import_public_key(public_key: str) -> str:
    """导入公钥
    
    Args:
        public_key: 公钥字符串
    
    Returns:
        导入的公钥指纹
    """
    if gpg is None:
        raise Exception("GPG is not available")
        
    result = gpg.import_keys(public_key)
    if result.imported == 1:
        return result.fingerprints[0]
    raise Exception(f"Failed to import public key: {result.summary}")


def import_private_key(private_key: str, passphrase: str) -> str:
    """导入私钥
    
    Args:
        private_key: 私钥字符串
        passphrase: 密钥密码
    
    Returns:
        导入的私钥指纹
    """
    if gpg is None:
        raise Exception("GPG is not available")
        
    result = gpg.import_keys(private_key)
    if result.imported == 1:
        return result.fingerprints[0]
    raise Exception(f"Failed to import private key: {result.summary}")


def encrypt_data(data: str, recipient_fingerprint: str) -> str:
    """使用公钥加密数据
    
    Args:
        data: 要加密的数据
        recipient_fingerprint: 接收者公钥指纹
    
    Returns:
        加密后的数据
    """
    if gpg is None:
        raise Exception("GPG is not available")
        
    encrypted = gpg.encrypt(
        data,
        recipient_fingerprint,
        armor=True,
        always_trust=True
    )
    if encrypted.ok:
        return str(encrypted)
    raise Exception(f"Failed to encrypt data: {encrypted.status}")


def decrypt_data(encrypted_data: str, passphrase: str) -> str:
    """使用私钥解密数据
    
    Args:
        encrypted_data: 加密的数据
        passphrase: 私钥密码
    
    Returns:
        解密后的数据
    """
    if gpg is None:
        raise Exception("GPG is not available")
        
    decrypted = gpg.decrypt(
        encrypted_data,
        passphrase=passphrase
    )
    if decrypted.ok:
        return str(decrypted)
    raise Exception(f"Failed to decrypt data: {decrypted.status}")


def get_public_key(fingerprint: str) -> Optional[str]:
    """获取公钥
    
    Args:
        fingerprint: 公钥指纹
    
    Returns:
        公钥字符串，若不存在则返回None
    """
    if gpg is None:
        raise Exception("GPG is not available")
        
    return gpg.export_keys(fingerprint)


def get_private_key(fingerprint: str, passphrase: str) -> Optional[str]:
    """获取私钥
    
    Args:
        fingerprint: 私钥指纹
        passphrase: 密钥密码
    
    Returns:
        私钥字符串，若不存在则返回None
    """
    if gpg is None:
        raise Exception("GPG is not available")
        
    return gpg.export_keys(fingerprint, secret=True, passphrase=passphrase)


def delete_key(fingerprint: str, passphrase: str, secret: bool = True) -> bool:
    """删除密钥
    
    Args:
        fingerprint: 密钥指纹
        passphrase: 密钥密码
        secret: 是否同时删除私钥
    
    Returns:
        是否删除成功
    """
    if gpg is None:
        raise Exception("GPG is not available")
        
    # 先删除私钥（如果需要）
    if secret:
        gpg.delete_keys(fingerprint, secret=True, passphrase=passphrase)
    
    # 删除公钥
    result = gpg.delete_keys(fingerprint)
    return result.ok


def encrypt_file(file_path: str, recipient_fingerprint: str, output_path: Optional[str] = None) -> str:
    """加密文件
    
    Args:
        file_path: 要加密的文件路径
        recipient_fingerprint: 接收者公钥指纹
        output_path: 加密后的文件路径，若不提供则在原文件后添加.gpg后缀
    
    Returns:
        加密后的文件路径
    """
    if gpg is None:
        raise Exception("GPG is not available")
        
    if not output_path:
        output_path = f"{file_path}.gpg"
    
    with open(file_path, "rb") as f:
        encrypted = gpg.encrypt_file(
            f,
            recipients=[recipient_fingerprint],
            output=output_path,
            armor=True,
            always_trust=True
        )
    
    if encrypted.ok:
        return output_path
    raise Exception(f"Failed to encrypt file: {encrypted.status}")


def decrypt_file(encrypted_file_path: str, passphrase: str, output_path: Optional[str] = None) -> str:
    """解密文件
    
    Args:
        encrypted_file_path: 加密后的文件路径
        passphrase: 密钥密码
        output_path: 解密后的文件路径，若不提供则去除.gpg后缀
    
    Returns:
        解密后的文件路径
    """
    if gpg is None:
        raise Exception("GPG is not available")
        
    if not output_path:
        if encrypted_file_path.endswith(".gpg"):
            output_path = encrypted_file_path[:-4]
        else:
            output_path = f"{encrypted_file_path}.decrypted"
    
    with open(encrypted_file_path, "rb") as f:
        decrypted = gpg.decrypt_file(
            f,
            passphrase=passphrase,
            output=output_path
        )
    
    if decrypted.ok:
        return output_path
    raise Exception(f"Failed to decrypt file: {decrypted.status}")


def verify_signature(signed_data: str) -> bool:
    """验证签名
    
    Args:
        signed_data: 带签名的数据
    
    Returns:
        签名是否有效
    """
    if gpg is None:
        raise Exception("GPG is not available")
        
    verified = gpg.verify(signed_data)
    return verified.valid


def sign_data(data: str, fingerprint: str, passphrase: str) -> str:
    """签名数据
    
    Args:
        data: 要签名的数据
        fingerprint: 密钥指纹
        passphrase: 密钥密码
    
    Returns:
        带签名的数据
    """
    if gpg is None:
        raise Exception("GPG is not available")
        
    signed = gpg.sign(
        data,
        keyid=fingerprint,
        passphrase=passphrase,
        armor=True
    )
    if signed.ok:
        return str(signed)
    raise Exception(f"Failed to sign data: {signed.status}")