// src/routes/payment.js
import express from 'express';
import paymentController from '../controllers/paymentController.js';
import {
  requireRoles,
  verifyJwt,
} from '../middlewares/auth/auth.middleware.js';

const router = express.Router();

//  Webhook comes from the payment provider — no JWT or roles
router.post('/webhook', paymentController.handleWebhook);

//  Everything else needs a valid token…
router.use(verifyJwt);

//  Clients can create orders & verify their own payments
router.post(
  '/create-order',
  requireRoles('client', 'firm'),
  paymentController.createOrder
);
router.post(
  '/verify-payment',
  requireRoles('client', 'firm'),
  paymentController.verifyPayment
);

router.post(
  '/verify',
  requireRoles('client', 'firm'),
  paymentController.verifyPayment
);

//  Lawyers, Employees & Admins can list all payments (legal view)
router.get(
  '/history',
  requireRoles('lawyer', 'employee', 'admin'),
  paymentController.listPayments
);

export default router;
