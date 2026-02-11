"""
Pytest配置文件 - 测试夹具定义
"""
import sys
from pathlib import Path

# 添加backend目录到Python路径
backend_path = Path(__file__).parent.parent
sys.path.insert(0, str(backend_path))
sys.path.insert(0, str(backend_path / "app"))


# ============ 测试夹具 ============

@pytest.fixture
def client():
    """测试客户端"""
    from fastapi.testclient import TestClient
    from main import app

    return TestClient(app)


@pytest.fixture
def db_session():
    """数据库会话"""
    from sqlalchemy import create_engine
    from sqlalchemy.orm import sessionmaker
    from app.database.base import Base

    SQLALCHEMY_DATABASE_URL = "sqlite:///./test.db"
    engine = create_engine(SQLALCHEMY_DATABASE_URL, connect_args={"check_same_thread": False})
    TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

    session = TestingSessionLocal()
    yield session
    session.close()


@pytest.fixture
def auth_headers():
    """认证头"""
    return {
        "Authorization": "Bearer test_token",
        "Content-Type": "application/json"
    }


@pytest.fixture
def sample_data():
    """测试数据"""
    return {
        "user": {
            "id": "test-user-001",
            "name": "测试用户",
            "email": "test@example.com"
        },
        "report": {
            "id": "test-report-001",
            "title": "测试报告",
            "content": "这是一份测试报告内容"
        },
        "member": {
            "id": "test-member-001",
            "name": "家庭成员",
            "relation": "本人"
        }
    }


@pytest.fixture
def mock_anthropic_response():
    """Mock Anthropic API响应"""
    return {
        "id": "msg_test-001",
        "content": [
            {
                "type": "text",
                "text": "这是一个AI生成的测试回复。"
            }
        ],
        "model": "claude-sonnet-4-20250514"
    }
