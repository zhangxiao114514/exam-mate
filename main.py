from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.middleware.gzip import GZipMiddleware
from app.api import auth, users, questions, answer_sheets, scoring, rbac, gpg, exams
from app.database import engine, Base
from app.utils.cache import redis_client, close_redis
from app.utils.logger import logger

# 延迟创建数据库表，避免启动时数据库连接失败导致服务崩溃
# 只有在第一次请求数据库时才会真正连接
from sqlalchemy.exc import OperationalError

try:
    # 尝试连接数据库并创建表
    Base.metadata.create_all(bind=engine)
    logger.info("数据库表创建成功")
except OperationalError as e:
    logger.error(f"数据库连接失败: {e}")
    logger.warning("服务将继续启动，但数据库相关功能将不可用")

app = FastAPI(
    title="答题卡系统 API",
    description="一个功能完整、安全可靠的答题卡系统，支持多种题型、GPG加密、自动判题等功能。详细文档请查看API文档页面。",
    version="1.0.2",
    openapi_url="/api/openapi.json",
    docs_url="/docs",
    redoc_url="/redoc"
)

# 使用Gzip压缩中间件，降低minimum_size以提高压缩效果
app.add_middleware(GZipMiddleware, minimum_size=500)

# 使用日志中间件
from app.middleware.logging import LoggingRoute
app.router.route_class = LoggingRoute

# 使用速率限制中间件
from slowapi import Limiter, _rate_limit_exceeded_handler
from slowapi.errors import RateLimitExceeded
from app.middleware.rate_limit import limiter, custom_rate_limit_exceeded_handler

app.state.limiter = limiter
app.add_exception_handler(RateLimitExceeded, custom_rate_limit_exceeded_handler)

# 配置CORS
from app.config import settings

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=settings.CORS_ALLOW_CREDENTIALS,
    allow_methods=settings.CORS_ALLOW_METHODS,
    allow_headers=settings.CORS_ALLOW_HEADERS,
)

# 添加请求ID中间件
from app.middleware.request_id import add_request_id_middleware
app.middleware("http")(add_request_id_middleware)

# 添加安全头中间件
@app.middleware("http")
async def security_headers(request, call_next):
    response = await call_next(request)
    # 添加安全头
    response.headers["X-Content-Type-Options"] = "nosniff"
    response.headers["X-Frame-Options"] = "DENY"
    response.headers["X-XSS-Protection"] = "1; mode=block"
    response.headers["Strict-Transport-Security"] = "max-age=31536000; includeSubDomains"
    response.headers["Referrer-Policy"] = "strict-origin-when-cross-origin"
    return response

# 注册路由
app.include_router(auth, prefix="/api/auth", tags=["认证"])
app.include_router(users, prefix="/api/users", tags=["用户管理"])
app.include_router(questions, prefix="/api/questions", tags=["题库管理"])
app.include_router(answer_sheets, prefix="/api/answer-sheets", tags=["答题卡管理"])
app.include_router(scoring, prefix="/api/scoring", tags=["评分管理"])
app.include_router(rbac, prefix="/api/rbac", tags=["RBAC权限管理"])
app.include_router(gpg, prefix="/api/gpg", tags=["GPG加密管理"])
app.include_router(exams, prefix="/api/exams", tags=["考试管理"])

@app.get("/")
def read_root():
    return {"message": "欢迎使用答题卡系统 API"}

@app.get("/health")
async def health_check():
    """健康检查"""
    # 检查Redis连接
    redis_health = False
    try:
        await redis_client.ping()
        redis_health = True
        logger.debug("Redis connection is healthy")
    except Exception as e:
        logger.error(f"Redis connection error: {e}")
    
    return {
        "status": "healthy",
        "redis_health": redis_health
    }

# 应用关闭事件
@app.on_event("shutdown")
async def shutdown_event():
    """应用关闭事件"""
    logger.info("Application is shutting down...")
    # 关闭Redis连接
    await close_redis()
    logger.info("Application shutdown completed")