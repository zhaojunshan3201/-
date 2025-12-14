# 快速推送到GitHub指南

## 🎯 您的GitHub仓库
```
git@github.com:zhaocaosan/CSB.git
```

## 📋 推送步骤

### 步骤1: 安装Git（如果还没安装）

**下载地址**: https://git-scm.com/download/win

1. 点击下载Windows版本
2. 运行安装程序
3. 使用默认设置，一路点击"Next"
4. 安装完成后，**重启PowerShell或CMD**

### 步骤2: 运行自动推送脚本

安装Git后，双击运行项目根目录下的：
```
push-to-github.bat
```

脚本会自动完成：
- ✅ 初始化Git仓库
- ✅ 添加所有文件
- ✅ 创建提交
- ✅ 配置远程仓库
- ✅ 推送到GitHub

### 步骤3: 配置SSH密钥（如果推送失败）

如果推送时提示权限错误，需要配置SSH密钥：

**在PowerShell中执行：**

```powershell
# 1. 生成SSH密钥
ssh-keygen -t ed25519 -C "your.email@example.com"
# 按Enter使用默认路径，可以设置密码或直接按Enter

# 2. 查看并复制公钥
type $env:USERPROFILE\.ssh\id_ed25519.pub
# 复制输出的内容

# 3. 添加到GitHub
# - 访问 https://github.com/settings/keys
# - 点击 "New SSH key"
# - 粘贴公钥内容
# - 点击 "Add SSH key"

# 4. 测试连接
ssh -T git@github.com
# 看到 "Hi zhaocaosan!" 表示成功

# 5. 再次运行推送脚本
push-to-github.bat
```

### 备选方案: 使用HTTPS（更简单）

如果不想配置SSH，可以使用HTTPS方式：

```powershell
# 1. 修改远程仓库URL
git remote set-url origin https://github.com/zhaocaosan/CSB.git

# 2. 推送
git push -u origin main
# 输入GitHub用户名和密码（或Personal Access Token）
```

**获取Personal Access Token:**
1. 访问 https://github.com/settings/tokens
2. 点击 "Generate new token (classic)"
3. 勾选 `repo` 权限
4. 生成并保存token
5. 推送时使用token作为密码

## 🎉 推送成功后

访问您的仓库查看代码：
```
https://github.com/zhaocaosan/CSB
```

## ❓ 遇到问题？

### 问题1: "git不是内部或外部命令"
**解决**: 安装Git后需要重启终端

### 问题2: "Permission denied (publickey)"
**解决**: 按照上面的步骤配置SSH密钥，或使用HTTPS方式

### 问题3: "fatal: remote origin already exists"
**解决**: 
```powershell
git remote remove origin
git remote add origin git@github.com:zhaocaosan/CSB.git
```

### 问题4: "Updates were rejected"
**解决**: 
```powershell
git pull origin main --allow-unrelated-histories
git push -u origin main
```

## 📞 需要帮助

如果遇到其他问题，请：
1. 复制完整的错误信息
2. 告诉我您执行的命令
3. 我会帮您解决

---

**提示**: 推送成功后，您可以在GitHub上看到所有代码和文档！
