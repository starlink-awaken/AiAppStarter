# StartNewProject Workflow

创建新的AI增强应用项目，基于BabyCare项目最佳实践。

## 前置条件

- [x] PAI系统已安装
- [x] AiAppStarter skill已激活
- [x] Docker Desktop已安装并运行
- [x] Python 3.11+ 已安装
- [x] Node.js 18+ 已安装

## 输入参数

| 参数 | 类型 | 必填 | 说明 |
|-----|------|-----|------|
| `project_name` | string | 是 | 项目名称（英文， kebab-case） |
| `project_description` | string | 否 | 项目描述 |
| `tech_stack` | object | 否 | 技术栈配置 |
| `ai_features` | array | 否 | 需要的AI功能列表 |

### 默认技术栈

```yaml
tech_stack:
  backend:
    framework: "FastAPI"
    language: "Python 3.11+"
    database: "SQLite/PostgreSQL"
    ai: "Claude API + LangChain"

  frontend:
    framework: "React + TypeScript"
    build_tool: "Vite"
    ui_library: "shadcn/ui"

  testing:
    backend: "pytest"
    frontend: "vitest"
    coverage: "95%"

  deployment:
    container: "Docker"
    orchestration: "Docker Compose"
```

## 工作流程

### Step 1: 项目初始化

```bash
# 创建项目目录
mkdir -p ~/Projects/{project_name}
cd ~/Projects/{project_name}

# 初始化Git
git init
```

### Step 2: 生成项目结构

根据 `Templates/ProjectStructure.yaml` 生成：

```
{project_name}/
├── backend/
│   ├── app/
│   │   ├── __init__.py
│   │   ├── main.py              # FastAPI入口
│   │   ├── config.py            # 配置管理
│   │   ├── models/              # 数据模型
│   │   ├── routers/             # API路由
│   │   ├── services/            # 业务逻辑
│   │   └── utils/               # 工具函数
│   ├── tests/                   # 测试文件
│   ├── requirements.txt         # Python依赖
│   ├── pytest.ini              # Pytest配置
│   └── Dockerfile
├── frontend/
│   ├── src/
│   │   ├── __tests__/          # 测试文件
│   │   ├── components/         # React组件
│   │   ├── pages/              # 页面
│   │   ├── services/           # API调用
│   │   ├── types/              # 类型定义
│   │   ├── hooks/              # 自定义Hooks
│   │   ├── utils/              # 工具函数
│   │   ├── App.tsx
│   │   └── main.tsx
│   ├── package.json
│   ├── vite.config.ts
│   ├── vitest.config.ts
│   └── Dockerfile
├── scripts/
│   ├── setup-env.sh            # 环境搭建
│   ├── validate-env.sh         # 验证
│   └── db_manager.py           # 数据库管理
├── docs/
│   ├── API.md
│   └── DEPLOYMENT.md
├── data/                        # 数据存储
├── docker-compose.yml
├── .env.example
├── .gitignore
└── README.md
```

### Step 3: 配置后端

#### FastAPI应用 (backend/app/main.py)

```python
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI(
    title="{project_name} API",
    description="AI增强应用后端服务",
    version="1.0.0"
)

# CORS配置
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/health")
async def health_check():
    return {"status": "healthy", "version": "1.0.0"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
```

#### 依赖配置 (backend/requirements.txt)

```
fastapi==0.109.0
uvicorn[standard]==0.27.0
pydantic==2.5.3
sqlalchemy==2.0.25
anthropic==0.21.0
python-dotenv==1.0.0
pytest==7.4.4
pytest-asyncio==0.23.3
httpx==0.26.0
```

### Step 4: 配置前端

#### Vite配置 (frontend/vite.config.ts)

```typescript
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:8000',
        changeOrigin: true,
      },
    },
  },
})
```

### Step 5: 配置测试

#### Pytest配置 (backend/pytest.ini)

```ini
[pytest]
testpaths = tests
python_files = test_*.py
python_classes = Test*
python_functions = test_*
addopts = -v --tb=short
asyncio_mode = auto
```

#### Vitest配置 (frontend/vitest.config.ts)

```typescript
import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: ['./src/__tests__/setup.ts'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'html'],
      include: ['src/**/*.{ts,tsx}'],
      exclude: ['node_modules', 'src/__tests__/'],
    },
  },
})
```

### Step 6: 配置Docker

#### Docker Compose (docker-compose.yml)

```yaml
version: '3.8'

services:
  backend:
    build:
      context: ./backend
      dockerfile: Dockerfile
    ports:
      - "8000:8000"
    environment:
      - DATABASE_URL=sqlite:///./data/app.db
      - ANTHROPIC_API_KEY=${ANTHROPIC_API_KEY}
    volumes:
      - ./backend:/app
      - ./data:/app/data

  frontend:
    build:
      context: ./frontend
      dockerfile: Dockerfile
    ports:
      - "5173:80"
    depends_on:
      - backend

  db:
    image: postgres:15-alpine
    environment:
      POSTGRES_USER: app
      POSTGRES_PASSWORD: password
      POSTGRES_DB: app
    volumes:
      - postgres_data:/var/lib/postgresql/data
    ports:
      - "5432:5432"

volumes:
  postgres_data:
```

### Step 7: 生成README

```markdown
# {project_name}

{project_description}

## 快速开始

```bash
# 克隆项目
git clone https://github.com/yourusername/{project_name}.git
cd {project_name}

# 启动开发环境
docker-compose up -d

# 访问
# 前端: http://localhost:5173
# 后端: http://localhost:8000/api
```

## 功能特性

- [ ] AI功能1
- [ ] AI功能2
- [ ] 核心业务功能

## 技术栈

- 后端: FastAPI + Python
- 前端: React + TypeScript
- AI: Claude API
```

## 输出产物

| 产物 | 位置 | 说明 |
|-----|------|-----|
| 项目目录 | `~/Projects/{project_name}/` | 完整项目结构 |
| Git仓库 | `{project_name}/.git/` | 已初始化 |
| Docker配置 | `{project_name}/docker-compose.yml` | 容器化配置 |
| 环境配置 | `{project_name}/.env.example` | 环境变量模板 |

## 后续步骤

1. **配置API密钥**: 编辑 `.env` 文件
2. **开发业务逻辑**: 在 `backend/app/` 和 `frontend/src/` 中开发
3. **添加AI功能**: 参考 `Templates/TechStack.yaml`
4. **运行测试**: `pytest` 和 `npm test`

## 常见问题

### Q: 端口被占用怎么办？
A: 修改 `docker-compose.yml` 中的端口映射

### Q: 如何连接数据库？
A: 使用 `docker-compose exec db psql -U app -d app`

### Q: 怎么查看日志？
A: `docker-compose logs -f`
