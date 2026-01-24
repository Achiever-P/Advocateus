import express from 'express';
import {
  createCauselist,
  getCauselists,
  getCauselistsByPeriod,
  syncCauselistWithCalendar,
  updateCauselist,
} from '../controllers/causelistController.js';
import { requireAuth, verifyJwt } from '../middlewares/auth/auth.middleware.js';

const router = express.Router();

// **Protect all of these endpoints** so req.user is defined
router.use(verifyJwt);
router.use(requireAuth);

router.get('/', getCauselists);
router.get('/period/:period', getCauselistsByPeriod);
router.post('/', createCauselist);
router.patch('/:causelistId', updateCauselist);
router.post('/:causelistId/sync-calendar', syncCauselistWithCalendar);

export default router;
