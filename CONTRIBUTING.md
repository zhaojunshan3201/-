# 贡献指南

感谢您对辽河油田生产管理系统的关注！我们欢迎任何形式的贡献。

## 如何贡献

### 报告Bug

如果您发现了Bug，请通过GitHub Issues报告，并包含以下信息：

- Bug的详细描述
- 复现步骤
- 预期行为
- 实际行为
- 截图（如果适用）
- 环境信息（浏览器、操作系统等）

### 提出新功能

如果您有新功能的想法，请：

1. 先检查Issues，确保该功能尚未被提出
2. 创建一个新的Issue，详细描述功能需求
3. 等待维护者的反馈

### 提交代码

1. **Fork仓库**
   ```bash
   # 点击GitHub页面右上角的Fork按钮
   ```

2. **克隆您的Fork**
   ```bash
   git clone https://github.com/your-username/liaohe-oilfield-management-system.git
   cd liaohe-oilfield-management-system
   ```

3. **创建特性分支**
   ```bash
   git checkout -b feature/your-feature-name
   ```

4. **进行更改**
   - 遵循项目的代码规范
   - 添加必要的测试
   - 更新相关文档

5. **提交更改**
   ```bash
   git add .
   git commit -m "feat: 添加某某功能"
   ```

   提交信息格式：
   - `feat:` 新功能
   - `fix:` Bug修复
   - `docs:` 文档更新
   - `style:` 代码格式调整
   - `refactor:` 代码重构
   - `test:` 测试相关
   - `chore:` 构建/工具相关

6. **推送到您的Fork**
   ```bash
   git push origin feature/your-feature-name
   ```

7. **创建Pull Request**
   - 在GitHub上打开您的Fork
   - 点击"New Pull Request"
   - 填写PR描述，说明您的更改
   - 等待代码审查

## 代码规范

### TypeScript

- 使用TypeScript严格模式
- 为所有函数和变量添加类型注解
- 避免使用`any`类型

### React

- 使用函数式组件和Hooks
- 组件名使用PascalCase
- Props接口以组件名+Props命名

### 命名规范

- 变量和函数：camelCase
- 组件和类：PascalCase
- 常量：UPPER_SNAKE_CASE
- 文件名：kebab-case或PascalCase（组件）

### 代码风格

- 使用2空格缩进
- 使用单引号
- 语句末尾加分号
- 每行最多80-100字符

## 测试

在提交PR之前，请确保：

- 所有现有测试通过
- 为新功能添加测试
- 测试覆盖率不降低

```bash
# 运行测试
cd server
npm test
```

## 文档

如果您的更改影响了用户使用方式，请更新相关文档：

- README.md
- API文档
- 代码注释

## 行为准则

- 尊重所有贡献者
- 保持友好和专业
- 接受建设性批评
- 关注项目的最佳利益

## 问题？

如有任何问题，请：

- 查看现有Issues
- 创建新Issue
- 联系维护者

感谢您的贡献！🎉
