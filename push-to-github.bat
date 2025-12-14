@echo off
chcp 65001 >nul
echo ========================================
echo 推送代码到 GitHub
echo 仓库: git@github.com:zhaocaosan/CSB.git
echo ========================================
echo.

REM 检查Git是否安装
where git >nul 2>nul
if %errorlevel% neq 0 (
    echo ❌ 错误: 未检测到Git
    echo.
    echo 请先安装Git:
    echo 1. 访问 https://git-scm.com/download/win
    echo 2. 下载并安装Git
    echo 3. 重启终端后再运行此脚本
    echo.
    pause
    exit /b 1
)

echo ✅ Git已安装
git --version
echo.

REM 检查是否已经是Git仓库
if exist ".git" (
    echo ✅ Git仓库已存在
) else (
    echo 📦 初始化Git仓库...
    git init
    if %errorlevel% neq 0 (
        echo ❌ 初始化失败
        pause
        exit /b 1
    )
    echo ✅ Git仓库初始化成功
)
echo.

REM 配置Git用户信息（如果还没配置）
git config user.name >nul 2>nul
if %errorlevel% neq 0 (
    echo ⚠️  请配置Git用户信息
    set /p git_name="请输入您的名字: "
    set /p git_email="请输入您的邮箱: "
    git config --global user.name "!git_name!"
    git config --global user.email "!git_email!"
    echo ✅ Git用户信息配置完成
    echo.
)

REM 添加所有文件
echo 📝 添加所有文件...
git add .
if %errorlevel% neq 0 (
    echo ❌ 添加文件失败
    pause
    exit /b 1
)
echo ✅ 文件添加成功
echo.

REM 创建提交
echo 💾 创建提交...
git commit -m "feat: 初始化辽河油田生产管理系统

- 完整的前后端代码
- 生产指标看板功能
- 日常跟踪管理（11个模块）
- 后台管理系统（5大分组）
- 用户权限管理
- AI智能分析集成
- 完整的文档"

if %errorlevel% neq 0 (
    echo ⚠️  提交失败或没有更改
)
echo.

REM 检查远程仓库
git remote | findstr "origin" >nul 2>nul
if %errorlevel% equ 0 (
    echo ✅ 远程仓库已配置
    git remote -v
) else (
    echo 🔗 添加远程仓库...
    git remote add origin git@github.com:zhaocaosan/CSB.git
    if %errorlevel% neq 0 (
        echo ❌ 添加远程仓库失败
        pause
        exit /b 1
    )
    echo ✅ 远程仓库添加成功
)
echo.

REM 重命名分支为main
echo 🌿 设置主分支为main...
git branch -M main
echo.

REM 推送到GitHub
echo 🚀 推送到GitHub...
echo 正在推送到 git@github.com:zhaocaosan/CSB.git
echo.
git push -u origin main

if %errorlevel% equ 0 (
    echo.
    echo ========================================
    echo ✅ 推送成功！
    echo ========================================
    echo.
    echo 您的代码已成功推送到GitHub
    echo 仓库地址: https://github.com/zhaocaosan/CSB
    echo.
) else (
    echo.
    echo ========================================
    echo ❌ 推送失败
    echo ========================================
    echo.
    echo 可能的原因:
    echo 1. SSH密钥未配置
    echo 2. 没有仓库访问权限
    echo 3. 网络连接问题
    echo.
    echo 解决方案:
    echo.
    echo 方案1: 配置SSH密钥
    echo   1. 运行: ssh-keygen -t ed25519 -C "your.email@example.com"
    echo   2. 查看公钥: type %USERPROFILE%\.ssh\id_ed25519.pub
    echo   3. 复制公钥内容
    echo   4. 访问: https://github.com/settings/keys
    echo   5. 点击 "New SSH key" 并粘贴公钥
    echo   6. 测试连接: ssh -T git@github.com
    echo.
    echo 方案2: 使用HTTPS（更简单）
    echo   1. 运行: git remote set-url origin https://github.com/zhaocaosan/CSB.git
    echo   2. 再次运行此脚本
    echo   3. 输入GitHub用户名和密码（或Personal Access Token）
    echo.
)

pause
