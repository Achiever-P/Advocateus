// src/routes/invoice.js
import express from 'express';
import {
  createInvoice,
  deleteInvoice,
  generateInvoicePDF,
  getInvoiceById,
  getInvoices,
  getInvoiceSummary,
  sendInvoiceEmail,
  updateInvoice,
} from '../controllers/invoiceController.js';

import {
  requireRoles,
  verifyJwt,
} from '../middlewares/auth/auth.middleware.js';

const router = express.Router();

// ✅ All routes require a valid JWT token
router.use(verifyJwt);

// ✅ Create invoice — allow all internal + firm
router.post(
  '/',
  requireRoles('lawyer', 'employee', 'admin', 'client', 'firm'),
  createInvoice
);

// List invoices — clients see their own, staff see all
router.get(
  '/',
  requireRoles('client', 'lawyer', 'employee', 'admin', 'firm'), // ✅ Add 'firm' here
  getInvoices
);

// ✅ Invoice summary — internal only (no firm/client)
router.get('/summary', requireRoles('lawyer', 'admin'), getInvoiceSummary);

// ✅ Get single invoice — allow all internal + client + firm
router.get(
  '/:id',
  requireRoles('client', 'lawyer', 'employee', 'admin', 'firm'),
  getInvoiceById
);

// ✅ Update invoice — allow internal + firm
router.put(
  '/:id',
  requireRoles('lawyer', 'employee', 'admin', 'firm'),
  updateInvoice
);

// ✅ Delete invoice — admin only
router.delete('/:id', requireRoles('admin'), deleteInvoice);

// ✅ Download PDF — allow all internal + firm + client
router.get(
  '/:id/download',
  requireRoles('client', 'lawyer', 'employee', 'admin', 'firm'),
  generateInvoicePDF
);

// ✅ Send invoice email — internal only (optional: add firm if needed)
router.post(
  '/:id/send-email',
  requireRoles('lawyer', 'employee', 'admin', 'firm'),
  sendInvoiceEmail
);

export default router;
