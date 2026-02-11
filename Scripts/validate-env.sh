#!/bin/bash
#===============================================================================
# AiAppStarter 环境验证脚本
# 基于BabyCare项目实践经验
#
# 用法:
#   ./validate-env.sh [--detailed]
#
# 选项:
#   --detailed    显示详细输出
#   --help        显示帮助信息
#===============================================================================

set -e

# 颜色定义
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

# 统计变量
CHECKS_PASSED=0
CHECKS_FAILED=0
CHECKS_TOTAL=0

# 打印函数
print_info() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

print_success() {
    echo -e "${GREEN}[PASS]${NC} $1"
    ((CHECKS_PASSED++))
    ((CHECKS_TOTAL++))
}

print_fail() {
    echo -e "${RED}[FAIL]${NC} $1"
    ((CHECKS_FAILED++))
    ((CHECKS_TOTAL++))
}

print_warning() {
    echo -e "${YELLOW}[WARN]${NC} $1"
}

# 显示帮助
show_help() {
    cat << EOF
AiAppStarter 环境验证脚本

用法:
    ./validate-env.sh [OPTIONS]

选项:
    --detailed    显示详细检查输出
    --help        显示此帮助信息

检查项目:
    - Docker
    - Python
    - Node.js
    - Git
    - 数据库连接
    - API密钥配置

示例:
    ./validate-env.sh              # 标准模式
    ./validate-env.sh --detailed   # 详细模式

EOF
}

# 解析参数
DETAILED=false
while [[ $# -gt 0 ]]; do
    case $1 in
        --detailed)
            DETAILED=true
            shift
            ;;
        --help)
            show_help
            exit 0
            ;;
        *)
            echo "未知参数: $1"
            exit 1
            ;;
    esac
done

# Docker检查
check_docker() {
    echo ""
    echo "======================================"
    echo "  Docker 检查"
    echo "======================================"

    # Docker命令
    if command -v docker &> /dev/null; then
        print_success "Docker命令: 可用"
        if [ "$DETAILED" = true ]; then
            echo "  版本: $(docker --version)"
        fi
    else
        print_fail "Docker命令: 未安装"
        return 1
    fi

    # Docker服务
    if docker info &> /dev/null; then
        print_success "Docker服务: 运行中"
        if [ "$DETAILED" = true ]; then
            DOCKER_VERSION=$(docker version --format '{{.Server.Version}}' 2>/dev/null || echo "unknown")
            echo "  Docker版本: $DOCKER_VERSION"
        fi
    else
        print_fail "Docker服务: 未运行 (请启动Docker Desktop)"
        return 1
    fi

    # Docker Compose
    if command -v docker-compose &> /dev/null || docker compose version &> /dev/null; then
        print_success "Docker Compose: 可用"
    else
        print_fail "Docker Compose: 未安装"
    fi
}

# Python检查
check_python() {
    echo ""
    echo "======================================"
    echo "  Python 检查"
    echo "======================================"

    # Python命令
    if command -v python3 &> /dev/null; then
        PYTHON_VERSION=$(python3 --version 2>&1)
        print_success "Python命令: $PYTHON_VERSION"

        # 版本检查
        PYTHON_MAJOR=$(python3 -c "import sys; print(sys.version_info.major)" 2>/dev/null)
        PYTHON_MINOR=$(python3 -c "import sys; print(sys.version_info.minor)" 2>/dev/null)

        if [ "$PYTHON_MAJOR" -ge 3 ] && [ "$PYTHON_MINOR" -ge 11 ]; then
            print_success "Python版本: >= 3.11 (符合要求)"
        else
            print_warning "Python版本: < 3.11 (推荐3.11+)"
        fi
    else
        print_fail "Python命令: 未安装"
    fi

    # pip
    if command -v pip3 &> /dev/null || python3 -m pip --version &> /dev/null; then
        print_success "pip: 可用"
    else
        print_fail "pip: 未安装"
    fi

    # 虚拟环境
    if python3 -m venv --help &> /dev/null; then
        print_success "venv模块: 可用"
    else
        print_fail "venv模块: 不可用"
    fi
}

# Node.js检查
check_node() {
    echo ""
    echo "======================================"
    echo "  Node.js 检查"
    echo "======================================"

    # Node命令
    if command -v node &> /dev/null; then
        NODE_VERSION=$(node --version)
        print_success "Node.js命令: $NODE_VERSION"

        # 版本检查
        NODE_MAJOR=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
        if [ "$NODE_MAJOR" -ge 18 ]; then
            print_success "Node.js版本: >= 18 (符合要求)"
        else
            print_warning "Node.js版本: < 18 (推荐18+)"
        fi
    else
        print_fail "Node.js命令: 未安装"
    fi

    # npm
    if command -v npm &> /dev/null; then
        NPM_VERSION=$(npm --version)
        print_success "npm: $NPM_VERSION"
    else
        print_fail "npm: 未安装"
    fi

    # pnpm (推荐)
    if command -v pnpm &> /dev/null; then
        PNPM_VERSION=$(pnpm --version)
        print_success "pnpm: $PNPM_VERSION"
    else
        print_warning "pnpm: 未安装 (推荐安装)"
    fi
}

# Git检查
check_git() {
    echo ""
    echo "======================================"
    echo "  Git 检查"
    echo "======================================"

    if command -v git &> /dev/null; then
        GIT_VERSION=$(git --version)
        print_success "Git命令: $GIT_VERSION"

        # 用户配置
        if git config --global user.name &> /dev/null; then
            USER_NAME=$(git config --global user.name)
            print_success "Git用户: $USER_NAME"
        else
            print_warning "Git用户: 未配置 (运行: git config --global user.name 'Your Name')"
        fi
    else
        print_fail "Git命令: 未安装"
    fi
}

# API密钥检查
check_api_keys() {
    echo ""
    echo "======================================"
    echo "  API密钥检查"
    echo "======================================"

    if [ -n "$ANTHROPIC_API_KEY" ]; then
        print_success "ANTHROPIC_API_KEY: 已配置"
    else
        print_warning "ANTHROPIC_API_KEY: 未配置 (需要在.env文件中设置)"
    fi
}

# 端口检查
check_ports() {
    echo ""
    echo "======================================"
    echo "  端口检查"
    echo "======================================"

    local ports=("8000" "5173" "5432")

    for port in "${ports[@]}"; do
        if lsof -i :$port &> /dev/null || netstat -tlnp 2>/dev/null | grep -q ":$port "; then
            print_warning "端口 $port: 已被占用"
        else
            print_success "端口 $port: 可用"
        fi
    done
}

# Docker容器检查
check_docker_containers() {
    echo ""
    echo "======================================"
    echo "  Docker容器检查"
    echo "======================================"

    if ! docker info &> /dev/null; then
        print_fail "无法检查Docker容器 (Docker服务未运行)"
        return 1
    fi

    local running_containers=$(docker ps --format '{{.Names}}' 2>/dev/null | wc -l)
    print_success "运行中的容器: $running_containers"

    if [ "$running_containers" -gt 0 ]; then
        if [ "$DETAILED" = true ]; then
            echo "  容器列表:"
            docker ps --format "    - {{.Names}} ({{.Status}})" 2>/dev/null
        fi
    fi
}

# 磁盘空间检查
check_disk_space() {
    echo ""
    echo "======================================"
    echo "  磁盘空间检查"
    echo "======================================"

    local available_kb=$(df -k ~ | tail -1 | awk '{print $4}')
    local available_mb=$((available_kb / 1024))
    local available_gb=$((available_mb / 1024))

    if [ "$available_gb" -ge 5 ]; then
        print_success "可用空间: ${available_gb}GB (充足)"
    elif [ "$available_mb" -ge 1024 ]; then
        print_warning "可用空间: ${available_mb}MB (建议至少5GB)"
    else
        print_fail "可用空间不足: ${available_mb}MB"
    fi
}

# 生成报告
generate_report() {
    echo ""
    echo "======================================"
    echo "  检查报告"
    echo "======================================"
    echo ""
    echo "  通过: $CHECKS_PASSED"
    echo "  失败: $CHECKS_FAILED"
    echo "  总计: $CHECKS_TOTAL"
    echo ""

    if [ "$CHECKS_FAILED" -eq 0 ]; then
        echo -e "${GREEN}✅ 环境检查全部通过！${NC}"
        return 0
    else
        echo -e "${RED}❌ 有 $CHECKS_FAILED 项检查未通过，请解决后重试。${NC}"
        return 1
    fi
}

# 主函数
main() {
    echo "======================================"
    echo "  AiAppStarter 环境验证"
    echo "======================================"

    check_docker
    check_python
    check_node
    check_git
    check_api_keys
    check_ports
    check_docker_containers
    check_disk_space

    generate_report
}

# 执行
main
