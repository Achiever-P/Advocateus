import express from 'express';
import { saveToFolder } from '../../controllers/legal/documentfoldersave.js';
import { verifyJwt } from '../middlewares/auth.middleware.js';
const router = express.Router();
router.post('/document/save-to-folder', verifyJwt, saveToFolder);
export default router;
