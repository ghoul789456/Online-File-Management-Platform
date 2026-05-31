/**
 * 文件夹路由
 */

import { Router } from 'express';
import {
  getFolders,
  getFoldersFlat,
  createFolder,
  updateFolder,
  deleteFolder,
  moveFolder,
} from '../controllers/folderController';
import { authenticate } from '../middleware/auth';

const router = Router();

router.use(authenticate);

router.get('/', getFolders);
router.get('/flat', getFoldersFlat);
router.post('/', createFolder);
router.put('/:id', updateFolder);
router.put('/:id/move', moveFolder);
router.delete('/:id', deleteFolder);

export default router;
