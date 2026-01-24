import express from 'express';
import {
  createLawFirm,
  getLawFirmById,
  inviteUserToFirm,
  updateLawFirm,
} from '../../controllers/legal/lawFirmController.js';
import {
  requireRoles,
  verifyJwt,
} from '../../middlewares/auth/auth.middleware.js';
import Firm from '../../models/user/Firm.js';

const router = express.Router();

// POST   /api/v1/lawfirms             → create a new law firm (open registration)
router.post('/', createLawFirm);

// PUT    /api/v1/lawfirms/:id         → update firm details (owner, admin)
router.put('/:id', requireRoles('owner', 'admin'), updateLawFirm);

// POST   /api/v1/lawfirms/:id/invite  → invite user to firm (owner, admin)
router.post('/:id/invite', requireRoles('owner', 'admin'), inviteUserToFirm);

router.get('/firms', async (req, res) => {
  try {
    const firms = await Firm.find({});
    res.json(firms);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET    /api/v1/lawfirms/:id         → get firm details by ID
router.get('/:id', verifyJwt, getLawFirmById);

// GET    /api/v1/firms/:id         → get firm details by ID (user model)
router.get('/firms/:id', verifyJwt, async (req, res) => {
  try {
    const firm = await Firm.findById(req.params.id);
    if (!firm) return res.status(404).json({ error: 'Firm not found' });
    res.json(firm);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
