/**
 * 文件控制器
 */

import { Request, Response, NextFunction } from 'express';
import prisma from '../utils/prisma';

/**
 * 获取文件列表
 * GET /api/files?folderId=&search=
 */
async function getFiles(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const userId = req.user!.id;
    const { folderId, search } = req.query;

    const where: Record<string, unknown> = { userId };

    if (folderId) {
      where.folderId = parseInt(folderId as string);
    }

    if (search) {
      where.name = {
        contains: search as string,
      };
    }

    const files = await prisma.file.findMany({
      where: where as any,
      orderBy: { createdAt: 'desc' },
    });

    res.json({
      success: true,
      data: files,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * 获取文件详情
 * GET /api/files/:id
 */
async function getFileById(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const userId = req.user!.id;
    const fileId = parseInt(req.params.id as string);

    const file = await prisma.file.findFirst({
      where: { id: fileId, userId },
    });

    if (!file) {
      res.status(404).json({
        success: false,
        message: '文件不存在',
      });
      return;
    }

    res.json({
      success: true,
      data: file,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * 创建文件
 * POST /api/files
 */
async function createFile(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const userId = req.user!.id;
    const { name, type, size, content, folderId } = req.body;

    if (!name || !name.trim()) {
      res.status(400).json({
        success: false,
        message: '文件名不能为空',
      });
      return;
    }

    if (folderId) {
      const folder = await prisma.folder.findFirst({
        where: { id: parseInt(folderId), userId },
      });

      if (!folder) {
        res.status(404).json({
          success: false,
          message: '文件夹不存在',
        });
        return;
      }
    }

    const existing = await prisma.file.findFirst({
      where: {
        name: name.trim(),
        folderId: folderId ? parseInt(folderId) : null,
        userId,
      },
    });

    if (existing) {
      res.status(409).json({
        success: false,
        message: '该文件夹下已存在同名文件',
      });
      return;
    }

    const file = await prisma.file.create({
      data: {
        name: name.trim(),
        type: type || 'unknown',
        size: size || 0,
        content: content || null,
        folderId: folderId ? parseInt(folderId) : null,
        userId,
      },
    });

    res.status(201).json({
      success: true,
      message: '文件创建成功',
      data: file,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * 重命名文件
 * PUT /api/files/:id
 */
async function updateFile(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const userId = req.user!.id;
    const fileId = parseInt(req.params.id as string);
    const { name } = req.body;

    if (!name || !name.trim()) {
      res.status(400).json({
        success: false,
        message: '文件名不能为空',
      });
      return;
    }

    const file = await prisma.file.findFirst({
      where: { id: fileId, userId },
    });

    if (!file) {
      res.status(404).json({
        success: false,
        message: '文件不存在',
      });
      return;
    }

    const updated = await prisma.file.update({
      where: { id: fileId },
      data: { name: name.trim() },
    });

    res.json({
      success: true,
      message: '文件重命名成功',
      data: updated,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * 删除文件
 * DELETE /api/files/:id
 */
async function deleteFile(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const userId = req.user!.id;
    const fileId = parseInt(req.params.id as string);

    const file = await prisma.file.findFirst({
      where: { id: fileId, userId },
    });

    if (!file) {
      res.status(404).json({
        success: false,
        message: '文件不存在',
      });
      return;
    }

    await prisma.file.delete({
      where: { id: fileId },
    });

    res.json({
      success: true,
      message: '文件删除成功',
    });
  } catch (error) {
    next(error);
  }
}

/**
 * 移动文件
 * PUT /api/files/:id/move
 */
async function moveFile(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const userId = req.user!.id;
    const fileId = parseInt(req.params.id as string);
    const { folderId } = req.body;

    const file = await prisma.file.findFirst({
      where: { id: fileId, userId },
    });

    if (!file) {
      res.status(404).json({
        success: false,
        message: '文件不存在',
      });
      return;
    }

    const updated = await prisma.file.update({
      where: { id: fileId },
      data: {
        folderId: folderId ? parseInt(folderId) : null,
      },
    });

    res.json({
      success: true,
      message: '文件移动成功',
      data: updated,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * 获取文件内容
 * GET /api/files/:id/content
 */
async function getFileContent(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const userId = req.user!.id;
    const fileId = parseInt(req.params.id as string);

    const file = await prisma.file.findFirst({
      where: { id: fileId, userId },
      select: { id: true, name: true, type: true, content: true },
    });

    if (!file) {
      res.status(404).json({ success: false, message: '文件不存在' });
      return;
    }

    res.json({ success: true, data: file });
  } catch (error) {
    next(error);
  }
}

/**
 * 更新文件内容
 * PUT /api/files/:id/content
 */
async function updateFileContent(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const userId = req.user!.id;
    const fileId = parseInt(req.params.id as string);
    const { content } = req.body;

    const file = await prisma.file.findFirst({
      where: { id: fileId, userId },
    });

    if (!file) {
      res.status(404).json({ success: false, message: '文件不存在' });
      return;
    }

    const updated = await prisma.file.update({
      where: { id: fileId },
      data: { content: content ?? '' },
    });

    res.json({ success: true, message: '内容已保存', data: updated });
  } catch (error) {
    next(error);
  }
}

export { getFiles, getFileById, createFile, updateFile, deleteFile, moveFile, getFileContent, updateFileContent };
