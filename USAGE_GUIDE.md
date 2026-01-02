# 答题卡系统使用指南

## 1. 系统概述

答题卡系统是一个功能完整、安全可靠的在线考试管理平台，支持多种题型、自动判题、GPG加密等功能。

### 主要功能

- ✅ 题库管理
- ✅ 答题卡生成
- ✅ RESTful API
- ✅ GPG加密
- ✅ 自动判题
- ✅ 人工评分
- ✅ 用户认证
- ✅ RBAC权限管理
- ✅ 成绩统计分析
- ✅ PDF导出

## 2. 系统架构

### 技术栈

| 分类 | 技术 | 版本 |
|------|------|------|
| 后端框架 | FastAPI | 0.104.1 |
| 数据库 | PostgreSQL | - |
| ORM | SQLAlchemy | 2.0.23 |
| 认证 | JWT | - |
| 缓存 | Redis | 5.0.1 |
| 异步任务 | Celery | 5.3.6 |
| 加密 | GPG | - |
| 前端框架 | React | 19.2.0 |
| UI组件 | Ant Design | 6.1.2 |
| 状态管理 | Zustand | 5.0.9 |
| 构建工具 | Vite | 7.2.4 |
| 语言 | TypeScript | 5.9.3 |

### 架构图

```
┌─────────────────────────────────────────────────────────────┐
│                       客户端浏览器                          │
└─────────────────┬───────────────────────────────────────────┘
                  │
┌─────────────────▼───────────────────────────────────────────┐
│                       前端应用 (React + TypeScript)          │
└─────────────────┬───────────────────────────────────────────┘
                  │
┌─────────────────▼───────────────────────────────────────────┐
│                       后端API (FastAPI)                    │
├─────────────┬─────────────┬─────────────┬─────────────────┤
│  认证模块   │  题库管理   │ 答题卡生成  │  自动判题       │
└─────────────┼─────────────┼─────────────┼─────────────────┘
              │             │             │
┌─────────────▼─────────────▼─────────────▼─────────────────┐
│                       数据库 (PostgreSQL)                   │
└───────────────────────────────────────────────────────────┘
                  │
┌─────────────────▼───────────────────────────────────────────┐
│                       缓存 (Redis)                         │
└───────────────────────────────────────────────────────────┘
                  │
┌─────────────────▼───────────────────────────────────────────┐
│                       消息队列 (Celery)                     │
└───────────────────────────────────────────────────────────┘
```

## 3. 快速开始

### 3.1 环境准备

#### 系统要求

- Windows 10/11 或 Linux/macOS
- Python 3.10+
- Node.js 18+
- PostgreSQL 14+
- Redis 6+

#### 安装依赖

##### 后端依赖

```bash
# 创建虚拟环境
python -m venv .venv

# 激活虚拟环境
# Windows
.venv\Scripts\activate
# Linux/macOS
source .venv/bin/activate

# 安装依赖
pip install -r requirements.txt
```

##### 前端依赖

```bash
cd frontend
npm install
```

### 3.2 配置文件

#### 后端配置

创建 `.env` 文件，配置以下环境变量：

```env
# 数据库配置
DATABASE_URL=postgresql://admin:password@localhost:5432/exam_system

# JWT配置
SECRET_KEY=your-secret-key-here
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30

# Redis配置
REDIS_URL=redis://localhost:6379/0

# RabbitMQ配置
RABBITMQ_URL=amqp://guest:guest@localhost:5672/

# GPG配置
GPG_HOME=./gpg
GPG_BINARY=None
```

#### 前端配置

创建 `frontend/.env` 文件：

```env
VITE_API_URL=http://localhost:8000/api
```

### 3.3 启动服务

#### 启动后端服务

```bash
# 开发模式
uvicorn main:app --reload --port 8000

# 生产模式
uvicorn main:app --host 0.0.0.0 --port 8000
```

#### 启动前端服务

```bash
cd frontend
npm run dev
```

#### 启动Celery工作器

```bash
celery -A app.celery worker --loglevel=info
```

### 3.4 访问系统

- **前端应用**：http://localhost:5173
- **API文档**：http://localhost:8000/docs
- **ReDoc文档**：http://localhost:8000/redoc
- **健康检查**：http://localhost:8000/health

## 4. 系统功能使用

### 4.1 用户管理

#### 注册

```bash
curl -X POST http://localhost:8000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","email":"admin@example.com","password":"password123","full_name":"Admin User"}'
```

#### 登录

```bash
curl -X POST http://localhost:8000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"password123"}'
```

### 4.2 题库管理

#### 创建题库

```bash
curl -X POST http://localhost:8000/api/questions/banks \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{"name":"数学题库","description":"高中数学题库","is_active":true}'
```

#### 添加题目

```bash
curl -X POST http://localhost:8000/api/questions \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{"question_bank_id":1,"type":"single_choice","content":"2+2=?","options":"[{\"id\":1,\"text\":\"3\"},{\"id\":2,\"text\":\"4\"},{\"id\":3,\"text\":\"5\"},{\"id\":4,\"text\":\"6\"}]","correct_answer":"[2]","score":5.0,"difficulty":0.5,"tags":"数学,基础"}'
```

### 4.3 答题卡管理

#### 创建答题卡模板

```bash
curl -X POST http://localhost:8000/api/answer-sheets/templates \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{"name":"数学答题卡模板","description":"高中数学考试答题卡","config":"{\"header\":\"数学考试\",\"footer\":\"第{page}页，共{total_pages}页\"}"}'
```

#### 生成答题卡

```bash
curl -X POST http://localhost:8000/api/answer-sheets \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{"template_id":1,"name":"数学期中考试","description":"2025年秋季数学期中考试","question_ids":[1,2,3,4,5]}'
```

#### 导出PDF

```bash
curl -X GET http://localhost:8000/api/answer-sheets/1/export \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -o answer_sheet.pdf
```

### 4.4 答题与评分

#### 提交答案

```bash
curl -X POST http://localhost:8000/api/answer-sheets/1/submit \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{"answers":[{"question_id":1,"answer":"[2]"},{"question_id":2,"answer":"[1,3]","encrypted":false}]}'
```

#### 自动评分

```bash
curl -X POST http://localhost:8000/api/scoring/auto/1 \
  -H "Authorization: Bearer YOUR_TOKEN"
```

#### 人工评分

```bash
curl -X POST http://localhost:8000/api/scoring/manual \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{"user_answer_id":1,"score":8.5,"comments":"回答较为完整，但有细节错误"}'
```

## 5. API 参考

### 5.1 认证相关

| API路径 | 方法 | 描述 | 权限 |
|---------|------|------|------|
| `/api/auth/register` | POST | 用户注册 | 无 |
| `/api/auth/login` | POST | 用户登录 | 无 |
| `/api/auth/refresh` | POST | 刷新令牌 | 已登录 |
| `/api/auth/me` | GET | 获取当前用户信息 | 已登录 |

### 5.2 用户管理

| API路径 | 方法 | 描述 | 权限 |
|---------|------|------|------|
| `/api/users` | GET | 获取用户列表 | 管理员 |
| `/api/users/{id}` | GET | 获取用户详情 | 管理员 |
| `/api/users/{id}` | PUT | 更新用户信息 | 管理员/本人 |
| `/api/users/{id}` | DELETE | 删除用户 | 管理员 |

### 5.3 题库管理

| API路径 | 方法 | 描述 | 权限 |
|---------|------|------|------|
| `/api/questions/banks` | GET | 获取题库列表 | 已登录 |
| `/api/questions/banks` | POST | 创建题库 | 管理员 |
| `/api/questions/banks/{id}` | GET | 获取题库详情 | 已登录 |
| `/api/questions` | GET | 获取题目列表 | 已登录 |
| `/api/questions` | POST | 创建题目 | 管理员 |
| `/api/questions/{id}` | GET | 获取题目详情 | 已登录 |
| `/api/questions/{id}` | PUT | 更新题目 | 管理员 |

### 5.4 答题卡管理

| API路径 | 方法 | 描述 | 权限 |
|---------|------|------|------|
| `/api/answer-sheets/templates` | GET | 获取模板列表 | 已登录 |
| `/api/answer-sheets/templates` | POST | 创建模板 | 管理员 |
| `/api/answer-sheets` | GET | 获取答题卡列表 | 已登录 |
| `/api/answer-sheets` | POST | 创建答题卡 | 管理员 |
| `/api/answer-sheets/{id}/export` | GET | 导出PDF | 已登录 |
| `/api/answer-sheets/{id}/submit` | POST | 提交答案 | 已登录 |

### 5.5 评分管理

| API路径 | 方法 | 描述 | 权限 |
|---------|------|------|------|
| `/api/scoring/auto/{answer_sheet_id}` | POST | 自动评分 | 管理员 |
| `/api/scoring/manual` | POST | 人工评分 | 管理员 |
| `/api/scoring/{score_id}` | GET | 获取评分详情 | 已登录 |
| `/api/scoring/statistics` | GET | 成绩统计 | 管理员 |

## 6. 权限管理

### 6.1 角色定义

| 角色 | 描述 | 权限 |
|------|------|------|
| 超级管理员 | 系统最高权限 | 所有功能 |
| 管理员 | 题库和考试管理 | 题库管理、答题卡生成、评分 |
| 教师 | 教学相关功能 | 查看题库、评分、统计 |
| 学生 | 普通用户 | 查看题目、答题 |

### 6.2 权限配置

权限配置通过RBAC（基于角色的访问控制）实现，支持细粒度权限控制。

## 7. 安全机制

### 7.1 数据加密

- **传输加密**：使用HTTPS协议
- **存储加密**：敏感数据加密存储
- **GPG加密**：用户答案支持GPG加密

### 7.2 访问控制

- **JWT认证**：基于令牌的认证机制
- **RBAC权限**：基于角色的访问控制
- **IP限制**：支持IP白名单
- **速率限制**：防止暴力破解

### 7.3 数据安全

- **数据备份**：定时备份数据库
- **审计日志**：记录所有操作日志
- **SQL注入防护**：使用ORM和参数化查询
- **XSS防护**：输入验证和输出编码

## 8. 系统维护

### 8.1 数据库备份

```bash
# 备份数据库
pg_dump -U admin -d exam_system -f backup_$(date +%Y%m%d_%H%M%S).sql

# 恢复数据库
psql -U admin -d exam_system -f backup.sql
```

### 8.2 日志管理

日志文件位于 `logs/` 目录，按日期滚动保存。

### 8.3 性能监控

- **API监控**：通过日志查看响应时间和请求数
- **数据库监控**：使用PgAdmin或其他工具
- **Redis监控**：使用Redis Commander或其他工具

## 9. 常见问题

### 9.1 数据库连接失败

- 检查PostgreSQL服务是否启动
- 检查数据库配置是否正确
- 检查防火墙设置

### 9.2 Redis连接失败

- 检查Redis服务是否启动
- 检查Redis配置是否正确
- 检查防火墙设置

### 9.3 前端无法访问后端API

- 检查CORS配置
- 检查后端服务是否启动
- 检查前端API地址配置

### 9.4 GPG加密失败

- 确保GPG_HOME目录存在且有写入权限
- 检查GPG密钥是否正确配置

## 10. 开发指南

### 10.1 代码结构

```
├── app/                 # 后端应用
│   ├── api/             # API路由
│   ├── auth/            # 认证模块
│   ├── config.py        # 配置文件
│   ├── database.py      # 数据库连接
│   ├── middleware/      # 中间件
│   ├── models/          # 数据模型
│   ├── schemas/         # 数据验证
│   ├── services/        # 业务逻辑
│   └── utils/           # 工具函数
├── frontend/            # 前端应用
│   ├── public/          # 静态资源
│   ├── src/             # 源代码
│   │   ├── components/  # 组件
│   │   ├── hooks/       # 自定义hooks
│   │   ├── pages/       # 页面
│   │   ├── routes/      # 路由
│   │   ├── services/    # API服务
│   │   ├── store/       # 状态管理
│   │   └── utils/       # 工具函数
│   ├── index.html       # 入口HTML
│   ├── package.json     # 前端依赖
│   ├── tsconfig.json    # TypeScript配置
│   └── vite.config.ts   # Vite配置
├── main.py              # 后端入口
├── requirements.txt     # 后端依赖
└── USAGE_GUIDE.md       # 使用指南
```

### 10.2 开发流程

1. 创建分支：`git checkout -b feature/feature-name`
2. 开发功能
3. 运行测试：`pytest`
4. 代码检查：`mypy app/`
5. 提交代码：`git commit -m "Add feature"`
6. 推送分支：`git push origin feature/feature-name`
7. 创建PR

### 10.3 测试

```bash
# 运行后端测试
pytest

# 运行前端测试
cd frontend
npm test

# 代码检查
mypy app/
cd frontend
npm run lint
```

## 11. 部署指南

### 11.1 Docker部署

```bash
# 构建镜像
docker-compose build

# 启动服务
docker-compose up -d
```

### 11.2 服务器部署

#### Nginx配置

```nginx
server {
    listen 80;
    server_name example.com;

    location / {
        root /path/to/frontend/dist;
        index index.html;
        try_files $uri $uri/ /index.html;
    }

    location /api {
        proxy_pass http://localhost:8000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    location /docs {
        proxy_pass http://localhost:8000/docs;
        proxy_set_header Host $host;
    }
}
```

#### 系统服务配置

```bash
# 创建systemd服务文件
/etc/systemd/system/exam-system.service

[Unit]
Description=Exam System API
After=network.target postgresql.service redis.service

[Service]
User=www-data
Group=www-data
WorkingDirectory=/path/to/project
ExecStart=/path/to/venv/bin/uvicorn main:app --host 0.0.0.0 --port 8000
Restart=always

[Install]
WantedBy=multi-user.target

# 启动服务
systemctl enable exam-system
systemctl start exam-system
systemctl status exam-system
```

## 12. 技术支持

### 12.1 联系方式

- 邮件：support@example.com
- 文档：http://example.com/docs
- GitHub：https://github.com/example/exam-system

### 12.2 版本更新

定期更新系统版本，修复bug和添加新功能。

## 13. 附录

### 13.1 API响应格式

```json
{
  "code": 200,
  "message": "success",
  "data": {}
}
```

### 13.2 错误码定义

| 错误码 | 描述 |
|--------|------|
| 200 | 成功 |
| 400 | 请求错误 |
| 401 | 未认证 |
| 403 | 无权限 |
| 404 | 资源不存在 |
| 500 | 服务器错误 |

### 13.3 术语表

| 术语 | 解释 |
|------|------|
| 题库 | 存储题目的集合 |
| 答题卡 | 包含题目和答案区域的文档 |
| 题型 | 题目类型，如单选题、多选题等 |
| GPG | 用于加密和签名的开源软件 |
| JWT | JSON Web Token，用于身份验证 |
| RBAC | 基于角色的访问控制 |
| ORM | 对象关系映射 |
| CORS | 跨域资源共享 |

---

**答题卡系统 v1.0.0**

*本指南会定期更新，请关注最新版本。*
