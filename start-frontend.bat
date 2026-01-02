@echo off
chcp 65001
echo ========================================
echo           启动前端服务器
echo ========================================
echo.

cd /d "%~dp0"
echo 正在启动Vite前端服务器...
echo 前端服务将运行在: http://localhost:5173
echo 按 Ctrl+C 可停止服务器
echo.

cd frontend
npm run dev