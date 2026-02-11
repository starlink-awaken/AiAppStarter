# AiAppStarter

AI增强应用项目启动器。基于BabyCare项目经验，提供完整的开发流程、测试框架和部署方案。

## 特性

- 🚀 **快速启动** - 一键生成项目骨架
- 🏗️ **标准架构** - 前后端分离，AI集成最佳实践
- 🧪 **完整测试** - pytest + vitest，66个测试模板
- 📦 **Docker部署** - 开箱即用的容器化方案
- 📚 **文档完善** - 开发、测试、部署全流程指南

## 技术栈

| 层级 | 技术 | 说明 |
|-----|------|-----|
| 后端 | Python + FastAPI | 高性能Python Web框架 |
| 数据库 | SQLite / PostgreSQL | 灵活的数据存储 |
| 前端 | React + TypeScript | 类型安全的前端开发 |
| 构建工具 | Vite | 极速的构建工具 |
| AI | Claude API + LangChain | 企业级AI集成 |
| 测试 | pytest + vitest | 前后端统一测试 |
| 部署 | Docker + Docker Compose | 容器化部署 |

## 安装

```bash
# Skill已随PAI系统自动安装
# 如需更新，确保Skill目录在 ~/.claude/skills/AiAppStarter/
```

## 使用方法

### 1. 创建新项目

```bash
# 方式一：使用PAI CLI
pai skill run AiAppStarter --workflow StartNewProject

# 方式二：手动运行脚本
cd ~/.claude/skills/AiAppStarter/Scripts
./setup-env.sh --project-name my-ai-app
```

### 2. 环境验证

```bash
# 检查开发环境
cd ~/.claude/skills/AiAppStarter/Scripts
./validate-env.sh
```

### 3. 开发流程

参考 [DevelopmentGuide.md](./Workflows/DevelopmentGuide.md)

### 4. 测试配置

参考 [TestingGuide.md](./Workflows/TestingGuide.md)

### 5. 部署上线

参考 [DeploymentGuide.md](./Workflows/DeploymentGuide.md)

## 项目结构

```
aiapp-starter/
├── SKILL.md                    # Skill定义
├── README.md                   # 本文件
├── Workflows/
│   ├── StartNewProject.md      # 项目启动工作流
│   ├── SetupEnvironment.md     # 环境配置
│   ├── DevelopmentGuide.md     # 开发指南
│   ├── TestingGuide.md         # 测试指南
│   └── DeploymentGuide.md      # 部署指南
├── Templates/
│   ├── ProjectStructure.yaml   # 项目结构模板
│   ├── TechStack.yaml          # 技术栈配置
│   ├── DockerCompose.yaml      # Docker模板
│   ├── PytestConfig.ini        # Pytest配置
│   └── VitestConfig.ts         # Vitest配置
└── Scripts/
    ├── setup-env.sh            # 环境搭建
    └── validate-env.sh         # 环境验证
```

## 快速开始示例

### 创建医疗健康AI应用

```bash
# 1. 启动项目创建
pai skill run AiAppStarter --workflow StartNewProject

# 2. 输入项目信息
# - 项目名称: health-manager
# - 技术栈: FastAPI + React + Claude API
# - 领域: 医疗健康

# 3. 进入项目目录
cd health-manager

# 4. 启动开发环境
docker-compose up -d

# 5. 访问 http://localhost:5173
```

### 添加AI功能

```python
# backend/app/services/ai_service.py
from anthropic import Anthropic

class AIService:
    def __init__(self):
        self.client = Anthropic(api_key=os.getenv("ANTHROPIC_API_KEY"))

    async def analyze_health_report(self, content: str) -> dict:
        response = self.client.messages.create(
            model="claude-sonnet-4-20250514",
            max_tokens=4096,
            messages=[{
                "role": "user",
                "content": f"Analyze this health report: {content}"
            }]
        )
        return {"analysis": response.content[0].text}
```

## 配置说明

### 环境变量

```bash
# .env.example
ANTHROPIC_API_KEY=your-api-key
DATABASE_URL=sqlite:///./data/app.db
FRONTEND_PORT=5173
BACKEND_PORT=8000
```

### Docker配置

```yaml
# docker-compose.yml
services:
  backend:
    build: ./backend
    ports:
      - "8000:8000"
    environment:
      - DATABASE_URL=postgresql://user:pass@db:5432/app

  frontend:
    build: ./frontend
    ports:
      - "5173:80"

  db:
    image: postgres:15
    volumes:
      - postgres_data:/var/lib/postgresql/data
```

## 测试

```bash
# 后端测试
cd backend
pytest tests/ -v --cov

# 前端测试
cd frontend
npm test -- --coverage
```

## 文档

- [开发指南](./Workflows/DevelopmentGuide.md)
- [测试指南](./Workflows/TestingGuide.md)
- [部署指南](./Workflows/DeploymentGuide.md)
- [API参考](./docs/API.md)

## 基于BabyCare

本模板基于BabyCare项目实践经验：

### 核心功能参考
- 报告OCR解析 (`scripts/import_reports.py`)
- 质量检查工具 (`scripts/check_quality.py`)
- 数据库管理 (`scripts/db_manager.py`)

### 测试框架参考
- 后端测试: `backend/tests/`
- 前端测试: `frontend/src/__tests__/`
- 测试覆盖: 66个测试，95%通过率

## 贡献

1. Fork本项目
2. 创建特性分支 (`git checkout -b feature/AmazingFeature`)
3. 提交改动 (`git commit -m 'Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 开启Pull Request

## 许可证

MIT License - 详见 [LICENSE](./LICENSE)

## 致谢

- [BabyCare项目](https://github.com/yourusername/babycare) - 经验来源
- [FastAPI](https://fastapi.tiangolo.com/) - 后端框架
- [React](https://react.dev/) - 前端框架
- [Anthropic](https://www.anthropic.com/) - AI能力支持
