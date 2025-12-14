#!/bin/bash

# 辽河油田生产管理系统 - GitHub发布脚本
# 使用方法: ./publish.sh

set -e

echo "🚀 辽河油田生产管理系统 - GitHub发布助手"
echo "============================================"
echo ""

# 检查是否在项目根目录
if [ ! -f "package.json" ]; then
    echo "❌ 错误: 请在项目根目录运行此脚本"
    exit 1
fi

# 1. 检查Git状态
echo "📋 步骤 1/7: 检查Git状态..."
if [ -d ".git" ]; then
    echo "✅ Git仓库已存在"
else
    echo "⚠️  Git仓库不存在，正在初始化..."
    git init
    echo "✅ Git仓库初始化完成"
fi

# 2. 检查是否有未提交的更改
echo ""
echo "📋 步骤 2/7: 检查未提交的更改..."
if [ -n "$(git status --porcelain)" ]; then
    echo "⚠️  发现未提交的更改"
    git status --short
    echo ""
    read -p "是否要提交这些更改? (y/n) " -n 1 -r
    echo ""
    if [[ $REPLY =~ ^[Yy]$ ]]; then
        git add .
        read -p "请输入提交信息: " commit_msg
        git commit -m "$commit_msg"
        echo "✅ 更改已提交"
    else
        echo "⚠️  跳过提交，继续..."
    fi
else
    echo "✅ 没有未提交的更改"
fi

# 3. 检查远程仓库
echo ""
echo "📋 步骤 3/7: 检查远程仓库..."
if git remote | grep -q "origin"; then
    remote_url=$(git remote get-url origin)
    echo "✅ 远程仓库已配置: $remote_url"
else
    echo "⚠️  远程仓库未配置"
    read -p "请输入GitHub仓库URL (例如: git@github.com:username/repo.git): " repo_url
    git remote add origin "$repo_url"
    echo "✅ 远程仓库已添加"
fi

# 4. 检查分支
echo ""
echo "📋 步骤 4/7: 检查分支..."
current_branch=$(git branch --show-current)
if [ "$current_branch" != "main" ]; then
    echo "⚠️  当前分支: $current_branch"
    read -p "是否切换到main分支? (y/n) " -n 1 -r
    echo ""
    if [[ $REPLY =~ ^[Yy]$ ]]; then
        git branch -M main
        echo "✅ 已切换到main分支"
    fi
else
    echo "✅ 当前在main分支"
fi

# 5. 运行测试
echo ""
echo "📋 步骤 5/7: 运行测试..."
read -p "是否运行测试? (y/n) " -n 1 -r
echo ""
if [[ $REPLY =~ ^[Yy]$ ]]; then
    echo "正在运行前端构建..."
    npm run build
    echo "✅ 前端构建成功"
    
    echo "正在运行后端测试..."
    cd server
    npm test
    cd ..
    echo "✅ 后端测试通过"
else
    echo "⚠️  跳过测试"
fi

# 6. 推送到GitHub
echo ""
echo "📋 步骤 6/7: 推送到GitHub..."
read -p "是否推送到GitHub? (y/n) " -n 1 -r
echo ""
if [[ $REPLY =~ ^[Yy]$ ]]; then
    git push -u origin main
    echo "✅ 代码已推送到GitHub"
else
    echo "⚠️  跳过推送"
    exit 0
fi

# 7. 创建标签
echo ""
echo "📋 步骤 7/7: 创建版本标签..."
read -p "是否创建版本标签? (y/n) " -n 1 -r
echo ""
if [[ $REPLY =~ ^[Yy]$ ]]; then
    read -p "请输入版本号 (例如: v1.0.0): " version
    read -p "请输入版本描述: " description
    git tag -a "$version" -m "$description"
    git push origin "$version"
    echo "✅ 标签 $version 已创建并推送"
    echo ""
    echo "🎉 发布完成！"
    echo ""
    echo "下一步："
    echo "1. 访问 GitHub 仓库"
    echo "2. 进入 Releases 页面"
    echo "3. 点击 'Create a new release'"
    echo "4. 选择标签 $version"
    echo "5. 填写 Release 信息并发布"
else
    echo "⚠️  跳过标签创建"
fi

echo ""
echo "============================================"
echo "✅ 所有步骤完成！"
echo ""
echo "📚 更多信息请查看:"
echo "   - README.md - 项目说明"
echo "   - PUBLISH.md - 发布指南"
echo "   - DEPLOYMENT.md - 部署指南"
echo ""
