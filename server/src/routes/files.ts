/**
 * 文件路由
 */

import { Router } from 'express';
import {
  getFiles,
  getFileById,
  createFile,
  updateFile,
  deleteFile,
  moveFile,
  getFileContent,
  updateFileContent,
} from '../controllers/fileController';
import { authenticate } from '../middleware/auth';

const router = Router();

router.use(authenticate);

router.get('/', getFiles);
router.get('/:id/content', getFileContent);
router.get('/:id', getFileById);
router.post('/', createFile);
router.put('/:id/content', updateFileContent);
router.put('/:id/move', moveFile);
router.put('/:id', updateFile);
router.delete('/:id', deleteFile);

export default router;
