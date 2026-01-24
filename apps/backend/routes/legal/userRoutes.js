import { Router } from 'express';
import {
  changeCurrentPassword,
  getCurrentUser,
  loginUser,
  logoutUser,
  refreshAccessToken,
  registerUser,
  updateAccountDetails,
  updateUserAvatar,
} from '../../controllers/legal/User.controller.js';
import { verifyJwt } from '../../middlewares/auth/auth.middleware.js';
import { upload } from '../../middlewares/legal/multer.middleware.js';
import { getMe } from '../../controllers/client/userController.js';

const router = Router();

router.get('/me', verifyJwt, getMe);
// Public routes
router.post('/register', upload.single('avatar'), registerUser);
router.post('/login', loginUser);

// Authenticated routes
router.post('/logout', verifyJwt, logoutUser);
router.post('/refresh-token', refreshAccessToken);
router.get('/current-user', verifyJwt, getCurrentUser);
router.post('/change-password', verifyJwt, changeCurrentPassword);
router.post('/update-account', verifyJwt, updateAccountDetails);
router.patch('/avatar', verifyJwt, upload.single('avatar'), updateUserAvatar);

export default router;
