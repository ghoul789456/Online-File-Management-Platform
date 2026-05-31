/**
 * 文件夹控制器
 */

import { Request, Response, NextFunction } from 'express';
import prisma from '../utils/prisma';

/**
 * 获取文件夹树
 * GET /api/folders
 */
async function getFolders(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const userId = req.user!.id;

    const folders = await prisma.folder.findMany({
      where: { userId },
      orderBy: { createdAt: 'asc' },
    });

    const folderTree = buildFolderTree(folders);

    res.json({
      success: true,
      data: folderTree,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * 获取扁平文件夹列表
 * GET /api/folders/flat
 */
async function getFoldersFlat(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const userId = req.user!.id;

    const folders = await prisma.folder.findMany({
      where: { userId },
      orderBy: { createdAt: 'asc' },
      include: {
        _count: {
          select: {
            children: true,
            files: true,
          },
        },
      },
    });

    res.json({
      success: true,
      data: folders,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * 创建文件夹
 * POST /api/folders
 */
async function createFolder(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const userId = req.user!.id;
    const { name, parentId } = req.body;

    if (!name || !name.trim()) {
      res.status(400).json({
        success: false,
        message: '文件夹名称不能为空',
      });
      return;
    }

    if (parentId) {
      const parentFolder = await prisma.folder.findFirst({
        where: { id: parentId, userId },
      });

      if (!parentFolder) {
        res.status(404).json({
          success: false,
          message: '父文件夹不存在',
        });
        return;
      }
    }

    const folder = await prisma.folder.create({
      data: {
        name: name.trim(),
        parentId: parentId || null,
        userId,
      },
    });

    res.status(201).json({
      success: true,
      message: '文件夹创建成功',
      data: folder,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * 重命名文件夹
 * PUT /api/folders/:id
 */
async function updateFolder(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const userId = req.user!.id;
    const folderId = parseInt(req.params.id as string);
    const { name } = req.body;

    if (!name || !name.trim()) {
      res.status(400).json({
        success: false,
        message: '文件夹名称不能为空',
      });
      return;
    }

    const folder = await prisma.folder.findFirst({
      where: { id: folderId, userId },
    });

    if (!folder) {
      res.status(404).json({
        success: false,
        message: '文件夹不存在',
      });
      return;
    }

    const updated = await prisma.folder.update({
      where: { id: folderId },
      data: { name: name.trim() },
    });

    res.json({
      success: true,
      message: '文件夹重命名成功',
      data: updated,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * 删除文件夹
 * DELETE /api/folders/:id
 */
async function deleteFolder(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const userId = req.user!.id;
    const folderId = parseInt(req.params.id as string);

    const folder = await prisma.folder.findFirst({
      where: { id: folderId, userId },
    });

    if (!folder) {
      res.status(404).json({
        success: false,
        message: '文件夹不存在',
      });
      return;
    }

    await prisma.folder.delete({
      where: { id: folderId },
    });

    res.json({
      success: true,
      message: '文件夹删除成功',
    });
  } catch (error) {
    next(error);
  }
}

/**
 * 移动文件夹
 * PUT /api/folders/:id/move
 */
async function moveFolder(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const userId = req.user!.id;
    const folderId = parseInt(req.params.id as string);
    const { parentId } = req.body;

    // 循环检测：不能移动到自身或子文件夹下
    if (parentId) {
      let current: number | null = parentId;
      while (current) {
        if (current === folderId) {
          res.status(400).json({
            success: false,
            message: '不能将文件夹移动到自身或子文件夹中',
          });
          return;
        }
        const parent = await prisma.folder.findUnique({
          where: { id: current },
          select: { parentId: true },
        });
        current = parent?.parentId ?? null;
      }
    }

    const updated = await prisma.folder.update({
      where: { id: folderId },
      data: { parentId: parentId || null },
    });

    res.json({
      success: true,
      message: '文件夹移动成功',
      data: updated,
    });
  } catch (error) {
    next(error);
  }
}

// ===== Helper =====

interface FolderNode {
  id: number;
  name: string;
  parentId: number | null;
  userId: number;
  createdAt: Date;
  children: FolderNode[];
}

function buildFolderTree(folders: Array<Omit<FolderNode, 'children'>>): FolderNode[] {
  const map = new Map<number, FolderNode>();
  const roots: FolderNode[] = [];

  folders.forEach((folder) => {
    map.set(folder.id, { ...folder, children: [] });
  });

  folders.forEach((folder) => {
    const node = map.get(folder.id)!;
    if (folder.parentId && map.has(folder.parentId)) {
      map.get(folder.parentId)!.children.push(node);
    } else {
      roots.push(node);
    }
  });

  return roots;
}

export { getFolders, getFoldersFlat, createFolder, updateFolder, deleteFolder, moveFolder };
