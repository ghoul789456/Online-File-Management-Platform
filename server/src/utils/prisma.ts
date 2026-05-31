/**
 * Prisma 单例 - 适配器模式
 * Prisma v7 + PrismaPg 适配器
 * 所有模块共用此实例
 */

import { PrismaClient } from '../generated/client';
import { PrismaPg } from '@prisma/adapter-pg';
import { config } from 'dotenv';

config();

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error('DATABASE_URL 环境变量未设置');
}

// PrismaPg 适配器：使用 PostgreSQL 原生连接
const adapter = new PrismaPg({ connectionString });

const prisma = new PrismaClient({ adapter });

export default prisma;
