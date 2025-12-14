# 发布到GitHub指南

本文档说明如何将项目发布到GitHub仓库。

## 准备工作

### 1. 检查项目状态

确保所有文件都已保存，没有编译错误：

```bash
# 检查前端
npm run build

# 检查后端
cd server
npm run build
npm test
```

### 2. 清理不必要的文件

确保以下文件/目录不会被提交：

- `node_modules/`
- `dist/`
- `.env` 和 `.env.local`
- `server/uploads/*` (除了.gitkeep)
- 临时文件和日志

## 初始化Git仓库

### 1. 初始化本地仓库

```bash
# 在项目根目录
git init
```

### 2. 添加所有文件

```bash
git add .
```

### 3. 创建首次提交

```bash
git commit -m "feat: 初始化辽河油田生产管理系统

- 完整的前后端代码
- 生产指标看板功能
- 日常跟踪管理
- 后台管理系统
- 用户权限管理
- AI智能分析集成
- 完整的文档"
```

## 创建GitHub仓库

### 1. 在GitHub上创建新仓库

1. 访问 https://github.com/new
2. 填写仓库信息：
   - **Repository name**: `liaohe-oilfield-management-system`
   - **Description**: `辽河油田生产数据管理与可视化系统 - 功能完善的油田生产管理平台`
   - **Visibility**: 选择 Public 或 Private
   - **不要**勾选 "Initialize this repository with a README"（我们已经有了）

3. 点击 "Create repository"

### 2. 连接远程仓库

```bash
# 添加远程仓库（替换为你的GitHub用户名）
git remote add origin https://github.com/your-username/liaohe-oilfield-management-system.git

# 或使用SSH（推荐）
git remote add origin git@github.com:your-username/liaohe-oilfield-management-system.git
```

### 3. 推送代码

```bash
# 推送到main分支
git branch -M main
git push -u origin main
```

## 配置仓库

### 1. 添加Topics（标签）

在GitHub仓库页面，点击 "Add topics"，添加：

- `oilfield-management`
- `production-monitoring`
- `data-visualization`
- `react`
- `typescript`
- `nodejs`
- `mysql`
- `express`
- `ai-analysis`

### 2. 设置仓库描述

在仓库页面右上角点击 ⚙️ Settings，编辑：

- **Description**: `辽河油田生产数据管理与可视化系统 - 功能完善的油田生产管理平台`
- **Website**: 如果有部署的网站，填写URL
- **Topics**: 已在上一步添加

### 3. 配置GitHub Pages（可选）

如果要使用GitHub Pages托管文档：

1. 进入 Settings → Pages
2. Source 选择 `main` 分支
3. 选择 `/docs` 文件夹（如果有）或根目录

### 4. 设置分支保护（推荐）

1. 进入 Settings → Branches
2. 添加规则保护 `main` 分支：
   - ✅ Require pull request reviews before merging
   - ✅ Require status checks to pass before merging
   - ✅ Include administrators

## 创建Release

### 1. 创建标签

```bash
# 创建v1.0.0标签
git tag -a v1.0.0 -m "Release version 1.0.0

主要功能：
- 生产指标看板与AI分析
- 日常跟踪管理（11个模块）
- 后台管理系统（5大分组）
- 用户权限管理
- Excel数据导入
- 图表可视化
- 论坛交流系统"

# 推送标签
git push origin v1.0.0
```

### 2. 在GitHub创建Release

1. 进入仓库的 "Releases" 页面
2. 点击 "Create a new release"
3. 选择标签 `v1.0.0`
4. 填写Release信息：

**Release title**: `v1.0.0 - 首次发布`

**Description**:
```markdown
## 🎉 首次发布

辽河油田生产管理系统 v1.0.0 正式发布！

### ✨ 主要功能

#### 前台功能
- 📊 生产指标看板（动态曲线 + AI分析）
- 📈 日常跟踪管理（11个功能模块）
- ⚠️ 重点情况管理
- 💬 论坛交流系统
- 👥 班组介绍与成员展示

#### 后台管理
- 📝 内容管理（新闻、介绍、成员）
- 📊 图表管理（34张图表）
- 📁 数据管理（Excel批量导入）
- 🔧 生产管理（重点情况、问题井、注窜井）
- ⚙️ 系统管理（值班、论坛、用户）

### 🛠️ 技术栈
- React 19.2.1 + TypeScript 5.8.2
- Node.js + Express + MySQL
- Recharts图表库
- Google Gemini AI

### 📦 安装使用

详见 [README.md](README.md) 和 [DEPLOYMENT.md](DEPLOYMENT.md)

### 🐛 已知问题

暂无

### 📝 更新日志

- 初始版本发布
- 完整的前后端功能
- 完善的文档

---

**完整更新日志**: https://github.com/your-username/liaohe-oilfield-management-system/commits/v1.0.0
```

5. 点击 "Publish release"

## 后续维护

### 日常提交

```bash
# 添加更改
git add .

# 提交（使用规范的提交信息）
git commit -m "feat: 添加新功能"
# 或
git commit -m "fix: 修复某个bug"

# 推送
git push origin main
```

### 提交信息规范

使用约定式提交（Conventional Commits）：

- `feat:` 新功能
- `fix:` Bug修复
- `docs:` 文档更新
- `style:` 代码格式（不影响功能）
- `refactor:` 代码重构
- `perf:` 性能优化
- `test:` 测试相关
- `chore:` 构建/工具相关

### 创建新版本

```bash
# 更新版本号
npm version patch  # 1.0.0 -> 1.0.1
npm version minor  # 1.0.0 -> 1.1.0
npm version major  # 1.0.0 -> 2.0.0

# 推送标签
git push origin --tags

# 在GitHub创建新Release
```

## 推广项目

### 1. 完善README

确保README包含：
- ✅ 项目徽章（版本、许可证等）
- ✅ 清晰的项目描述
- ✅ 功能特性列表
- ✅ 截图或演示视频
- ✅ 快速开始指南
- ✅ 详细的文档链接

### 2. 添加截图

在README中添加系统截图：

```markdown
## 📸 系统截图

### 生产指标看板
![生产指标看板](docs/images/dashboard.png)

### 日常跟踪
![日常跟踪](docs/images/tracking.png)

### 后台管理
![后台管理](docs/images/admin.png)
```

### 3. 创建演示视频

- 录制系统操作演示
- 上传到YouTube或Bilibili
- 在README中添加链接

### 4. 分享到社区

- 在相关技术社区分享
- 写技术博客介绍项目
- 参与开源活动

## 常见问题

### Q: 如何更新远程仓库？

```bash
git pull origin main
# 解决冲突（如果有）
git push origin main
```

### Q: 如何撤销提交？

```bash
# 撤销最后一次提交（保留更改）
git reset --soft HEAD~1

# 撤销最后一次提交（丢弃更改）
git reset --hard HEAD~1
```

### Q: 如何删除远程标签？

```bash
# 删除本地标签
git tag -d v1.0.0

# 删除远程标签
git push origin :refs/tags/v1.0.0
```

### Q: 如何处理大文件？

使用Git LFS（Large File Storage）：

```bash
# 安装Git LFS
git lfs install

# 跟踪大文件
git lfs track "*.psd"
git lfs track "*.mp4"

# 提交.gitattributes
git add .gitattributes
git commit -m "chore: 配置Git LFS"
```

## 检查清单

发布前确认：

- [ ] 所有测试通过
- [ ] 文档完整且准确
- [ ] .gitignore配置正确
- [ ] 敏感信息已移除
- [ ] README.md完善
- [ ] LICENSE文件存在
- [ ] 版本号正确
- [ ] 提交信息规范
- [ ] 代码已格式化
- [ ] 无编译警告

---

祝发布顺利！如有问题，请查看GitHub文档或提交Issue。🚀
