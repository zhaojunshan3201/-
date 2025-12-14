# 部署指南

本文档详细说明如何将辽河油田生产管理系统部署到生产环境。

## 目录

- [服务器要求](#服务器要求)
- [数据库配置](#数据库配置)
- [后端部署](#后端部署)
- [前端部署](#前端部署)
- [Nginx配置](#nginx配置)
- [SSL证书](#ssl证书)
- [监控与维护](#监控与维护)

## 服务器要求

### 最低配置
- CPU: 2核
- 内存: 4GB
- 硬盘: 50GB
- 操作系统: Ubuntu 20.04+ / CentOS 7+

### 推荐配置
- CPU: 4核
- 内存: 8GB
- 硬盘: 100GB SSD
- 操作系统: Ubuntu 22.04 LTS

### 软件要求
- Node.js 18+
- MySQL 8.0+
- Nginx 1.18+
- PM2 (进程管理)

## 数据库配置

### 1. 安装MySQL

```bash
# Ubuntu
sudo apt update
sudo apt install mysql-server

# CentOS
sudo yum install mysql-server
```

### 2. 安全配置

```bash
sudo mysql_secure_installation
```

### 3. 创建数据库和用户

```sql
-- 登录MySQL
mysql -u root -p

-- 创建数据库
CREATE DATABASE liaohe_oilfield CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- 创建用户
CREATE USER 'liaohe_user'@'localhost' IDENTIFIED BY 'your_strong_password';

-- 授权
GRANT ALL PRIVILEGES ON liaohe_oilfield.* TO 'liaohe_user'@'localhost';
FLUSH PRIVILEGES;

-- 退出
EXIT;
```

### 4. 导入数据库结构

```bash
mysql -u liaohe_user -p liaohe_oilfield < server/schema.sql
```

## 后端部署

### 1. 安装Node.js

```bash
# 使用nvm安装
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.0/install.sh | bash
source ~/.bashrc
nvm install 18
nvm use 18
```

### 2. 克隆项目

```bash
cd /var/www
git clone https://github.com/your-username/liaohe-oilfield-management-system.git
cd liaohe-oilfield-management-system
```

### 3. 安装依赖

```bash
cd server
npm install --production
```

### 4. 配置环境变量

```bash
# 创建.env文件
nano .env
```

添加以下内容：

```env
# 数据库配置
DB_HOST=localhost
DB_PORT=3306
DB_USER=liaohe_user
DB_PASSWORD=your_strong_password
DB_NAME=liaohe_oilfield

# JWT配置
JWT_SECRET=your_very_long_and_random_secret_key_here

# 服务器配置
PORT=3001
NODE_ENV=production
```

### 5. 构建项目

```bash
npm run build
```

### 6. 安装PM2

```bash
npm install -g pm2
```

### 7. 启动服务

```bash
# 启动应用
pm2 start dist/index.js --name liaohe-backend

# 设置开机自启
pm2 startup
pm2 save
```

### 8. 常用PM2命令

```bash
# 查看状态
pm2 status

# 查看日志
pm2 logs liaohe-backend

# 重启
pm2 restart liaohe-backend

# 停止
pm2 stop liaohe-backend

# 删除
pm2 delete liaohe-backend
```

## 前端部署

### 1. 构建前端

```bash
cd /var/www/liaohe-oilfield-management-system
npm install
npm run build
```

构建产物在 `dist/` 目录。

### 2. 配置Nginx

```bash
sudo nano /etc/nginx/sites-available/liaohe
```

添加以下配置：

```nginx
server {
    listen 80;
    server_name your-domain.com;

    # 前端静态文件
    root /var/www/liaohe-oilfield-management-system/dist;
    index index.html;

    # Gzip压缩
    gzip on;
    gzip_vary on;
    gzip_min_length 1024;
    gzip_types text/plain text/css text/xml text/javascript application/x-javascript application/xml+rss application/json;

    # 前端路由
    location / {
        try_files $uri $uri/ /index.html;
    }

    # API代理
    location /api {
        proxy_pass http://localhost:3001;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }

    # 上传文件
    location /uploads {
        alias /var/www/liaohe-oilfield-management-system/server/uploads;
        expires 30d;
        add_header Cache-Control "public, immutable";
    }

    # 静态资源缓存
    location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg|woff|woff2|ttf|eot)$ {
        expires 1y;
        add_header Cache-Control "public, immutable";
    }
}
```

### 3. 启用站点

```bash
# 创建符号链接
sudo ln -s /etc/nginx/sites-available/liaohe /etc/nginx/sites-enabled/

# 测试配置
sudo nginx -t

# 重启Nginx
sudo systemctl restart nginx
```

## SSL证书

### 使用Let's Encrypt免费证书

```bash
# 安装Certbot
sudo apt install certbot python3-certbot-nginx

# 获取证书
sudo certbot --nginx -d your-domain.com

# 自动续期
sudo certbot renew --dry-run
```

Certbot会自动修改Nginx配置，添加SSL支持。

## 监控与维护

### 1. 日志管理

```bash
# 查看Nginx日志
sudo tail -f /var/log/nginx/access.log
sudo tail -f /var/log/nginx/error.log

# 查看PM2日志
pm2 logs liaohe-backend

# 查看系统日志
sudo journalctl -u nginx -f
```

### 2. 性能监控

```bash
# 安装PM2监控
pm2 install pm2-logrotate

# 查看资源使用
pm2 monit
```

### 3. 数据库备份

创建备份脚本 `/root/backup-db.sh`:

```bash
#!/bin/bash
DATE=$(date +%Y%m%d_%H%M%S)
BACKUP_DIR="/var/backups/mysql"
mkdir -p $BACKUP_DIR

mysqldump -u liaohe_user -p'your_password' liaohe_oilfield > $BACKUP_DIR/liaohe_$DATE.sql

# 保留最近7天的备份
find $BACKUP_DIR -name "liaohe_*.sql" -mtime +7 -delete
```

设置定时任务：

```bash
# 编辑crontab
crontab -e

# 添加每天凌晨2点备份
0 2 * * * /root/backup-db.sh
```

### 4. 更新部署

```bash
# 拉取最新代码
cd /var/www/liaohe-oilfield-management-system
git pull

# 更新后端
cd server
npm install --production
npm run build
pm2 restart liaohe-backend

# 更新前端
cd ..
npm install
npm run build
```

### 5. 防火墙配置

```bash
# 允许HTTP和HTTPS
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp

# 允许SSH
sudo ufw allow 22/tcp

# 启用防火墙
sudo ufw enable
```

## 故障排查

### 后端无法启动

1. 检查端口是否被占用：`sudo lsof -i :3001`
2. 检查环境变量：`cat server/.env`
3. 查看PM2日志：`pm2 logs liaohe-backend`
4. 检查数据库连接：`mysql -u liaohe_user -p`

### 前端无法访问

1. 检查Nginx状态：`sudo systemctl status nginx`
2. 检查Nginx配置：`sudo nginx -t`
3. 查看Nginx日志：`sudo tail -f /var/log/nginx/error.log`
4. 检查文件权限：`ls -la /var/www/liaohe-oilfield-management-system/dist`

### 数据库连接失败

1. 检查MySQL状态：`sudo systemctl status mysql`
2. 检查用户权限：`SHOW GRANTS FOR 'liaohe_user'@'localhost';`
3. 检查防火墙：`sudo ufw status`

## 安全建议

1. **定期更新系统**
   ```bash
   sudo apt update && sudo apt upgrade
   ```

2. **使用强密码**
   - 数据库密码至少16位
   - JWT密钥至少32位随机字符

3. **限制文件上传大小**
   在Nginx配置中添加：
   ```nginx
   client_max_body_size 10M;
   ```

4. **启用HTTPS**
   - 使用Let's Encrypt免费证书
   - 强制HTTPS重定向

5. **定期备份**
   - 数据库每日备份
   - 上传文件定期备份
   - 保留多个备份版本

6. **监控异常**
   - 设置日志告警
   - 监控服务器资源
   - 定期检查安全漏洞

## 联系支持

如遇到部署问题，请：

1. 查看项目Issues
2. 提交新Issue并附上详细日志
3. 联系技术支持团队

---

祝部署顺利！🚀
