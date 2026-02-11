# DeploymentGuide Workflow

部署指南，涵盖从开发环境到生产环境的完整部署流程。

## 部署模式

| 模式 | 说明 | 适用场景 |
|-----|------|---------|
| 开发环境 | 本地Docker运行 | 开发测试 |
| 预发布环境 | 完整生产配置 | UAT测试 |
| 生产环境 | 高可用配置 | 正式上线 |

## Docker部署

### 前置条件

- Docker 24+
- Docker Compose 2.20+
- 至少 4GB 可用内存

### 快速部署

```bash
# 1. 克隆项目
git clone https://github.com/yourusername/project.git
cd project

# 2. 配置环境变量
cp .env.example .env
# 编辑 .env 文件

# 3. 启动服务
docker-compose up -d

# 4. 查看日志
docker-compose logs -f

# 5. 验证部署
curl http://localhost:8000/health
curl http://localhost:5173
```

### Docker Compose配置详解

```yaml
# docker-compose.yml
version: '3.8'

services:
  # 后端服务
  backend:
    build:
      context: ./backend
      dockerfile: Dockerfile
    container_name: ${PROJECT_NAME}-backend
    restart: unless-stopped
    ports:
      - "${BACKEND_PORT:-8000}:8000"
    environment:
      - DATABASE_URL=${DATABASE_URL}
      - ANTHROPIC_API_KEY=${ANTHROPIC_API_KEY}
      - ENVIRONMENT=${ENVIRONMENT:-production}
    volumes:
      - ./backend:/app
      - ./data:/app/data
    networks:
      - app-network
    healthcheck:
      test: ["CMD", "curl", "-f", "http://localhost:8000/health"]
      interval: 30s
      timeout: 10s
      retries: 3

  # 前端服务
  frontend:
    build:
      context: ./frontend
      dockerfile: Dockerfile
      args:
        VITE_API_URL: ${API_URL:-http://localhost:8000}
    container_name: ${PROJECT_NAME}-frontend
    restart: unless-stopped
    ports:
      - "${FRONTEND_PORT:-5173}:80"
    depends_on:
      backend:
        condition: service_healthy
    networks:
      - app-network

  # PostgreSQL数据库
  db:
    image: postgres:15-alpine
    container_name: ${PROJECT_NAME}-db
    restart: unless-stopped
    environment:
      POSTGRES_USER: ${DB_USER:-app}
      POSTGRES_PASSWORD: ${DB_PASSWORD:-password}
      POSTGRES_DB: ${DB_NAME:-app}
    volumes:
      - postgres_data:/var/lib/postgresql/data
      - ./init-scripts:/docker-entrypoint-initdb.d
    networks:
      - app-network
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U ${DB_USER:-app}"]
      interval: 10s
      timeout: 5s
      retries: 5

  # Redis缓存（可选）
  redis:
    image: redis:7-alpine
    container_name: ${PROJECT_NAME}-redis
    restart: unless-stopped
    ports:
      - "${REDIS_PORT:-6379}:6379"
    volumes:
      - redis_data:/data
    networks:
      - app-network

volumes:
  postgres_data:
  redis_data:

networks:
  app-network:
    driver: bridge
```

### 后端Dockerfile

```dockerfile
# backend/Dockerfile
FROM python:3.11-slim

# 设置工作目录
WORKDIR /app

# 设置环境变量
ENV PYTHONDONTWRITEBYTECODE=1
ENV PYTHONUNBUFFERED=1
ENV PIP_NO_CACHE_DIR=1

# 安装系统依赖
RUN apt-get update && apt-get install -y --no-install-recommends \
    curl \
    && rm -rf /var/lib/apt/lists/*

# 复制依赖文件
COPY requirements.txt .

# 安装Python依赖
RUN pip install --no-cache-dir -r requirements.txt

# 复制应用代码
COPY . .

# 创建数据目录
RUN mkdir -p /app/data

# 暴露端口
EXPOSE 8000

# 启动命令
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]
```

### 前端Dockerfile

```dockerfile
# frontend/Dockerfile
# 构建阶段
FROM node:20-alpine as build

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .
ARG VITE_API_URL
ENV VITE_API_URL=$VITE_API_URL

RUN npm run build

# 生产阶段
FROM nginx:alpine

COPY --from=build /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
```

### Nginx配置

```nginx
# frontend/nginx.conf
server {
    listen 80;
    server_name localhost;
    root /usr/share/nginx/html;
    index index.html;

    # Gzip压缩
    gzip on;
    gzip_types text/plain text/css application/json application/javascript text/xml application/xml;
    gzip_min_length 1000;

    # 静态资源缓存
    location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg|woff|woff2)$ {
        expires 1y;
        add_header Cache-Control "public, immutable";
    }

    # API代理
    location /api/ {
        proxy_pass http://backend:8000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }

    # SPA路由支持
    location / {
        try_files $uri $uri/ /index.html;
    }
}
```

## 生产环境部署

### 1. 服务器准备

```bash
# SSH连接到服务器
ssh user@your-server-ip

# 更新系统
sudo apt update && sudo apt upgrade -y

# 安装Docker
curl -fsSL https://get.docker.com | sh
sudo usermod -aG docker $USER

# 安装Docker Compose
sudo mkdir -p /usr/local/bin
sudo curl -L https://github.com/docker/compose/releases/download/v2.20.0/docker-compose-linux-x86_64 -o /usr/local/bin/docker-compose
sudo chmod +x /usr/local/bin/docker-compose
```

### 2. 配置SSL/TLS

```bash
# 安装Certbot
sudo apt install certbot python3-certbot-nginx

# 获取SSL证书
sudo certbot --nginx -d your-domain.com -d www.your-domain.com

# 自动续期测试
sudo certbot renew --dry-run
```

### 3. 环境变量配置

```bash
# .env.production
ENVIRONMENT=production
PROJECT_NAME=my-ai-app

# 后端配置
BACKEND_PORT=8000
DATABASE_URL=postgresql://user:password@db:5432/app
ANTHROPIC_API_KEY=your-api-key-here

# 前端配置
FRONTEND_PORT=80
API_URL=https://your-domain.com

# 安全配置
SECRET_KEY=your-256-bit-secret-key
ALLOWED_ORIGINS=https://your-domain.com
```

### 4. 启动生产服务

```bash
# 创建部署目录
mkdir -p ~/deployments/my-ai-app
cd ~/deployments/my-ai-app

# 克隆代码
git clone https://github.com/yourusername/project.git .

# 配置环境
cp .env.example .env
vim .env

# 构建并启动
docker-compose -f docker-compose.prod.yml up -d --build

# 设置开机自启
sudo systemctl enable docker
```

### 5. 监控配置

```bash
# 查看服务状态
docker-compose ps

# 查看资源使用
docker stats

# 查看应用日志
docker-compose logs -f backend
docker-compose logs -f frontend

# 健康检查
curl https://your-domain.com/health
```

## Docker Compose生产配置

```yaml
# docker-compose.prod.yml
version: '3.8'

services:
  backend:
    build:
      context: ./backend
      dockerfile: Dockerfile
    container_name: ${PROJECT_NAME}-backend
    restart: always
    ports:
      - "127.0.0.1:8000:8000"  # 仅本地监听
    environment:
      - DATABASE_URL=${DATABASE_URL}
      - ANTHROPIC_API_KEY=${ANTHROPIC_API_KEY}
      - ENVIRONMENT=production
    volumes:
      - ./data:/app/data
    networks:
      - app-network
    healthcheck:
      test: ["CMD", "curl", "-f", "http://localhost:8000/health"]
      interval: 30s
      timeout: 10s
      retries: 3
    logging:
      driver: "json-file"
      options:
        max-size: "10m"
        max-file: "3"

  frontend:
    build:
      context: ./frontend
      dockerfile: Dockerfile
    container_name: ${PROJECT_NAME}-frontend
    restart: always
    ports:
      - "127.0.0.1:80:80"
    depends_on:
      backend:
        condition: service_healthy
    networks:
      - app-network

  db:
    image: postgres:15
    container_name: ${PROJECT_NAME}-db
    restart: always
    environment:
      POSTGRES_USER: ${DB_USER}
      POSTGRES_PASSWORD: ${DB_PASSWORD}
      POSTGRES_DB: ${DB_NAME}
    volumes:
      - postgres_data:/var/lib/postgresql/data
    networks:
      - app-network
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U ${DB_USER}"]
      interval: 10s
      timeout: 5s
      retries: 5

volumes:
  postgres_data:
    driver: local

networks:
  app-network:
    driver: bridge
```

## 故障排查

### 常见问题

#### 1. 后端无法启动

```bash
# 检查日志
docker-compose logs backend

# 常见原因：
# - 数据库连接失败
# - API密钥未配置
# - 端口冲突
```

#### 2. 前端静态资源加载失败

```bash
# 检查Nginx配置
docker-compose exec frontend nginx -t

# 检查前端构建
docker-compose exec frontend ls -la /usr/share/nginx/html
```

#### 3. 数据库连接问题

```bash
# 测试数据库连接
docker-compose exec db psql -U ${DB_USER} -d ${DB_NAME}

# 检查数据库健康状态
docker-compose inspect db
```

### 回滚策略

```bash
# 查看历史版本
docker-compose ps

# 回滚到上一个版本
docker-compose rollback

# 指定版本回滚
docker-compose pull
docker-compose up -d
```

## 性能优化

### 1. 数据库优化

```yaml
# docker-compose.yml (添加)
db:
  image: postgres:15
  environment:
    POSTGRES_USER: ${DB_USER}
    POSTGRES_PASSWORD: ${DB_PASSWORD}
    POSTGRES_DB: ${DB_NAME}
    # 性能配置
    POSTGRES_SHARED_BUFFERS: 256MB
    POSTGRES_MAX_CONNECTIONS: 100
  volumes:
    - postgres_data:/var/lib/postgresql/data
    # 初始化脚本
    - ./init-scripts/postgres.conf:/etc/postgresql/postgresql.conf
  command: postgres -c config_file=/etc/postgresql/postgresql.conf
```

### 2. 前端优化

```typescript
// vite.config.ts
export default defineConfig({
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ['react', 'react-dom'],
          ui: ['@radix-ui/react-dialog', '@radix-ui/react-dropdown-menu'],
        },
      },
    },
    chunkSizeWarningLimit: 1000,
  },
})
```

### 3. 后端优化

```python
# backend/app/main.py
from fastapi.middleware.gzip import GZipMiddleware

app.add_middleware(GZipMiddleware, minimum_size=1000)

# 配置UVicorn worker数
if __name__ == "__main__":
    import multiprocessing
    workers = multiprocessing.cpu_count() * 2 + 1
    uvicorn.run(app, host="0.0.0.0", port=8000, workers=workers)
```

## 监控告警

### 1. 健康检查端点

```python
# backend/app/routers/health.py
from fastapi import APIRouter
from pydantic import BaseModel

router = APIRouter()

class HealthStatus(BaseModel):
    status: str
    version: str
    database: str
    timestamp: str

@router.get("/health", response_model=HealthStatus)
async def health_check():
    """健康检查端点"""
    db_status = "healthy"
    try:
        # 检查数据库连接
        await get_db().execute("SELECT 1")
    except Exception:
        db_status = "unhealthy"

    return {
        "status": "healthy" if db_status == "healthy" else "degraded",
        "version": "1.0.0",
        "database": db_status,
        "timestamp": datetime.utcnow().isoformat(),
    }
```

### 2. 日志配置

```python
# backend/app/logging.py
import logging
import sys
from pythonjsonlogger import jsonlogger

def setup_logging():
    log_handler = logging.StreamHandler(sys.stdout)
    formatter = jsonlogger.JsonFormatter(
        '%(asctime)s %(levelname)s %(name)s %(message)s'
    )
    log_handler.setFormatter(formatter)

    logging.basicConfig(
        level=logging.INFO,
        handlers=[log_handler]
    )
```

## 部署检查清单

- [ ] 代码已推送到仓库
- [ ] 所有测试通过
- [ ] 环境变量已配置
- [ ] SSL证书已获取
- [ ] 数据库已初始化
- [ ] 防火墙已配置
- [ ] 监控告警已设置
- [ ] 备份策略已启用
- [ ] 回滚方案已测试
