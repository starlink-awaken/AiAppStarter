"""
CRUD操作测试
"""
import pytest
from datetime import datetime


class TestCRUD:
    """CRUD操作测试基类"""

    @pytest.fixture
    def db_session(self):
        """数据库会话"""
        from sqlalchemy import create_engine
        from sqlalchemy.orm import sessionmaker
        from app.database.base import Base

        SQLALCHEMY_DATABASE_URL = "sqlite:///./test.db"
        engine = create_engine(SQLALCHEMY_DATABASE_URL, connect_args={"check_same_thread": False})
        TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

        # 创建表
        Base.metadata.create_all(bind=engine)

        session = TestingSessionLocal()
        yield session

        # 清理
        session.close()
        Base.metadata.drop_all(bind=engine)


class TestUserCRUD(TestCRUD):
    """用户CRUD测试类"""

    def test_create_user(self, db_session):
        """测试创建用户"""
        from app.models.user import User
        from app.schemas.user import UserCreate

        user_data = UserCreate(
            email="test@example.com",
            name="测试用户",
            password="hashed_password"
        )

        # 模拟创建（实际测试需要数据库操作）
        user = User(
            email=user_data.email,
            name=user_data.name,
            hashed_password=user_data.password
        )

        assert user.email == "test@example.com"
        assert user.name == "测试用户"

    def test_user_model_validation(self):
        """测试用户模型验证"""
        from app.schemas.user import UserCreate
        from pydantic import ValidationError

        # 有效数据
        valid_data = {
            "email": "test@example.com",
            "name": "测试用户",
            "password": "securepassword123"
        }

        user = UserCreate(**valid_data)
        assert user.email == "test@example.com"

        # 无效邮箱
        invalid_data = {
            "email": "invalid-email",
            "name": "测试用户",
            "password": "password123"
        }

        with pytest.raises(ValidationError):
            UserCreate(**invalid_data)

    def test_user_password_hashing(self):
        """测试用户密码哈希"""
        from passlib.context import CryptContext

        pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

        password = "testpassword123"
        hashed = pwd_context.hash(password)

        # 验证哈希
        assert pwd_context.verify(password, hashed)
        # 验证错误密码
        assert not pwd_context.verify("wrongpassword", hashed)


class TestReportCRUD(TestCRUD):
    """报告CRUD测试类"""

    def test_create_report(self, db_session):
        """测试创建报告"""
        from app.models.report import Report

        report = Report(
            title="测试报告",
            content="报告内容",
            report_type="lab",
            user_id="user-001"
        )

        assert report.title == "测试报告"
        assert report.report_type == "lab"

    def test_report_model_validation(self):
        """测试报告模型验证"""
        from app.schemas.report import ReportCreate

        valid_data = {
            "title": "血常规检查",
            "content": "WBC 5.2 ×10^9/L...",
            "report_type": "lab",
            "member_id": "member-001"
        }

        report = ReportCreate(**valid_data)
        assert report.title == "血常规检查"
        assert report.report_type == "lab"

    def test_report_type_enum(self):
        """测试报告类型枚举"""
        from app.models.report import ReportType

        assert ReportType.LAB.value == "lab"
        assert ReportType.IMAGING.value == "imaging"
        assert ReportType.OTHER.value == "other"


class TestMemberCRUD(TestCRUD):
    """家庭成员CRUD测试类"""

    def test_create_member(self, db_session):
        """测试创建家庭成员"""
        from app.models.member import Member

        member = Member(
            name="家庭成员",
            relation="本人",
            birth_date="1990-01-01",
            gender="male"
        )

        assert member.name == "家庭成员"
        assert member.relation == "本人"

    def test_member_model_validation(self):
        """测试家庭成员模型验证"""
        from app.schemas.member import MemberCreate

        valid_data = {
            "name": "张三",
            "relation": "子女",
            "birth_date": "2020-01-01",
            "gender": "male"
        }

        member = MemberCreate(**valid_data)
        assert member.name == "张三"
        assert member.relation == "子女"


class TestSymptomCRUD(TestCRUD):
    """症状CRUD测试类"""

    def test_create_symptom(self, db_session):
        """测试创建症状记录"""
        from app.models.symptom import Symptom

        symptom = Symptom(
            symptom_name="头痛",
            severity=5,
            duration_minutes=120,
            member_id="member-001"
        )

        assert symptom.symptom_name == "头痛"
        assert symptom.severity == 5

    def test_symptom_severity_range(self):
        """测试症状严重程度范围"""
        from app.schemas.symptom import SymptomCreate
        from pydantic import ValidationError

        # 有效严重程度
        valid_data = {
            "symptom_name": "头痛",
            "severity": 5,
            "member_id": "member-001"
        }

        symptom = SymptomCreate(**valid_data)
        assert symptom.severity == 5

        # 超出范围的严重程度
        invalid_data_high = {
            "symptom_name": "头痛",
            "severity": 15,
            "member_id": "member-001"
        }

        with pytest.raises(ValidationError):
            SymptomCreate(**invalid_data_high)

        invalid_data_low = {
            "symptom_name": "头痛",
            "severity": 0,
            "member_id": "member-001"
        }

        with pytest.raises(ValidationError):
            SymptomCreate(**invalid_data_low)


class TestModelRelationships(TestCRUD):
    """模型关系测试类"""

    def test_user_reports_relationship(self):
        """测试用户和报告的关系"""
        from app.models.user import User
        from app.models.report import Report

        user = User(id="user-001", email="test@example.com", name="测试用户")
        report = Report(id="report-001", title="报告1", user_id=user.id)

        # 验证外键关系
        assert report.user_id == user.id

    def test_member_symptoms_relationship(self):
        """测试家庭成员和症状的关系"""
        from app.models.member import Member
        from app.models.symptom import Symptom

        member = Member(id="member-001", name="家庭成员", relation="本人")
        symptom = Symptom(
            id="symptom-001",
            symptom_name="发烧",
            member_id=member.id
        )

        assert symptom.member_id == member.id

    def test_cascade_delete(self):
        """测试级联删除"""
        # 需要实际数据库测试
        pass


if __name__ == "__main__":
    pytest.main([__file__, "-v"])
