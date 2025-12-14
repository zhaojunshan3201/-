@echo off
chcp 65001 >nul
setlocal enabledelayedexpansion

echo 🚀 辽河油田生产管理系统 - GitHub发布助手
echo ============================================
echo.

REM 检查是否在项目根目录
if not exist "package.json" (
    echo ❌ 错误: 请在项目根目录运行此脚本
    pause
    exit /b 1
)

REM 1. 检查Git状态
echo 📋 步骤 1/7: 检查Git状态...
if exist ".git" (
    echo ✅ Git仓库已存在
) else (
    echo ⚠️  Git仓库不存在，正在初始化...
    git init
    echo ✅ Git仓库初始化完成
)

REM 2. 检查未提交的更改
echo.
echo 📋 步骤 2/7: 检查未提交的更改...
git status --short
set /p commit_choice="是否要提交这些更改? (y/n): "
if /i "%commit_choice%"=="y" (
    git add .
    set /p commit_msg="请输入提交信息: "
    git commit -m "!commit_msg!"
    echo ✅ 更改已提交
) else (
    echo ⚠️  跳过提交，继续...
)

REM 3. 检查远程仓库
echo.
echo 📋 步骤 3/7: 检查远程仓库...
git remote | findstr "origin" >nul
if %errorlevel% equ 0 (
    for /f "tokens=*" %%i in ('git remote get-url origin') do set remote_url=%%i
    echo ✅ 远程仓库已配置: !remote_url!
) else (
    echo ⚠️  远程仓库未配置
    set /p repo_url="请输入GitHub仓库URL: "
    git remote add origin "!repo_url!"
    echo ✅ 远程仓库已添加
)

REM 4. 检查分支
echo.
echo 📋 步骤 4/7: 检查分支...
for /f "tokens=*" %%i in ('git branch --show-current') do set current_branch=%%i
if not "!current_branch!"=="main" (
    echo ⚠️  当前分支: !current_branch!
    set /p branch_choice="是否切换到main分支? (y/n): "
    if /i "!branch_choice!"=="y" (
        git branch -M main
        echo ✅ 已切换到main分支
    )
) else (
    echo ✅ 当前在main分支
)

REM 5. 运行测试
echo.
echo 📋 步骤 5/7: 运行测试...
set /p test_choice="是否运行测试? (y/n): "
if /i "%test_choice%"=="y" (
    echo 正在运行前端构建...
    call npm run build
    if %errorlevel% equ 0 (
        echo ✅ 前端构建成功
    ) else (
        echo ❌ 前端构建失败
        pause
        exit /b 1
    )
    
    echo 正在运行后端测试...
    cd server
    call npm test
    if %errorlevel% equ 0 (
        echo ✅ 后端测试通过
    ) else (
        echo ❌ 后端测试失败
        cd ..
        pause
        exit /b 1
    )
    cd ..
) else (
    echo ⚠️  跳过测试
)

REM 6. 推送到GitHub
echo.
echo 📋 步骤 6/7: 推送到GitHub...
set /p push_choice="是否推送到GitHub? (y/n): "
if /i "%push_choice%"=="y" (
    git push -u origin main
    if %errorlevel% equ 0 (
        echo ✅ 代码已推送到GitHub
    ) else (
        echo ❌ 推送失败
        pause
        exit /b 1
    )
) else (
    echo ⚠️  跳过推送
    goto :end
)

REM 7. 创建标签
echo.
echo 📋 步骤 7/7: 创建版本标签...
set /p tag_choice="是否创建版本标签? (y/n): "
if /i "%tag_choice%"=="y" (
    set /p version="请输入版本号 (例如: v1.0.0): "
    set /p description="请输入版本描述: "
    git tag -a "!version!" -m "!description!"
    git push origin "!version!"
    echo ✅ 标签 !version! 已创建并推送
    echo.
    echo 🎉 发布完成！
    echo.
    echo 下一步：
    echo 1. 访问 GitHub 仓库
    echo 2. 进入 Releases 页面
    echo 3. 点击 'Create a new release'
    echo 4. 选择标签 !version!
    echo 5. 填写 Release 信息并发布
) else (
    echo ⚠️  跳过标签创建
)

:end
echo.
echo ============================================
echo ✅ 所有步骤完成！
echo.
echo 📚 更多信息请查看:
echo    - README.md - 项目说明
echo    - PUBLISH.md - 发布指南
echo    - DEPLOYMENT.md - 部署指南
echo.
pause
