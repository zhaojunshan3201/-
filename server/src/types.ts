export interface AuthUser {
  id: number;
  username: string;
  role: 'user' | 'admin';
}

export interface JwtPayload {
  userId: number;
  username: string;
  role: 'user' | 'admin';
}

