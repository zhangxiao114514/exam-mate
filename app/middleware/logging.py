from fastapi import Request, Response
from fastapi.routing import APIRoute
from app.utils.logger import log_info, log_error
import time

class LoggingRoute(APIRoute):
    """日志中间件，记录HTTP请求和响应"""
    
    def get_route_handler(self):
        original_route_handler = super().get_route_handler()
        
        async def log_request(request: Request) -> Response:
            # 记录请求开始时间
            start_time = time.time()
            
            # 记录请求信息
            log_info(
                "请求信息",
                method=request.method,
                url=str(request.url),
                client=request.client.host if request.client else "unknown",
                headers=dict(request.headers)
            )
            
            try:
                # 执行请求处理
                response = await original_route_handler(request)
                
                # 计算请求处理时间
                process_time = time.time() - start_time
                
                # 记录响应信息
                log_info(
                    "响应信息",
                    method=request.method,
                    url=str(request.url),
                    status_code=response.status_code,
                    process_time=f"{process_time:.3f}s"
                )
                
                return response
            except Exception as e:
                # 记录异常信息
                process_time = time.time() - start_time
                log_error(
                    "请求处理异常",
                    method=request.method,
                    url=str(request.url),
                    process_time=f"{process_time:.3f}s",
                    error=str(e)
                )
                raise
        
        return log_request