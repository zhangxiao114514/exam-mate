from fastapi import Request, Response
from uuid import uuid4

async def add_request_id_middleware(request: Request, call_next):
    """请求ID中间件，为每个请求添加唯一的请求ID"""
    # 生成请求ID
    request_id = str(uuid4())
    
    # 将请求ID添加到请求头中
    request.state.request_id = request_id
    
    # 处理请求
    response = await call_next(request)
    
    # 将请求ID添加到响应头中
    response.headers["X-Request-ID"] = request_id
    
    return response