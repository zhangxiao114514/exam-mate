from loguru import logger
import os
from app.config import settings

# 确保日志目录存在
log_dir = os.path.join(os.getcwd(), "logs")
os.makedirs(log_dir, exist_ok=True)

# 配置日志
logger.add(
    os.path.join(log_dir, "app.log"),
    level="INFO",
    rotation="10 MB",  # 每10MB旋转一次日志文件
    retention="7 days",  # 保留7天的日志
    compression="zip",  # 压缩旧日志
    format="{time:YYYY-MM-DD HH:mm:ss} | {level} | {name}:{line} | {message}",  # 日志格式
    encoding="utf-8"
)

logger.add(
    os.path.join(log_dir, "error.log"),
    level="ERROR",
    rotation="10 MB",
    retention="30 days",
    compression="zip",
    format="{time:YYYY-MM-DD HH:mm:ss} | {level} | {name}:{line} | {message}",
    encoding="utf-8"
)

# 控制台日志配置
logger.add(
    lambda msg: print(msg, end=""),
    level="DEBUG",
    format="<green>{time:YYYY-MM-DD HH:mm:ss}</green> | <level>{level}</level> | <cyan>{name}:{line}</cyan> | <level>{message}</level>",
    colorize=True
)

logger.info("日志系统初始化完成")

# 日志工具函数
def log_info(message: str, **kwargs):
    """记录INFO级别的日志"""
    logger.info(message, **kwargs)

def log_warning(message: str, **kwargs):
    """记录WARNING级别的日志"""
    logger.warning(message, **kwargs)

def log_error(message: str, **kwargs):
    """记录ERROR级别的日志"""
    logger.error(message, **kwargs)

def log_debug(message: str, **kwargs):
    """记录DEBUG级别的日志"""
    logger.debug(message, **kwargs)

def log_exception(message: str, **kwargs):
    """记录EXCEPTION级别的日志"""
    logger.exception(message, **kwargs)