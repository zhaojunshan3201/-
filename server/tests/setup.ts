import dotenv from 'dotenv';

// 加载环境变量
dotenv.config({ path: '.env.test' });

// 设置测试超时
jest.setTimeout(30000);

// 全局清理
afterAll(async () => {
  // 关闭数据库连接等清理工作
});
