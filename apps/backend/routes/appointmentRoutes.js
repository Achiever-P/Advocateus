import express from 'express';
import {
  acceptAppointment,
  declineAppointment,
  getAppointmentById,
  getAppointmentsForClient,
  getAppointmentsForLawyer,
  updateAppointmentStatus,
} from '../controllers/appointmentController.js';
import { bookAppointment } from '../controllers/client/lawyerController.js';
import {
  getAvailability,
  setAvailability,
} from '../controllers/legal/availabilitycontroller.js'; // ✅ Consistent casing
import {
  requireRoles,
  verifyJwt,
} from '../middlewares/auth/auth.middleware.js';
// import {
//   getPendingAppointments,
//   acceptAppointment,
//   declineAppointment,
// } from "../controllers/legal/appointmentStatusController.js";
// ✅ You may need this if you were using it in `stashed`

const router = express.Router();
router.use(verifyJwt);

router.get(
  '/lawyer',
  requireRoles('firm', 'admin', 'lawyer', 'employee'),
  getAppointmentsForLawyer
);
router.get('/client', requireRoles('client'), getAppointmentsForClient);

//seeing  availability
router.get(
  '/:lawyerId',
  requireRoles('client', 'lawyer', 'admin', 'firm', 'employee'),
  getAvailability
);

//setting availability
router.post(
  '/lawyer',
  requireRoles('lawyer', 'admin', 'employee'),
  setAvailability
);

// Clients can book a new appointment
//
// router.post("/book", bookAppointment);

// // Check availability
// router.get("/availability/:lawyerId", getAvailability);

// // Lawyers & Admins: view all appointments for themselves
// router.get("/lawyer", getAppointmentsForLawyer);

// // Clients: view their own appointments
// router.get("/client", getAppointmentsForClient);

// // Anyone with a valid session (and matching role) can fetch details by ID
// router.get("/:appointmentId", getAppointmentById);

// // Cancel or reschedule (client, lawyer or admin)
// router.patch("/:appointmentId", updateAppointmentStatus);
// =======
router.post(
  '/book',
  requireRoles('client', 'firm', 'admin', 'employee', 'lawyer'),
  bookAppointment
);

// Get lawyer's availability
router.get(
  '/availability/:lawyerId',
  requireRoles('client', 'firm', 'admin', 'employee'),
  getAvailability
);

// Lawyers & Admins: view their appointments

// Clients: view their appointments

// Anyone: fetch appointment by ID
router.get(
  '/:appointmentId',
  requireRoles('client', 'admin', 'firm', 'attorney', 'employee'),
  getAppointmentById
);

// Reschedule or cancel
router.patch(
  '/:appointmentId',
  requireRoles('client'),
  updateAppointmentStatus
);

//router.get('/pending',requireRoles('admin','lawyer') ,getPendingAppointments);

router.put('/:id/accept', requireRoles('lawyer'), acceptAppointment);

router.put('/:id/decline', requireRoles('lawyer'), declineAppointment);
// >>>>>>> main

export default router;
