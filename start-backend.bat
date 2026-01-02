@echo off
chcp 65001
echo ========================================
echo           启动后端服务器
echo ========================================
echo.

cd /d "%~dp0"
echo 正在启动FastAPI后端服务器...
echo 后端服务将运行在: http://127.0.0.1:8000
echo 按 Ctrl+C 可停止服务器
echo.

REM 激活虚拟环境并启动后端
call .venv\Scripts\activate.bat
uvicorn main:app --reload --port 8000