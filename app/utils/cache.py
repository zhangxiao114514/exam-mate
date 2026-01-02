import redis.asyncio as redis
from typing import Optional, Any, Callable, TypeVar
import json
from app.config import settings
from app.utils.logger import logger
import asyncio

# 创建异步Redis客户端
redis_client = redis.from_url(
    settings.REDIS_URL,
    max_connections=50,
    decode_responses=True
)

# 类型变量用于装饰器
T = TypeVar('T')

# 缓存装饰器
def cache(key: str, expire: int = 3600):
    """缓存装饰器
    
    Args:
        key: 缓存键名，支持格式化字符串
        expire: 过期时间，单位秒
    """
    def decorator(func: Callable[..., T]) -> Callable[..., T]:
        async def wrapper(*args, **kwargs):
            # 格式化缓存键
            cache_key = key.format(*args, **kwargs)
            
            # 尝试从缓存获取数据
            try:
                cached_data = await redis_client.get(cache_key)
                if cached_data:
                    logger.debug(f"Cache hit for key: {cache_key}")
                    return json.loads(cached_data)
            except Exception as e:
                logger.error(f"Error getting cache for key {cache_key}: {e}")
            
            # 执行原函数
            result = await func(*args, **kwargs)
            
            # 将结果存入缓存
            try:
                await redis_client.setex(cache_key, expire, json.dumps(result))
                logger.debug(f"Cache set for key: {cache_key}, expire: {expire}s")
            except Exception as e:
                logger.error(f"Error setting cache for key {cache_key}: {e}")
            
            return result
        return wrapper
    return decorator

# 异步缓存工具函数
async def set_cache(key: str, value: Any, expire: int = 3600):
    """设置缓存
    
    Args:
        key: 缓存键名
        value: 缓存值
        expire: 过期时间，单位秒
    """
    try:
        await redis_client.setex(key, expire, json.dumps(value))
        logger.debug(f"Cache set for key: {key}, expire: {expire}s")
    except Exception as e:
        logger.error(f"Error setting cache for key {key}: {e}")

async def get_cache(key: str) -> Optional[Any]:
    """获取缓存
    
    Args:
        key: 缓存键名
    
    Returns:
        缓存值，如果不存在则返回None
    """
    try:
        cached_data = await redis_client.get(key)
        if cached_data:
            logger.debug(f"Cache hit for key: {key}")
            return json.loads(cached_data)
        logger.debug(f"Cache miss for key: {key}")
    except Exception as e:
        logger.error(f"Error getting cache for key {key}: {e}")
    return None

async def delete_cache(key: str):
    """删除缓存
    
    Args:
        key: 缓存键名
    """
    try:
        await redis_client.delete(key)
        logger.debug(f"Cache deleted for key: {key}")
    except Exception as e:
        logger.error(f"Error deleting cache for key {key}: {e}")

async def delete_cache_pattern(pattern: str):
    """删除匹配模式的缓存
    
    Args:
        pattern: 缓存键名模式，支持通配符
    """
    try:
        keys = await redis_client.keys(pattern)
        if keys:
            await redis_client.delete(*keys)
            logger.debug(f"Cache pattern deleted: {pattern}, keys: {len(keys)}")
    except Exception as e:
        logger.error(f"Error deleting cache pattern {pattern}: {e}")

async def close_redis():
    """关闭Redis连接"""
    try:
        await redis_client.aclose()
        logger.info("Redis connection closed")
    except Exception as e:
        logger.error(f"Error closing Redis connection: {e}")