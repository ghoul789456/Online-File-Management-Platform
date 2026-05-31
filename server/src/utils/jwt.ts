/**
 * JWT 工具函数
 */

import jwt from 'jsonwebtoken';
import { config } from 'dotenv';

config();

const JWT_SECRET = process.env.JWT_SECRET || 'file-manager-jwt-secret-key-2024';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '7d';

interface JwtPayload {
  id: number;
  username: string;
}

function generateToken(payload: JwtPayload): string {
  // 7 天过期（秒）
  const expiresIn = 7 * 24 * 60 * 60;
  return jwt.sign(payload, JWT_SECRET, {
    expiresIn,
  });
}

export { generateToken, JwtPayload };
