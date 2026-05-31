/**
 * 用户认证控制器
 */

import { Request, Response, NextFunction } from 'express';
import bcrypt from 'bcryptjs';
import prisma from '../utils/prisma';
import { generateToken } from '../utils/jwt';

/**
 * 用户注册
 * POST /api/auth/register
 */
async function register(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      res.status(400).json({
        success: false,
        message: '用户名和密码不能为空',
      });
      return;
    }

    if (username.length < 2 || username.length > 20) {
      res.status(400).json({
        success: false,
        message: '用户名长度应为 2-20 个字符',
      });
      return;
    }

    if (password.length < 6) {
      res.status(400).json({
        success: false,
        message: '密码长度不能少于 6 位',
      });
      return;
    }

    const existingUser = await prisma.user.findUnique({
      where: { username },
    });

    if (existingUser) {
      res.status(409).json({
        success: false,
        message: '该用户名已被注册',
      });
      return;
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const user = await prisma.user.create({
      data: {
        username,
        password: hashedPassword,
      },
      select: {
        id: true,
        username: true,
        createdAt: true,
      },
    });

    // 为新用户创建根文件夹
    await prisma.folder.create({
      data: {
        name: '我的文件',
        userId: user.id,
      },
    });

    const token = generateToken({
      id: user.id,
      username: user.username,
    });

    res.status(201).json({
      success: true,
      message: '注册成功',
      data: { user, token },
    });
  } catch (error) {
    next(error);
  }
}

/**
 * 用户登录
 * POST /api/auth/login
 */
async function login(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      res.status(400).json({
        success: false,
        message: '用户名和密码不能为空',
      });
      return;
    }

    const user = await prisma.user.findUnique({
      where: { username },
    });

    if (!user) {
      res.status(401).json({
        success: false,
        message: '用户名或密码错误',
      });
      return;
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      res.status(401).json({
        success: false,
        message: '用户名或密码错误',
      });
      return;
    }

    const token = generateToken({
      id: user.id,
      username: user.username,
    });

    res.json({
      success: true,
      message: '登录成功',
      data: {
        user: {
          id: user.id,
          username: user.username,
          createdAt: user.createdAt,
        },
        token,
      },
    });
  } catch (error) {
    next(error);
  }
}

/**
 * 获取当前用户信息
 * GET /api/auth/me
 */
async function getMe(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user!.id },
      select: {
        id: true,
        username: true,
        createdAt: true,
      },
    });

    if (!user) {
      res.status(404).json({
        success: false,
        message: '用户不存在',
      });
      return;
    }

    res.json({
      success: true,
      data: user,
    });
  } catch (error) {
    next(error);
  }
}

export { register, login, getMe };
