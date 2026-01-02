from fastapi import Request
from slowapi import Limiter, _rate_limit_exceeded_handler
from slowapi.errors import RateLimitExceeded
from slowapi.util import get_remote_address
from app.utils.logger import log_warning

# 初始化速率限制器
limiter = Limiter(
    key_func=get_remote_address,
    default_limits=["100/minute"]
)

# 速率限制处理函数
async def custom_rate_limit_exceeded_handler(request: Request, exc: RateLimitExceeded):
    log_warning(
        "速率限制超过",
        client=get_remote_address(request),
        path=request.url.path,
        limit=exc.limit,
        remaining=exc.remaining
    )
    # 使用默认的处理函数
    return await _rate_limit_exceeded_handler(request, exc)