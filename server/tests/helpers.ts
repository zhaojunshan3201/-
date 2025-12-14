import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret';

/**
 * 生成测试用 JWT Token
 */
export function generateTestToken(payload: {
  userId: number;
  username: string;
  role: 'user' | 'admin';
}): string {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: '1h' });
}

/**
 * 生成管理员 Token
 */
export function generateAdminToken(userId = 1, username = 'admin'): string {
  return generateTestToken({ userId, username, role: 'admin' });
}

/**
 * 生成普通用户 Token
 */
export function generateUserToken(userId = 2, username = 'user'): string {
  return generateTestToken({ userId, username, role: 'user' });
}

/**
 * 创建带 Authorization header 的请求头
 */
export function authHeader(token: string): { Authorization: string } {
  return { Authorization: `Bearer ${token}` };
}
