import express from 'express';
import { verifyJwt } from '../../middlewares/auth/auth.middleware.js';
import Client from '../../models/legal/Client.js';
import Case from '../../models/legal/case.js';
import Employee from '../../models/user/Employee.js';

const router = express.Router();

// GET /api/v1/firm-stats/:firmId
router.get('/firm-stats/:firmId', verifyJwt, async (req, res) => {
  try {
    const { firmId } = req.params;
    // Find all employees in the firm
    const employees = await Employee.find({ firmId }).select('_id');
    const employeeIds = employees.map((e) => e._id);

    // Count all clients associated with any employee in this firm
    const activeClients = await Client.countDocuments({
      associated_lawyers: { $in: employeeIds },
      status: 'active',
    });

    // Count all cases created by any employee in this firm
    const totalCases = await Case.countDocuments({
      created_by: { $in: employeeIds },
    });

    res.json({ activeClients, totalCases });
  } catch (err) {
    console.error('Error fetching firm stats:', err);
    res.status(500).json({ error: 'Failed to fetch firm stats' });
  }
});

export default router;
