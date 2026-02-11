# DevelopmentGuide Workflow

AI增强应用开发指南，涵盖从编码到代码审查的完整流程。

## 开发环境启动

### 1. 启动Docker服务

```bash
cd {project_root}
docker-compose up -d
```

### 2. 验证服务状态

```bash
# 检查容器运行状态
docker-compose ps

# 期望输出:
# NAME                 STATUS
# backend-app           Up      (端口 8000)
# frontend-app          Up      (端口 5173)
# db                   Up      (端口 5432)
```

### 3. 访问应用

- **前端开发服务器**: http://localhost:5173
- **后端API文档**: http://localhost:8000/docs
- **数据库**: localhost:5432 (PostgreSQL)

## 代码结构

### 后端结构 (FastAPI)

```
backend/app/
├── __init__.py           # 包初始化
├── main.py              # 应用入口
├── config.py            # 配置管理
├── dependencies.py       # 依赖注入
├── models/              # 数据模型
│   ├── __init__.py
│   ├── database.py      # 数据库连接
│   └── entities.py      # 实体定义
├── routers/             # API路由
│   ├── __init__.py
│   ├── health.py        # 健康检查
│   └── api_v1/          # API v1
│       ├── __init__.py
│       ├── items.py
│       └── users.py
├── schemas/             # Pydantic模型
│   ├── __init__.py
│   ├── item.py
│   └── user.py
├── services/           # 业务逻辑
│   ├── __init__.py
│   └── ai_service.py   # AI服务
└── utils/               # 工具函数
    ├── __init__.py
    └── helpers.py
```

### 前端结构 (React)

```
frontend/src/
├── __tests__/          # 测试配置
│   ├── setup.ts
│   └── mocks/
├── components/         # React组件
│   ├── ui/            # 基础UI组件
│   └── features/      # 功能组件
├── pages/             # 页面组件
│   ├── Home.tsx
│   └── Dashboard.tsx
├── services/          # API服务
│   ├── api.ts
│   └── auth.ts
├── hooks/             # 自定义Hooks
│   ├── useAuth.ts
│   └── useFetch.ts
├── types/             # TypeScript类型
│   ├── api.ts
│   └── domain.ts
├── utils/             # 工具函数
│   ├── formatting.ts
│   └── validation.ts
├── App.tsx           # 应用入口
└── main.tsx          # 渲染入口
```

## 开发规范

### 1. Git工作流

```bash
# 创建功能分支
git checkout -b feature/your-feature-name

# 开发过程中
git add .
git commit -m "feat: 添加新功能描述"

# 推送到远程
git push origin feature/your-feature-name
```

### 2. 分支命名规范

| 类型 | 示例 | 说明 |
|-----|------|-----|
| 功能分支 | `feature/ocr-integration` | 新功能 |
| 修复分支 | `fix/login-bug` | Bug修复 |
| 文档分支 | `docs/update-api` | 文档更新 |
| 实验分支 | `experiment/new-ui` | 探索性开发 |

### 3. 提交信息规范

```
type(scope): subject

# types: feat, fix, docs, style, refactor, test, chore
# scope: 影响的模块
# subject: 简短描述

# 示例
feat(ai): 添加Claude API集成
fix(auth): 修复token刷新问题
docs(readme): 更新快速开始指南
```

## AI服务集成

### Claude API集成示例

```python
# backend/app/services/ai_service.py
from anthropic import Anthropic
from typing import Optional
import os

class AIService:
    def __init__(self):
        self.client = Anthropic(api_key=os.getenv("ANTHROPIC_API_KEY"))

    async def analyze_content(
        self,
        content: str,
        system_prompt: Optional[str] = None
    ) -> str:
        """分析输入内容并返回AI生成的结果"""
        messages = [{"role": "user", "content": content}]

        if system_prompt:
            messages.insert(0, {"role": "system", "content": system_prompt})

        response = self.client.messages.create(
            model="claude-sonnet-4-20250514",
            max_tokens=4096,
            messages=messages
        )

        return response.content[0].text

    async def stream_response(
        self,
        prompt: str,
        on_chunk: callable
    ):
        """流式响应处理"""
        with self.client.messages.stream(
            model="claude-haiku-4-20250514",
            max_tokens=1024,
            messages=[{"role": "user", "content": prompt}]
        ) as stream:
            for chunk in stream:
                if chunk.content:
                    on_chunk(chunk.content)
```

### 使用LangChain增强

```python
# backend/app/services/langchain_service.py
from langchain.chains import LLMChain
from langchain.prompts import PromptTemplate
from langchain.llms import Anthropic

class LangChainService:
    def __init__(self):
        self.llm = Anthropic(model="claude-sonnet-4-20250514")

    async def extract_health_data(self, text: str) -> dict:
        """从医疗报告中提取结构化数据"""
        prompt = PromptTemplate(
            template="""从以下医疗报告中提取关键信息:
{text}

返回JSON格式:
{{
    "patient_name": "姓名",
    "test_date": "检查日期",
    "key_indicators": ["关键指标列表"],
    "abnormal_findings": ["异常发现"],
    "recommendations": ["建议"]
}}""",
            input_variables=["text"]
        )

        chain = LLMChain(llm=self.llm, prompt=prompt)
        result = await chain.arun(text=text)
        return result
```

## 代码规范

### Python (后端)

```python
# 使用类型注解
from typing import Optional, List
from pydantic import BaseModel

class ItemCreate(BaseModel):
    """创建物品的数据模型"""
    name: str
    description: Optional[str] = None
    price: float

# 异步优先
async def get_items(skip: int = 0, limit: int = 100) -> List[Item]:
    """获取物品列表"""
    async with async_session() as session:
        result = await session.execute(
            select(Item).offset(skip).limit(limit)
        )
        return result.scalars().all()
```

### TypeScript (前端)

```typescript
// 使用类型定义
interface HealthReport {
  id: string;
  patientName: string;
  testDate: string;
  indicators: Indicator[];
  analysis?: string;
}

interface Indicator {
  name: string;
  value: number;
  unit: string;
  referenceRange: {
    min: number;
    max: number;
  };
  status: 'normal' | 'abnormal' | 'warning';
}

// 函数式组件
export const ReportCard: React.FC<ReportCardProps> = ({
  report,
  onAnalyze
}) => {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{report.patientName}</CardTitle>
      </CardHeader>
      <CardContent>
        {/* 组件内容 */}
      </CardContent>
    </Card>
  );
};
```

## 测试驱动开发

### 后端测试示例

```python
# backend/tests/test_health.py
import pytest
from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)

def test_health_check():
    """测试健康检查端点"""
    response = client.get("/health")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "healthy"

def test_ai_analyze():
    """测试AI分析功能"""
    response = client.post(
        "/api/v1/analyze",
        json={"content": "测试报告内容"}
    )
    assert response.status_code == 200
    assert "analysis" in response.json()
```

### 前端测试示例

```typescript
// frontend/src/__tests__/components/ReportCard.test.tsx
import { render, screen, fireEvent } from '@testing-library/react'
import { ReportCard } from '@/components/ReportCard'

describe('ReportCard', () => {
  it('显示报告标题', () => {
    const mockReport = createMockReport()
    render(<ReportCard report={mockReport} />)
    expect(screen.getByText(mockReport.patientName)).toBeInTheDocument()
  })

  it('点击分析按钮触发回调', () => {
    const onAnalyze = vi.fn()
    render(<ReportCard report={mockReport} onAnalyze={onAnalyze} />)
    fireEvent.click(screen.getByText('分析'))
    expect(onAnalyze).toHaveBeenCalledTimes(1)
  })
})
```

## 代码审查清单

- [ ] 代码符合风格指南
- [ ] 单元测试覆盖关键逻辑
- [ ] 无硬编码配置
- [ ] 错误处理完善
- [ ] 文档已更新
- [ ] Git提交信息规范

## 输出

| 检查项 | 状态 |
|-------|------|
| Docker服务 | ✅ 运行中 |
| 开发服务器 | ✅ 正常 |
| 测试通过 | ✅/❌ |
| 代码规范 | ✅/❌ |

## 下一步

1. 完成开发后，运行测试
2. 提交代码
3. 创建Pull Request
