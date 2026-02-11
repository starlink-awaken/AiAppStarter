# SetupEnvironment Workflow

配置开发环境，确保所有依赖和工具链正确安装。

## 前置条件

- [x] Docker Desktop 已安装并运行
- [x] Python 3.11+ 已安装
- [x] Node.js 18+ 已安装
- [x] Git 已安装

## 检查清单

### 1. Docker环境

```bash
# 检查Docker安装
docker --version
# 期望: Docker version 24+ 或更高

docker-compose --version
# 期望: Docker Compose version 2.20+ 或更高

# 检查Docker运行状态
docker info
# 期望: Server: Docker Engine 运行正常
```

### 2. Python环境

```bash
# 检查Python版本
python3 --version
# 期望: Python 3.11.x 或更高

# 检查pip
pip3 --version
# 期望: pip 23.x 或更高

# 检查虚拟环境工具
python3 -m venv --help
# 期望: 显示帮助信息
```

### 3. Node.js环境

```bash
# 检查Node版本
node --version
# 期望: Node.js 18.x 或 20.x LTS

# 检查npm版本
npm --version
# 期望: npm 9.x 或更高

# 检查pnpm（可选，推荐）
pnpm --version
# 期望: pnpm 8.x 或更高
```

### 4. Git环境

```bash
# 检查Git
git --version
# 期望: Git 2.40+ 或更高

# 配置用户信息
git config --global user.name "Your Name"
git config --global user.email "your.email@example.com"
```

## 环境搭建脚本

### 自动安装 (Linux/macOS)

```bash
cd ~/.claude/skills/AiAppStarter/Scripts
chmod +x setup-env.sh
./setup-env.sh
```

### 手动安装

#### Step 1: 安装Homebrew (macOS)

```bash
/bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"
```

#### Step 2: 安装开发工具

```bash
# macOS
brew install python@3.11 node@20 docker docker-compose git

# Ubuntu/Debian
sudo apt update
sudo apt install python3.11 python3-pip nodejs npm docker.io docker-compose

# Fedora
sudo dnf install python311 python3-pip nodejs npm docker docker-compose
```

#### Step 3: 配置Python虚拟环境

```bash
# 创建项目虚拟环境
python3 -m venv ~/.venv/aiapp
source ~/.venv/aiapp/bin/activate

# 升级pip
pip install --upgrade pip setuptools wheel
```

#### Step 4: 配置Node.js环境

```bash
# 使用nvm管理Node版本（推荐）
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.7/install.sh | bash

# 安装并使用Node 20
nvm install 20
nvm use 20

# 验证安装
node --version  # 期望: v20.x.x
npm --version   # 期望: 9.x.x 或更高
```

#### Step 5: 安装pnpm (推荐)

```bash
npm install -g pnpm
pnpm --version
```

## 验证脚本

### 环境检查脚本 (validate-env.sh)

```bash
#!/bin/bash

echo "======================================"
echo "AiAppStarter 环境验证"
echo "======================================"

check_docker() {
    echo ""
    echo "[1/4] 检查 Docker..."
    if command -v docker &> /dev/null; then
        DOCKER_VERSION=$(docker --version 2>&1)
        echo "✅ Docker: $DOCKER_VERSION"
        if docker info &> /dev/null; then
            echo "✅ Docker Engine: 运行中"
        else
            echo "❌ Docker Engine: 未运行"
            return 1
        fi
    else
        echo "❌ Docker: 未安装"
        return 1
    fi
}

check_python() {
    echo ""
    echo "[2/4] 检查 Python..."
    if command -v python3 &> /dev/null; then
        PYTHON_VERSION=$(python3 --version 2>&1)
        echo "✅ Python: $PYTHON_VERSION"
    else
        echo "❌ Python: 未安装"
        return 1
    fi
}

check_node() {
    echo ""
    echo "[3/4] 检查 Node.js..."
    if command -v node &> /dev/null; then
        NODE_VERSION=$(node --version)
        echo "✅ Node.js: $NODE_VERSION"
    else
        echo "❌ Node.js: 未安装"
        return 1
    fi
}

check_git() {
    echo ""
    echo "[4/4] 检查 Git..."
    if command -v git &> /dev/null; then
        GIT_VERSION=$(git --version 2>&1)
        echo "✅ Git: $GIT_VERSION"
    else
        echo "❌ Git: 未安装"
        return 1
    fi
}

# 运行所有检查
check_docker
check_python
check_node
check_git

echo ""
echo "======================================"
echo "环境检查完成"
echo "======================================"
```

## Docker配置

### Docker Desktop设置

#### macOS

1. 打开 Docker Desktop
2. 进入 Settings > Resources
3. 分配至少 4GB RAM
4. 启用 Kubernetes (可选)

#### Linux

```bash
# 启动Docker服务
sudo systemctl start docker
sudo systemctl enable docker

# 当前用户加入docker组
sudo usermod -aG docker $USER
```

## 依赖安装

### 后端依赖

```bash
cd backend

# 创建虚拟环境
python3 -m venv venv
source venv/bin/activate

# 安装依赖
pip install -r requirements.txt
```

### 前端依赖

```bash
cd frontend

# 使用pnpm安装（推荐）
pnpm install

# 或使用npm
npm install
```

## 常见问题

### Q1: Docker权限错误

```bash
# 解决：当前用户加入docker组
sudo usermod -aG docker $USER
# 重新登录或执行
newgrp docker
```

### Q2: Python版本过低

```bash
# macOS使用Homebrew升级
brew install python@3.11
brew link python@3.11 --force

# 或使用pyenv
pip install pyenv
pyenv install 3.11.0
pyenv local 3.11.0
```

### Q3: Node版本不兼容

```bash
# 使用nvm切换版本
nvm install 20
nvm use 20
nvm alias default 20
```

### Q4: 端口被占用

```bash
# 查看端口占用
lsof -i :8000
lsof -i :5173

# 或使用netstat
netstat -tlnp | grep -E '(8000|5173)'
```

## 输出

| 检查项 | 状态 | 说明 |
|-------|------|-----|
| Docker | ✅/❌ | 容器运行时 |
| Python | ✅/❌ | 后端运行时 |
| Node.js | ✅/❌ | 前端构建工具 |
| Git | ✅/❌ | 版本控制 |

## 下一步

环境验证通过后，运行 `StartNewProject` workflow 创建项目。
