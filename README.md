# 辽河油田生产管理系统

<div align="center">

![Version](https://img.shields.io/badge/version-1.0.0-blue.svg)
![License](https://img.shields.io/badge/license-MIT-green.svg)
![React](https://img.shields.io/badge/React-19.2.1-61dafb.svg)
![TypeScript](https://img.shields.io/badge/TypeScript-5.8.2-3178c6.svg)
![Node.js](https://img.shields.io/badge/Node.js-18+-339933.svg)

一个功能完善的油田生产数据管理与可视化系统

[功能特性](#功能特性) • [技术栈](#技术栈) • [快速开始](#快速开始) • [项目结构](#项目结构) • [部署](#部署)

</div>

---

## 📋 项目简介

辽河油田生产管理系统是一个专为油田生产管理设计的全栈Web应用，提供生产数据管理、实时监控、数据可视化、智能分析等功能。系统采用前后端分离架构，支持多用户权限管理，为油田生产管理提供数字化解决方案。

## ✨ 功能特性

### 🏠 前台功能

#### 1. 首页
- 📰 新闻头条轮播展示
- 👥 班组介绍与成员展示
- 📊 生产数据概览
- 👤 值班人员信息

#### 2. 生产指标看板
- 📈 动态曲线图表（基于Excel数据）
- 🔄 时间序列视图 / 同比分析视图
- 🤖 AI智能分析（集成Gemini API）
- ⚠️ 阈值报警系统
- 📊 6大指标分析：
  - 盘库、井口油与掺油量分析
  - 净外输、井口液与开井数综合分析
  - 生产稳定性趋势分析
  - 总占产井次与产油量概览
  - 占产井次构成分析
  - 占产油量构成分析

#### 3. 日常跟踪
- 🔧 措施井跟踪
- 💧 注汽井跟踪
- 📊 占产井管理（含月度报表下载）
- 📈 产量现状跟踪（4张图）
- 🎯 ABCD分类管理（4张图）
- 🗺️ 区块措施跟踪（6张图）
- 📅 月度措施跟踪（12张图）
- 🎯 措施预测跟踪（4张图）
- ⚠️ 问题井跟踪（含功图对比）
- 🔄 注窜井管理
- 📊 对比分析

#### 4. 重点情况
- 📋 重点工作事项管理
- 🔍 分类筛选与搜索
- 📅 时间线展示

#### 5. 论坛交流
- 💬 发帖与回复
- 📌 置顶与归档
- 👁️ 浏览量统计
- 🏷️ 分类管理

### 🔧 后台管理

#### 内容管理
- 📰 新闻头条管理
- 🏢 班组介绍管理（Logo、轮播图、简介）
- 👥 班组成员管理

#### 图表管理
- 📊 跟踪图表管理（6类图表，共34张）
- 📅 月度报表管理
- 📄 报表管理

#### 数据管理
- 📊 生产指标数据（Excel上传）
- 🔧 措施井数据（Excel上传）
- 💧 注汽井数据（Excel上传）
- 📊 对比分析数据（Excel上传）

#### 生产管理
- ⭐ 重点情况管理
- ⚠️ 问题井管理（含功图上传）
- 🔄 注窜井管理

#### 系统管理
- 👤 值班管理（轮换规则、手动覆盖）
- 💬 论坛管理（置顶、归档、删除）
- 👥 用户管理（角色权限）

## 🛠️ 技术栈

### 前端
- **框架**: React 19.2.1 + TypeScript 5.8.2
- **构建工具**: Vite 6.2.0
- **路由**: React Router DOM 7.10.1
- **图表**: Recharts 3.5.1
- **图标**: Lucide React 0.556.0
- **样式**: Tailwind CSS
- **Excel处理**: XLSX 0.18.5

### 后端
- **运行时**: Node.js 18+
- **框架**: Express 4.19.2
- **语言**: TypeScript 5.8.2
- **数据库**: MySQL 8.0+
- **认证**: JWT (jsonwebtoken 9.0.2)
- **密码加密**: bcryptjs 2.4.3
- **文件上传**: Multer 1.4.5
- **测试**: Jest 29.7.0 + Supertest 6.3.4
- **属性测试**: Fast-check 3.15.0

### AI集成
- **Gemini API**: 智能数据分析

## 🚀 快速开始

### 环境要求

- Node.js >= 18.0.0
- MySQL >= 8.0
- npm 或 yarn

### 安装步骤

#### 1. 克隆项目

```bash
git clone https://github.com/your-username/liaohe-oilfield-management-system.git
cd liaohe-oilfield-management-system
```

#### 2. 安装前端依赖

```bash
npm install
```

#### 3. 安装后端依赖

```bash
cd server
npm install
```

#### 4. 配置环境变量

**前端配置** (根目录 `.env.local`):
```env
VITE_GEMINI_API_KEY=your_gemini_api_key_here
```

**后端配置** (server/.env):
```env
# 数据库配置
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=liaohe_oilfield

# JWT配置
JWT_SECRET=your_jwt_secret_key_here

# 服务器配置
PORT=3001
```

#### 5. 初始化数据库

```bash
# 在MySQL中创建数据库
mysql -u root -p
CREATE DATABASE liaohe_oilfield CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

# 导入数据库结构
cd server
mysql -u root -p liaohe_oilfield < schema.sql
```

#### 6. 启动开发服务器

**启动后端**:
```bash
cd server
npm run dev
# 后端运行在 http://localhost:3001
```

**启动前端** (新终端):
```bash
npm run dev
# 前端运行在 http://localhost:5173
```

#### 7. 访问系统

- 前台: http://localhost:5173
- 默认管理员账号: `admin` / `admin123`

## 📁 项目结构

```
liaohe-oilfield-management-system/
├── src/                          # 前端源代码
│   ├── components/              # React组件
│   │   ├── comparison/         # 对比分析组件
│   │   ├── curve/              # 曲线图表组件
│   │   └── tracking/           # 跟踪管理组件
│   ├── context/                # React Context
│   ├── pages/                  # 页面组件
│   │   ├── Home.tsx           # 首页
│   │   ├── ProductionIndicators.tsx  # 生产指标看板
│   │   ├── DailyTracking.tsx  # 日常跟踪
│   │   ├── KeySituations.tsx  # 重点情况
│   │   ├── Forum.tsx          # 论坛
│   │   └── AdminPanel.tsx     # 后台管理
│   ├── services/              # 服务层
│   ├── utils/                 # 工具函数
│   ├── types.ts               # TypeScript类型定义
│   ├── api.ts                 # API接口
│   └── App.tsx                # 应用入口
├── server/                     # 后端源代码
│   ├── src/
│   │   ├── routes/           # API路由
│   │   ├── middleware/       # 中间件
│   │   ├── utils/            # 工具函数
│   │   └── index.ts          # 服务器入口
│   ├── uploads/              # 文件上传目录
│   ├── schema.sql            # 数据库结构
│   └── package.json
├── public/                    # 静态资源
├── index.html                # HTML模板
├── vite.config.ts            # Vite配置
├── tailwind.config.js        # Tailwind配置
├── tsconfig.json             # TypeScript配置
└── package.json              # 项目配置
```

## 🔑 核心功能说明

### 数据上传与管理

系统支持通过Excel文件批量导入数据：

1. **生产指标数据**: 旬度指标统计表，包含盘库、井口油、掺油等指标
2. **措施井数据**: 措施井跟踪数据，包含井号、产量、措施类型等
3. **注汽井数据**: 注汽井跟踪数据，包含注汽量、状态等
4. **对比分析数据**: 用于对比分析的生产数据

### 图表可视化

- **动态曲线图**: 基于Recharts实现，支持多种图表类型
- **图片展示**: 支持上传静态图表图片
- **自定义标题**: 所有图表标题可在后台自定义

### 权限管理

- **普通用户**: 查看前台所有内容，参与论坛讨论
- **管理员**: 访问后台管理，管理所有数据和内容

### AI智能分析

集成Google Gemini API，提供：
- 数据趋势分析
- 异常检测
- 预测建议
- 智能报告生成

## 📦 构建与部署

### 构建生产版本

**前端构建**:
```bash
npm run build
# 构建产物在 dist/ 目录
```

**后端构建**:
```bash
cd server
npm run build
# 构建产物在 server/dist/ 目录
```

### 部署建议

#### 前端部署
- 推荐使用 Nginx 或 Apache 托管静态文件
- 配置反向代理到后端API
- 启用GZIP压缩
- 配置HTTPS

#### 后端部署
- 使用 PM2 管理Node.js进程
- 配置环境变量
- 设置日志记录
- 配置数据库连接池

#### 示例Nginx配置

```nginx
server {
    listen 80;
    server_name your-domain.com;

    # 前端静态文件
    location / {
        root /path/to/dist;
        try_files $uri $uri/ /index.html;
    }

    # API代理
    location /api {
        proxy_pass http://localhost:3001;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }

    # 上传文件
    location /uploads {
        alias /path/to/server/uploads;
    }
}
```

## 🧪 测试

```bash
# 运行后端测试
cd server
npm test

# 运行测试并监听变化
npm run test:watch
```

## 📝 开发指南

### 添加新功能

1. 在 `src/pages/` 创建新页面组件
2. 在 `App.tsx` 添加路由
3. 在 `server/src/routes/` 添加API路由
4. 更新数据库结构（如需要）
5. 在 `api.ts` 添加API调用方法

### 代码规范

- 使用TypeScript严格模式
- 遵循ESLint规则
- 组件使用函数式组件 + Hooks
- API使用RESTful风格
- 提交前运行测试

## 🤝 贡献

欢迎提交Issue和Pull Request！

1. Fork本仓库
2. 创建特性分支 (`git checkout -b feature/AmazingFeature`)
3. 提交更改 (`git commit -m 'Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 开启Pull Request

## 📄 许可证

本项目采用 MIT 许可证 - 查看 [LICENSE](LICENSE) 文件了解详情

## 👥 作者

- 开发团队 - 辽河油田生产管理系统

## 🙏 致谢

- React团队提供优秀的前端框架
- Recharts提供强大的图表库
- Google Gemini提供AI分析能力
- 所有开源项目贡献者

## 📞 联系方式

如有问题或建议，请通过以下方式联系：

- 提交Issue: [GitHub Issues](https://github.com/your-username/liaohe-oilfield-management-system/issues)
- Email: your-email@example.com

---

<div align="center">

**⭐ 如果这个项目对你有帮助，请给它一个星标！**

Made with ❤️ by 辽河油田开发团队

</div>
