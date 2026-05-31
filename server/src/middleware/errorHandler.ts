/**
 * 全局错误处理中间件
 */

import { Request, Response, NextFunction } from 'express';
import { Prisma } from '../generated/client';

interface AppError extends Error {
  statusCode?: number;
}

function errorHandler(
  err: AppError | Prisma.PrismaClientKnownRequestError,
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  console.error('[Error]', err.stack || err.message);

  // Prisma 错误处理
  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    switch (err.code) {
      case 'P2002':
        res.status(409).json({
          success: false,
          message: '该记录已存在',
        });
        return;
      case 'P2025':
        res.status(404).json({
          success: false,
          message: '记录未找到',
        });
        return;
      default:
        res.status(400).json({
          success: false,
          message: '数据库操作失败',
        });
        return;
    }
  }

  const statusCode = (err as AppError).statusCode || 500;
  const message = (err as AppError).statusCode
    ? err.message
    : '服务器内部错误';

  res.status(statusCode).json({
    success: false,
    message,
  });
}

export { errorHandler };
