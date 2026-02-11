# TestingGuide Workflow

测试框架配置与实践指南。基于BabyCare项目实践经验（66个测试，95%通过率）。

## 测试框架概览

| 层级 | 框架 | 用途 | 覆盖率目标 |
|-----|------|-----|-----------|
| 后端 | pytest | API测试、单元测试 | ≥90% |
| 前端 | vitest | 组件测试、Hook测试 | ≥85% |
| E2E | Playwright | 端到端测试 | 核心流程 |

## 后端测试配置

### Pytest安装与配置

```bash
# 安装pytest及插件
pip install pytest pytest-asyncio pytest-cov pytest-mock httpx
```

### pytest.ini配置

```ini
# backend/pytest.ini
[pytest]
testpaths = tests
python_files = test_*.py
python_classes = Test*
python_functions = test_*
addopts =
    -v
    --tb=short
    --cov=app
    --cov-report=term-missing
    --cov-report=html
asyncio_mode = auto
filterwarnings =
    ignore::DeprecationWarning
```

### conftest.py fixtures

```python
# backend/tests/conftest.py
import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from app.main import app
from app.database import Base, get_db

# 测试数据库
SQLALCHEMY_TEST_DATABASE_URL = "sqlite:///./tests/test.db"

engine = create_engine(
    SQLALCHEMY_TEST_DATABASE_URL,
    connect_args={"check_same_thread": False}
)
TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

@pytest.fixture(scope="function")
def db_session():
    """数据库会话fixture"""
    Base.metadata.create_all(bind=engine)
    session = TestingSessionLocal()
    try:
        yield session
    finally:
        session.close()
        Base.metadata.drop_all(bind=engine)

@pytest.fixture(scope="function")
def client(db_session):
    """测试客户端fixture"""
    def override_get_db():
        try:
            yield db_session
        finally:
            pass

    app.dependency_overrides[get_db] = override_get_db
    with TestClient(app) as test_client:
        yield test_client
    app.dependency_overrides.clear()

@pytest.fixture
def auth_headers(client):
    """认证头fixture"""
    # 注册测试用户
    client.post("/api/v1/auth/register", json={
        "email": "test@example.com",
        "password": "testpassword"
    })
    # 获取token
    response = client.post("/api/v1/auth/login", json={
        "email": "test@example.com",
        "password": "testpassword"
    })
    token = response.json()["access_token"]
    return {"Authorization": f"Bearer {token}"}
```

## 测试用例示例

### API测试

```python
# backend/tests/test_api/test_health.py
import pytest
from fastapi.testclient import TestClient

class TestHealthEndpoint:
    """健康检查端点测试"""

    def test_health_check_returns_ok(self, client):
        """测试健康检查返回正常状态"""
        response = client.get("/health")
        assert response.status_code == 200
        data = response.json()
        assert data["status"] == "healthy"
        assert "version" in data

    def test_readiness_check(self, client):
        """测试就绪检查"""
        response = client.get("/ready")
        assert response.status_code == 200
```

### AI服务测试

```python
# backend/tests/test_services/test_ai_service.py
import pytest
from unittest.mock import Mock, patch
from app.services.ai_service import AIService

class TestAIService:
    """AI服务测试"""

    @pytest.fixture
    def ai_service(self):
        """AI服务fixture"""
        with patch('anthropic.Anthropic'):
            service = AIService()
            service.client = Mock()
            return service

    def test_analyze_content_returns_string(self, ai_service):
        """测试内容分析返回字符串"""
        mock_response = Mock()
        mock_response.content = [Mock(text="分析结果")]
        ai_service.client.messages.create.return_value = mock_response

        result = ai_service.analyze_content("测试内容")

        assert isinstance(result, str)
        assert len(result) > 0

    @pytest.mark.asyncio
    async def test_stream_response(self, ai_service):
        """测试流式响应"""
        chunks = []
        mock_stream = Mock()
        mock_stream.__enter__ = Mock(return_value=mock_stream)
        mock_stream.__exit__ = Mock(return_value=False)
        mock_stream.content = "测试"
        ai_service.client.messages.stream.return_value = mock_stream

        await ai_service.stream_response("测试提示", lambda x: chunks.append(x))

        assert len(chunks) > 0
```

### 数据库测试

```python
# backend/tests/test_models/test_crud.py
import pytest
from app.models.item import Item
from app.schemas.item import ItemCreate

class TestItemCRUD:
    """项目CRUD测试"""

    def test_create_item(self, db_session):
        """测试创建项目"""
        item_data = ItemCreate(name="测试项目", description="测试描述")
        item = Item(**item_data.model_dump())
        db_session.add(item)
        db_session.commit()

        assert item.id is not None
        assert item.name == "测试项目"

    def test_read_items(self, db_session, item):
        """测试读取项目列表"""
        from app.crud.item import item_crud

        items = item_crud.get_multi(db_session, skip=0, limit=10)

        assert len(items) >= 1

    def test_update_item(self, db_session, item):
        """测试更新项目"""
        from app.crud.item import item_crud

        updated = item_crud.update(db_session, db_obj=item, obj_in={"name": "新名称"})

        assert updated.name == "新名称"

    def test_delete_item(self, db_session, item):
        """测试删除项目"""
        from app.crud.item import item_crud

        deleted = item_crud.remove(db_session, id=item.id)

        assert deleted is not None
```

## 前端测试配置

### Vitest安装

```bash
# 使用pnpm安装
pnpm add -D vitest @vitest/ui jsdom @testing-library/react @testing-library/user-event

# 或使用npm
npm install -D vitest @vitest/ui jsdom @testing-library/react @testing-library/user-event
```

### vitest.config.ts

```typescript
// frontend/vitest.config.ts
import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import path from 'path'

export default defineConfig({
  plugins: [react()],
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: ['./src/__tests__/setup.ts'],
    include: ['src/**/*.{test,spec}.{ts,tsx}'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'html', 'lcov'],
      include: ['src/**/*.{ts,tsx}'],
      exclude: [
        'node_modules/',
        'src/__tests__/',
        'src/types/',
        '*.d.ts',
      ],
      thresholds: {
        lines: 80,
        functions: 80,
        branches: 80,
        statements: 80,
      },
    },
    reporters: ['default', 'html'],
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
})
```

### 测试设置

```typescript
// frontend/src/__tests__/setup.ts
import '@testing-library/jest-dom'
import { vi } from 'vitest'

// 模拟window.matchMedia
Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: vi.fn().mockImplementation(query => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: vi.fn(),
    removeListener: vi.fn(),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(),
  })),
})

// 模拟 IntersectionObserver
global.IntersectionObserver = vi.fn().mockImplementation(() => ({
  observe: vi.fn(),
  disconnect: vi.fn(),
  unobserve: vi.fn(),
}))
```

## 组件测试示例

```typescript
// frontend/src/__tests__/components/Button.test.tsx
import { render, screen, fireEvent } from '@testing-library/react'
import { Button } from '@/components/ui/Button'
import { describe, it, expect, vi } from 'vitest'

describe('Button', () => {
  it('渲染按钮文本', () => {
    render(<Button>点击我</Button>)
    expect(screen.getByRole('button', { name: /点击我/i })).toBeInTheDocument()
  })

  it('点击时触发回调', () => {
    const onClick = vi.fn()
    render(<Button onClick={onClick}>按钮</Button>)
    fireEvent.click(screen.getByRole('button'))
    expect(onClick).toHaveBeenCalledTimes(1)
  })

  it('禁用状态不可点击', () => {
    const onClick = vi.fn()
    render(<Button disabled onClick={onClick}>禁用</Button>)
    fireEvent.click(screen.getByRole('button'))
    expect(onClick).not.toHaveBeenCalled()
  })
})
```

## Hook测试

```typescript
// frontend/src/__tests__/hooks/useCounter.test.ts
import { renderHook, act } from '@testing-library/react'
import { useCounter } from '@/hooks/useCounter'
import { describe, it, expect } from 'vitest'

describe('useCounter', () => {
  it('初始值为0', () => {
    const { result } = renderHook(() => useCounter())
    expect(result.current.count).toBe(0)
  })

  it('increment增加计数', () => {
    const { result } = renderHook(() => useCounter())
    act(() => result.current.increment())
    expect(result.current.count).toBe(1)
  })

  it('decrement减少计数', () => {
    const { result } = renderHook(() => useCounter())
    act(() => result.current.decrement())
    expect(result.current.count).toBe(-1)
  })

  it('支持自定义初始值', () => {
    const { result } = renderHook(() => useCounter(10))
    expect(result.current.count).toBe(10)
  })
})
```

## API测试

```typescript
// frontend/src/__tests__/services/api.test.ts
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { api } from '@/services/api'

describe('API Service', () => {
  beforeEach(() => {
    vi.resetAllMocks()
  })

  it('fetchHealth返回健康状态', async () => {
    global.fetch = vi.fn().mockResolvedValueOnce({
      ok: true,
      json: () => Promise.resolve({ status: 'healthy' }),
    })

    const result = await api.fetchHealth()

    expect(result.status).toBe('healthy')
  })

  it('handleApiError处理错误', () => {
    const error = new Error('Network error')
    expect(() => api.handleApiError(error)).toThrow('Network error')
  })
})
```

## 测试运行命令

### 后端测试

```bash
# 运行所有测试
pytest

# 运行指定测试文件
pytest tests/test_api/test_health.py

# 运行指定测试类
pytest tests/test_api/test_health.py::TestHealthEndpoint

# 生成覆盖率报告
pytest --cov=app --cov-report=html

# 监视模式
ptw  # pytest-watch
```

### 前端测试

```bash
# 运行所有测试
pnpm test

# 运行指定文件
pnpm test Button.test.tsx

# 生成覆盖率
pnpm test --coverage

# UI模式
pnpm test --ui

# 监视模式
pnpm test --watch
```

## 测试最佳实践

### 1. 测试金字塔

```
        /\
       /E2E\        少量端到端测试
      /------\
     /Integration\  适量集成测试
    /------------\
   /   Unit Tests  \  大量单元测试
  /----------------\
```

### 2. 测试原则

- **快速**: 单元测试应在毫秒级完成
- **隔离**: 每个测试独立运行，不依赖其他测试
- **可维护**: 测试代码与生产代码同等重要
- **有意义**: 测试核心业务逻辑和高风险代码

### 3. 避免的陷阱

```typescript
// ❌ 避免：过度mock
it('测试内部实现', () => {
  const mockA = vi.fn()
  const mockB = vi.fn()
  // 不要测试private方法或内部状态
})

// ✅ 正确：测试行为而非实现
it('输入有效数据返回成功', async () => {
  const result = await submitForm(validData)
  expect(result.success).toBe(true)
})
```

## 测试报告

BabyCare项目测试报告示例：

```
测试统计:
- 总测试数: 66
- 通过: 63 (95.5%)
- 失败: 2 (3.0%)
- 跳过: 1 (1.5%)

覆盖率:
- 语句: 92%
- 分支: 88%
- 函数: 95%
- 行: 91%
```

## CI/CD集成

```yaml
# .github/workflows/test.yml
name: Tests

on: [push, pull_request]

jobs:
  test:
    runs-on: ubuntu-latest

    services:
      postgres:
        image: postgres:15
        env:
          POSTGRES_USER: test
          POSTGRES_PASSWORD: test
          POSTGRES_DB: test
        ports:
          - 5432:5432
        options: >-
          --health-cmd pg_isready
          --health-interval 10s
          --health-timeout 5s
          --health-retries 5

    steps:
      - uses: actions/checkout@v4

      - name: Setup Python
        uses: actions/setup-python@v5
        with:
          python-version: '3.11'

      - name: Install dependencies
        run: |
          cd backend
          pip install -r requirements.txt
          pip install pytest pytest-cov

      - name: Run backend tests
        run: pytest

      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: '20'
          cache: 'pnpm'

      - name: Install frontend deps
        run: |
          cd frontend
          pnpm install

      - name: Run frontend tests
        run: pnpm test
```
