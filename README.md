# 辽河油田生产管理系统

<div align="center">

![Version](https://img.shields.io/badge/version-1.2.3-blue.svg)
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

#### 2. 班组介绍（含宝石花考勤系统）
- 📋 班组简介与集体风采展示
- 👥 班组成员名录
- 📅 **宝石花考勤系统**（前后台分离设计）：
  - 🖥️ **前台展示模式**（所有用户可见）：
    - 运行仪表盘：实时统计出勤率、请假人数、上井次数等
    - 班组人员：查看成员信息（只读）
    - 班前会签到：查看签到记录（只读）
    - 请假查询：查看请假记录、个人调休银行余额查询
    - 值班安排：查看值班日历（只读）
    - 上井考核：查看上井记录（只读）
    - 汇总分析：月度考勤报表、Excel导出
  - ⚙️ **后台管理模式**（仅管理员可见"管理入口"）：
    - 班组人员管理：新增、编辑、删除成员
    - 签到管理：录入班前会签到
    - 请假管理：录入请假记录、同步法定假日
    - 值班管理：自动排班、手动调整、添加法定假日/调休补班
    - 上井考核管理：录入上井记录（图片存储至服务器）
  - 🎨 前台红色主题，后台深灰主题
  - 💾 **数据存储**：所有数据存储至 SQLite 数据库，单文件可备份

#### 3. 新闻头条
- 📝 富文本编辑器支持（图片、视频嵌入）
- 👁️ 浏览次数统计
- 💬 评论系统（支持表情）
- ❤️ 点赞功能
- 👤 报道人显示

#### 4. 生产指标看板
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

#### 5. 日常跟踪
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

#### 6. 稠油视界（技术仿真演示平台）
集成多个稠油开发技术的交互式仿真演示系统：

- 🔥 **蒸汽吞吐仿真** - 多轮次衰减分析模式，动态展示注汽、焖井、回采全过程
- 🔥 **火驱开发仿真** - 火烧油层多区带流体分布模拟，温度剖面可视化
- ⚡ **氮气辅助蒸汽吞吐** - 氮气辅助热采技术原理演示
- 💧 **注水开发模拟** - 稠油注水粘性指进演化分析
- 📈 **亏空块注水开发** - 稠油藏亏空块注水原理演示
- 📊 **氮气辅助吞吐仿真** - 注氮气辅助蒸汽吞吐全周期仿真
- 🛡️ **压裂防沙技术** - 压裂、支撑、生产全阶段仿真
- 📦 **压裂注汽开采** - 压裂注汽开采模拟器
- 📈 **微生物降粘助排** - MEOR生物采油技术演示
- 🌊 **洗井工艺演示** - 正洗/反洗工艺原理可视化
- ⚙️ **碰泵原理演示** - 抽油泵碰泵清垂工艺演示，含示功图分析

#### 7. 重点情况
- 📋 重点工作事项管理
- 🔍 分类筛选与搜索
- 📅 时间线展示

#### 8. 论坛交流
- 💬 发帖与回复（支持图片上传）
- 📌 置顶与归档
- 👁️ 浏览量统计
- 🏷️ 分类管理
- 🖼️ 评论图片全宽显示

### 🔧 后台管理

#### 界面设计
- 🎨 多彩渐变配色主题
- 📱 分组导航设计
- ✨ 现代化UI风格

#### 内容管理
- 📰 新闻头条管理（富文本编辑器、报道人、封面图）
- 🏢 班组介绍管理（Logo、轮播图、简介）
- 👥 班组成员管理
- 💬 评论管理（批量删除）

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
- **数据库**: SQLite（零配置，单文件存储）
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
- npm 或 yarn
- 无需安装 MySQL — 数据库自动使用 SQLite

### 安装步骤

#### 1. 安装前端依赖

```bash
npm install
```

#### 2. 安装后端依赖

```bash
cd server
npm install
```

#### 3. 配置环境变量

**前端配置** (根目录 `.env.local`):
```env
VITE_GEMINI_API_KEY=your_gemini_api_key_here
VITE_API_BASE=http://localhost:3001/api
VITE_SERVER_BASE=http://localhost:3001
```

**后端配置** (server/.env):
```env
# 数据库文件（默认自动创建，无需手动初始化）
DB_FILE=production.db

# JWT配置
JWT_SECRET=liaohe-oilfield-secret-key
JWT_EXPIRES_IN=7d

# 管理员账户
ADMIN_USERNAME=admin
ADMIN_PASSWORD=admin123

# 服务器配置
PORT=3001
```

#### 4. 启动开发服务器

**启动后端**:
```bash
cd server
npm run dev
# 后端运行在 http://localhost:3001
# 数据库自动创建于 server/production.db，首次启动自动建表
```

**启动前端** (新终端):
```bash
npm run dev
# 前端运行在 http://localhost:3000
```

#### 5. 访问系统

- 前台: http://localhost:3000
- 默认管理员账号: `admin` / `admin123`
- 数据库文件: `server/production.db`（SQLite 单文件，可直接备份）

### 服务器部署配置

如需在服务器上部署并通过外网IP访问，需要修改以下配置：

**前端配置** (根目录 `.env.local`):
```env
VITE_API_BASE=http://你的服务器IP:3001/api
VITE_SERVER_BASE=http://你的服务器IP:3001
```

**后端配置** (server/.env):
```env
# 服务器配置 - 监听所有网络接口
HOST=0.0.0.0
PORT=3001
```

**Vite配置** (vite.config.ts) - 已默认配置:
```typescript
server: {
  port: 3000,
  host: '0.0.0.0',  // 允许外网访问
}
```

配置完成后，可通过 `http://服务器IP:3000` 访问系统。

## 📁 项目结构

```
liaohe-oilfield-management-system/
├── src/                          # 前端源代码
│   ├── components/              # React组件
│   │   ├── attendance/         # 宝石花考勤系统组件
│   │   │   ├── AttendanceSystem.tsx  # 考勤系统主组件
│   │   │   ├── types.ts        # 类型定义
│   │   │   ├── constants.ts    # 常量配置
│   │   │   ├── utils/          # 工具函数
│   │   │   ├── services/       # 服务层（Gemini API）
│   │   │   └── views/          # 7个功能视图组件
│   │   ├── comparison/         # 对比分析组件
│   │   ├── curve/              # 曲线图表组件
│   │   ├── tracking/           # 跟踪管理组件
│   │   ├── ttu/                # 蒸汽吞吐仿真组件
│   │   ├── huoqu/              # 火驱仿真组件
│   │   ├── nitrogen/           # 氮气辅助蒸汽吞吐组件
│   │   ├── waterflood/         # 注水开发模拟组件
│   │   ├── pengbeng/           # 碰泵原理演示组件
│   │   ├── kuikong/            # 亏空块注水组件
│   │   ├── n2huff/             # 氮气辅助吞吐组件
│   │   ├── fracsha/            # 压裂防沙组件
│   │   ├── fracsteam/          # 压裂注汽组件
│   │   ├── meor/               # 微生物降粘组件
│   │   └── wellwash/           # 洗井工艺组件
│   ├── context/                # React Context
│   ├── pages/                  # 页面组件
│   │   ├── Home.tsx           # 首页
│   │   ├── TeamIntro.tsx      # 班组介绍（含考勤系统）
│   │   ├── ProductionIndicators.tsx  # 生产指标看板
│   │   ├── DailyTracking.tsx  # 日常跟踪
│   │   ├── HeavyOilVision.tsx # 稠油视界（仿真演示平台）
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

### 📋 发布清单

发布前请确认以下事项：

#### ✅ 构建产物
| 类型 | 目录 | 说明 |
|------|------|------|
| 前端 | `dist/` | 静态文件，部署到Web服务器 |
| 后端 | `server/dist/` | Node.js编译产物 |

#### ✅ 数据库（无需手动操作）

数据库使用 SQLite，首次启动时自动创建 `server/production.db` 文件，所有表自动建表。
备份数据库只需复制该文件即可。

```bash
# 备份数据库
cp server/production.db server/production.db.backup

# 恢复数据库
cp server/production.db.backup server/production.db
```

#### ✅ 环境配置
- [ ] 前端 `.env.local` - 配置 `VITE_API_BASE` 和 `VITE_SERVER_BASE`
- [ ] 后端 `server/.env` - 配置数据库连接和JWT密钥
- [ ] 确保 `uploads/` 目录存在且有写入权限
- [ ] 确保 `uploads/wellduty/` 目录存在（用于上井考核图片）

#### ✅ 启动服务
```bash
# 后端启动（生产模式）
cd server
node dist/index.js
# 或使用 PM2
pm2 start dist/index.js --name liaohe-api

# 前端部署到 Nginx/Apache
# 将 dist/ 目录内容复制到 Web 服务器根目录
```

#### ✅ 验证清单
- [ ] 访问前台首页正常
- [ ] 管理员登录成功（admin/admin123）
- [ ] 新闻发布和浏览正常
- [ ] 图片/视频上传正常
- [ ] 评论和点赞功能正常
- [ ] **考勤系统功能验证**：
  - [ ] 班组人员管理正常（添加/编辑/删除）
  - [ ] 班前会签到正常
  - [ ] 请假记录正常（法定节日/周末自动提醒）
  - [ ] 值班安排正常（支持1-2人/天）
  - [ ] 上井考核图片上传正常
  - [ ] 汇总分析报表导出正常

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
4. 在 `server/src/db.ts` 的 `initDb()` 中添加新表定义（如需要）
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

## 📋 更新日志

### v1.2.3 (2026-05-18)
- 🔄 **数据库迁移** - MySQL → SQLite
  - 移除 MySQL 依赖，不再需要安装和配置 MySQL 服务
  - 改用 SQLite 单文件数据库（`server/production.db`）
  - 首次启动自动建表和初始化，无需手动执行 SQL 脚本
  - 自动迁移检测，增量添加新字段
  - 所有 31 张表完整迁移，业务逻辑无变化
- 🚀 **启动简化** - 零配置启动，`npm install && npm run dev` 即可

### v1.2.2 (2026-01-02)
- 🐛 **Bug修复** - 考勤系统稳定性提升
  - 修复值班管理多人指派失败问题（数据库唯一约束从`date`改为`date+member_id`组合）
  - 修复班前会签到数据刷新后丢失问题（数据库ENUM字段中文编码问题，改用VARCHAR存储）
  - 修复清空值班后自动指派新人员的问题（优化useEffect依赖，只在日期切换时重置选择）
  - 修复请假类型、值班类型保存失败问题（统一将ENUM字段改为VARCHAR）
- 🔧 **数据库优化**
  - `attendance_records.status` 改为 VARCHAR(20)
  - `attendance_leaves.type` 改为 VARCHAR(20)
  - `attendance_duties.type` 改为 VARCHAR(20)
  - `attendance_duties` 唯一约束改为 `(date, member_id)` 支持一天多人值班

### v1.2.1 (2026-01-02)
- 🐛 **关键Bug修复** - 考勤数据持久化问题
  - 修复值班安排和班前会签到刷新后数据丢失的问题
  - 修复异步操作竞态条件（先删除后保存的顺序问题）
  - 所有数据操作改为"先保存后更新"模式，API失败时不更新本地状态
  - 后端签到记录日期比较使用 `DATE()` 函数确保格式一致
  - 添加操作失败时的用户提示（alert）

### v1.2.0 (2026-01-02)
- ⚡ **性能优化** - 大幅提升数据加载速度
  - 数据库连接池优化（连接数20，启用保活机制）
  - 考勤系统合并API（8次请求合并为1次）
  - 前端请求超时机制（15秒自动中断）
- 🔧 **数据加载优化** - 不再自动加载模拟数据
  - 服务器连接成功时使用真实数据
  - 空数据时显示友好提示，引导管理员添加数据
- 🐛 **Bug修复**
  - 修复请假累计显示字符串拼接问题（NaN显示）
  - 修复调休银行余额计算错误
  - 修复值班记录刷新后数据丢失问题
  - 修复年假统计不正确的问题
- ✨ **功能增强**
  - 值班日历显示请假信息（年假蓝色、其他假期橙色）
  - 请假时自动检测法定节日/周末并提醒
  - 请假时检测值班冲突并阻止提交
  - 值班管理支持清空值班（取消选人后可删除值班记录）
  - 合规评价得分动态计算（基于请假和上井情况）

### v1.1.0 (2026-01-01)
- ✨ **宝石花考勤系统** - 全新考勤管理模块
  - 前后台分离设计（展示模式/管理模式）
  - 7大功能模块：仪表盘、人员、签到、请假、值班、上井考核、汇总分析
  - 所有数据存储至MySQL数据库，支持云端同步
  - 上井考核图片存储至服务器 `uploads/wellduty/`
  - 自动排班与法定假日同步
  - 调休银行余额自动计算
  - 月度报表Excel导出

### v1.0.0
- 🎉 初始版本发布
- 首页、新闻、生产指标、日常跟踪、稠油视界等核心功能

---

<div align="center">

**⭐ 如果这个项目对你有帮助，请给它一个星标！**

Made with ❤️ by 辽河油田开发团队

</div>
