#!/bin/bash
#===============================================================================
# AiAppStarter 环境搭建脚本
# 基于BabyCare项目实践经验
#
# 用法:
#   ./setup-env.sh [--project-name NAME] [--interactive]
#
# 选项:
#   --project-name    指定项目名称
#   --interactive     交互式模式
#   --help            显示帮助信息
#===============================================================================

set -e  # 遇到错误立即退出

# 颜色定义
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# 变量定义
PROJECT_NAME=""
INTERACTIVE_MODE=false
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
SKILL_DIR="$(cd "$(dirname "${SCRIPT_DIR}")" && pwd)"

# 打印函数
print_info() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

print_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# 显示帮助信息
show_help() {
    cat << EOF
AiAppStarter 环境搭建脚本

用法:
    ./setup-env.sh [OPTIONS]

选项:
    --project-name NAME    指定项目名称（必填）
    --interactive          启用交互式模式
    --help                 显示此帮助信息

示例:
    # 指定项目名称
    ./setup-env.sh --project-name my-ai-app

    # 交互式模式
    ./setup-env.sh --interactive

    # 完整命令
    ./setup-env.sh --project-name health-manager --interactive

EOF
}

# 解析命令行参数
parse_args() {
    while [[ $# -gt 0 ]]; do
        case $1 in
            --project-name)
                PROJECT_NAME="$2"
                shift 2
                ;;
            --interactive)
                INTERACTIVE_MODE=true
                shift
                ;;
            --help)
                show_help
                exit 0
                ;;
            *)
                print_error "未知参数: $1"
                show_help
                exit 1
                ;;
        esac
    done
}

# 检查系统依赖
check_dependencies() {
    print_info "检查系统依赖..."

    local missing_deps=()

    # 检查Docker
    if ! command -v docker &> /dev/null; then
        missing_deps+=("docker")
    else
        print_success "Docker: $(docker --version)"
    fi

    # 检查Python
    if ! command -v python3 &> /dev/null; then
        missing_deps+=("python3")
    else
        print_success "Python: $(python3 --version)"
    fi

    # 检查Node.js
    if ! command -v node &> /dev/null; then
        missing_deps+=("node")
    else
        print_success "Node.js: $(node --version)"
    fi

    # 检查Git
    if ! command -v git &> /dev/null; then
        missing_deps+=("git")
    else
        print_success "Git: $(git --version)"
    fi

    if [ ${#missing_deps[@]} -gt 0 ]; then
        print_error "缺少以下依赖: ${missing_deps[*]}"
        print_info "请安装缺少的依赖后重试"
        exit 1
    fi

    print_success "所有依赖已安装"
}

# 检查Docker服务状态
check_docker_service() {
    print_info "检查Docker服务状态..."

    if ! docker info &> /dev/null; then
        print_error "Docker服务未运行，请启动Docker Desktop"
        exit 1
    fi

    print_success "Docker服务运行正常"
}

# 获取项目名称
get_project_name() {
    if [ -z "$PROJECT_NAME" ]; then
        if [ "$INTERACTIVE_MODE" = true ]; then
            read -p "请输入项目名称 (kebab-case): " PROJECT_NAME
        else
            print_error "请指定项目名称，使用 --project-name 参数"
            show_help
            exit 1
        fi
    fi

    # 验证项目名称格式
    if ! [[ "$PROJECT_NAME" =~ ^[a-z][a-z0-9-]*$ ]]; then
        print_error "项目名称格式无效，请使用kebab-case (小写字母、数字、连字符)"
        exit 1
    fi

    print_success "项目名称: $PROJECT_NAME"
}

# 创建项目目录
create_project_dir() {
    print_info "创建项目目录..."

    local projects_dir="$HOME/Projects"
    local project_dir="$projects_dir/$PROJECT_NAME"

    # 创建项目目录
    mkdir -p "$projects_dir"
    mkdir -p "$project_dir"

    print_success "项目目录: $project_dir"
}

# 生成项目结构
generate_project_structure() {
    print_info "生成项目结构..."

    local project_dir="$HOME/Projects/$PROJECT_NAME"

    # 创建目录结构
    mkdir -p "$project_dir/backend/app/{models,routers,schemas,services,utils}"
    mkdir -p "$project_dir/backend/tests"
    mkdir -p "$project_dir/frontend/src/{components,pages,services,hooks,types,utils,__tests__}"
    mkdir -p "$project_dir/frontend/public"
    mkdir -p "$project_dir/scripts"
    mkdir -p "$project_dir/docs"
    mkdir -p "$project_dir/data"

    # 创建后端文件
    touch "$project_dir/backend/__init__.py"
    touch "$project_dir/backend/app/__init__.py"
    touch "$project_dir/backend/app/models/__init__.py"
    touch "$project_dir/backend/app/routers/__init__.py"
    touch "$project_dir/backend/app/schemas/__init__.py"
    touch "$project_dir/backend/app/services/__init__.py"
    touch "$project_dir/backend/app/utils/__init__.py"
    touch "$project_dir/backend/tests/__init__.py"

    # 创建前端文件
    touch "$project_dir/frontend/src/__tests__/setup.ts"

    print_success "项目结构已生成"
}

# 生成配置文件
generate_config_files() {
    print_info "生成配置文件..."

    local project_dir="$HOME/Projects/$PROJECT_NAME"

    # 复制模板文件
    cp "$SKILL_DIR/Templates/DockerCompose.yaml" "$project_dir/docker-compose.yml"
    cp "$SKILL_DIR/Templates/PytestConfig.ini" "$project_dir/backend/pytest.ini"
    cp "$SKILL_DIR/Templates/VitestConfig.ts" "$project_dir/frontend/vitest.config.ts"

    # 生成环境变量模板
    cat > "$project_dir/.env.example" << 'EOF'
# AI应用环境变量模板

# 项目配置
PROJECT_NAME={PROJECT_NAME}
ENVIRONMENT=development

# 后端配置
BACKEND_PORT=8000
DATABASE_URL=sqlite:///./data/app.db

# AI配置
ANTHROPIC_API_KEY=your-api-key-here

# 前端配置
FRONTEND_PORT=5173
API_URL=http://localhost:8000

# 数据库配置
DB_USER=app
DB_PASSWORD=password
DB_NAME=app

# Redis配置
REDIS_PORT=6379

# 安全配置
SECRET_KEY=your-256-bit-secret-key-change-in-production
EOF

    # 替换项目名称
    sed -i '' "s/{PROJECT_NAME}/$PROJECT_NAME/g" "$project_dir/.env.example"

    print_success "配置文件已生成"
}

# 初始化Git仓库
init_git_repo() {
    print_info "初始化Git仓库..."

    local project_dir="$HOME/Projects/$PROJECT_NAME"

    if [ ! -d "$project_dir/.git" ]; then
        cd "$project_dir"
        git init
        git checkout -b main

        # 创建.gitignore
        cat > "$project_dir/.gitignore" << 'EOF'
# Python
__pycache__/
*.py[cod]
*$py.class
*.so
.Python
build/
develop-eggs/
dist/
downloads/
eggs/
.eggs/
lib/
lib64/
parts/
sdist/
var/
wheels/
*.egg-info/
.installed.cfg
*.egg

# Node.js
node_modules/
dist/
build/
npm-debug.log*
yarn-debug.log*
yarn-error.log*

# IDE
.vscode/
.idea/
*.swp
*.swo
*~
.DS_Store

# Environment
.env
.env.local
.env.*.local

# Data
data/
*.db
*.sqlite

# Logs
*.log
logs/

# OS
.DS_Store
Thumbs.db
EOF

        print_success "Git仓库已初始化"
    else
        print_warning "Git仓库已存在，跳过初始化"
    fi
}

# 生成README
generate_readme() {
    print_info "生成README文档..."

    local project_dir="$HOME/Projects/$PROJECT_NAME"

    cat > "$project_dir/README.md" << EOF
# $PROJECT_NAME

AI增强应用项目

## 快速开始

### 1. 安装依赖

\`\`\`bash
# 后端依赖
cd backend
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt

# 前端依赖
cd frontend
pnpm install
\`\`\`

### 2. 配置环境变量

\`\`\`bash
cp .env.example .env
# 编辑 .env 文件
\`\`\`

### 3. 启动服务

\`\`\`bash
# Docker方式（推荐）
docker-compose up -d

# 或本地启动
# 后端
cd backend
uvicorn app.main:app --reload

# 前端
cd frontend
pnpm dev
\`\`\`

### 4. 访问应用

- 前端: http://localhost:5173
- 后端API: http://localhost:8000
- API文档: http://localhost:8000/docs

## 项目结构

\`\`\`
$PROJECT_NAME/
├── backend/          # FastAPI后端
├── frontend/         # React前端
├── scripts/          # 工具脚本
├── docs/             # 文档
├── docker-compose.yml
└── README.md
\`\`\`

## 技术栈

- 后端: FastAPI + Python + PostgreSQL
- 前端: React + TypeScript + Vite
- AI: Claude API + LangChain
- 测试: pytest + vitest

## License

MIT
EOF

    print_success "README文档已生成"
}

# 主函数
main() {
    echo "======================================"
    echo "  AiAppStarter 环境搭建"
    echo "======================================"
    echo ""

    # 解析参数
    parse_args "$@"

    # 检查依赖
    check_dependencies

    # 检查Docker服务
    check_docker_service

    # 获取项目名称
    get_project_name

    # 创建项目目录
    create_project_dir

    # 生成项目结构
    generate_project_structure

    # 生成配置文件
    generate_config_files

    # 初始化Git
    init_git_repo

    # 生成README
    generate_readme

    echo ""
    echo "======================================"
    print_success "环境搭建完成！"
    echo "======================================"
    echo ""
    echo "下一步:"
    echo "  1. cd ~/Projects/$PROJECT_NAME"
    echo "  2. 编辑 .env 文件配置API密钥"
    echo "  3. docker-compose up -d 启动服务"
    echo ""
}

# 执行主函数
main "$@"
