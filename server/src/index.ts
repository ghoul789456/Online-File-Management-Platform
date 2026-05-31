/**
 * 文件管理系统 - Express 服务入口 (TypeScript)
 * Prisma v7 + PrismaPg 适配器
 */

import path from 'path';
import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import { config } from 'dotenv';
import prisma from './utils/prisma';
import authRoutes from './routes/auth';
import folderRoutes from './routes/folders';
import fileRoutes from './routes/files';
import { errorHandler } from './middleware/errorHandler';

// 加载环境变量
config();

const app = express();
const PORT = process.env.PORT || 3001;

// ===== 全局中间件 =====
app.use(cors());
app.use(express.json());
app.use(morgan('dev'));

// ===== 健康检查 =====
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// ===== 路由注册 =====
app.use('/api/auth', authRoutes);
app.use('/api/folders', folderRoutes);
app.use('/api/files', fileRoutes);

// ===== 生产环境：托管前端打包文件 =====
const clientDist = path.join(__dirname, '../../client/dist');
app.use(express.static(clientDist));

// SPA 降级：非 API 路由返回 index.html（支持前端路由）
app.get('*', (_req, res) => {
  res.sendFile(path.join(clientDist, 'index.html'));
});

// ===== 全局错误处理 =====
app.use(errorHandler);

// ===== 启动服务器 =====
async function start(): Promise<void> {
  try {
    await prisma.$connect();
    console.log('✅ Database connected (PostgreSQL + PrismaPg)');

    app.listen(PORT, () => {
      console.log(`🚀 Server running at http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('❌ Failed to start server:', error);
    process.exit(1);
  }
}

start();

// 优雅退出
process.on('SIGINT', async () => {
  await prisma.$disconnect();
  process.exit(0);
});
