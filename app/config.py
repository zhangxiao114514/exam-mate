from pydantic_settings import BaseSettings
from typing import Optional

class Settings(BaseSettings):
    # 数据库配置
    DATABASE_URL: str = "sqlite:///./exam_system.db"
    
    # JWT配置
    SECRET_KEY: str = "your-secret-key-here"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 30
    
    # Redis配置
    REDIS_URL: str = "redis://localhost:6379/0"
    
    # RabbitMQ配置
    RABBITMQ_URL: str = "amqp://guest:guest@localhost:5672/"
    
    # GPG配置
    GPG_HOME: str = "./gpg"
    GPG_BINARY: Optional[str] = None
    GPG_PUBLIC_KEY_PATH: str = "./gpg/public.key"
    
    # 应用配置
    APP_NAME: str = "答题卡系统"
    DEBUG: bool = True
    
    # CORS配置
    CORS_ORIGINS: list = ["http://localhost:5173", "http://localhost:3000"]  # 允许的前端域名
    CORS_ALLOW_CREDENTIALS: bool = True
    CORS_ALLOW_METHODS: list = ["GET", "POST", "PUT", "DELETE", "OPTIONS"]
    CORS_ALLOW_HEADERS: list = ["Authorization", "Content-Type", "X-Requested-With"]
    
    class Config:
        env_file = ".env"
        case_sensitive = True

settings = Settings()