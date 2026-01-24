// routes/attorneyRequests.js
import express from 'express';
import {
  requireRoles,
  verifyJwt,
} from '../../middlewares/auth/auth.middleware.js'; // Adjust path as needed
import AppointmentRequest from '../../models/legal/AppointmentRequests.js';
import ClientNotification from '../../models/legal/ClientNotification.js';

const router = express.Router();

// Create a new appointment request (clients can create requests)
router.post(
  '/requests',
  verifyJwt,
  requireRoles('client'),
  async (req, res) => {
    try {
      console.log('=== APPOINTMENT REQUEST DEBUG ===');
      console.log('User from token:', req.user);
      console.log('User role:', req.user.role);
      console.log('Request body:', req.body);

      const { lawyer } = req.body;

      if (!lawyer) {
        return res.status(400).json({ error: 'Lawyer ID is required' });
      }

      // Check if a request already exists for this client-lawyer pair
      const existingRequest = await AppointmentRequest.findOne({
        client: req.user._id,
        lawyer: lawyer,
        status: { $in: ['Pending', 'Accepted'] },
      });

      if (existingRequest) {
        return res.status(400).json({
          error:
            'You already have a pending or accepted request with this lawyer',
        });
      }

      const appointmentRequest = new AppointmentRequest({
        client: req.user._id,
        lawyer: lawyer,
        time: new Date(), // Default to current time, can be updated later
        type: req.body.type || 'Consultation',
        status: 'Pending',
      });

      await appointmentRequest.save();

      // Emit real-time event to the target lawyer's room so their dashboard updates immediately
      try {
        // Build a client display name
        let clientName = 'A client';
        if (req.user) {
          const f = (req.user.firstName || '').trim();
          const l = (req.user.lastName || '').trim();
          if (f || l) clientName = `${f} ${l}`.trim();
          else if (req.user.name?.trim()) clientName = req.user.name.trim();
          else if (req.user.email) clientName = req.user.email;
        }

        const payload = {
          _id: appointmentRequest._id,
          clientName,
          clientEmail: req.user?.email || 'No email',
          time: appointmentRequest.time,
          type: appointmentRequest.type,
          status: appointmentRequest.status,
          createdAt: appointmentRequest.createdAt,
        };
        // Use req.io injected by app.js
        req.io?.to(`lawyer_${lawyer}`).emit('attorney:request:new', payload);
      } catch (emitErr) {
        console.warn('Failed to emit attorney:request:new', emitErr?.message);
      }

      console.log(
        'Appointment request created successfully:',
        appointmentRequest
      );

      res.status(201).json({
        success: true,
        message: 'Appointment request sent successfully',
        request: appointmentRequest,
      });
    } catch (err) {
      console.error('Error creating appointment request:', err);
      res.status(500).json({ error: 'Failed to create appointment request' });
    }
  }
);

// Get all requests for the logged-in attorney
router.get(
  '/requests',
  verifyJwt,
  requireRoles('lawyer', 'employee', 'admin'),
  async (req, res) => {
    try {
      console.log('=== FETCHING ATTORNEY REQUESTS ===');
      console.log('Logged in user:', req.user);
      console.log('User ID:', req.user._id);
      console.log('User role:', req.user.role);

      // First, let's check if there are any appointment requests at all
      const allRequests = await AppointmentRequest.find({})
        .populate('client', 'name email')
        .populate('lawyer', 'firstName lastName email');
      console.log('All appointment requests in database:', allRequests);

      const requests = await AppointmentRequest.find({ lawyer: req.user._id })
        .populate('client', 'name email')
        .sort({ createdAt: -1 });

      console.log('Found requests:', requests);
      console.log('Number of requests:', requests.length);

      const formattedRequests = requests.map((r) => {
        console.log('Processing request:', r);
        console.log('Client object:', r.client);

        // Handle different client data structures
        let clientName = 'Unknown Client';
        if (r.client) {
          if (r.client.name) {
            clientName = r.client.name;
          } else if (r.client.firstName && r.client.lastName) {
            clientName = `${r.client.firstName} ${r.client.lastName}`;
          } else if (r.client.email) {
            clientName = r.client.email;
          }
        }

        return {
          _id: r._id,
          clientName: clientName,
          clientEmail: r.client?.email || 'No email',
          time: r.time,
          type: r.type,
          status: r.status,
        };
      });

      console.log('Formatted requests:', formattedRequests);

      res.json(formattedRequests);
    } catch (err) {
      console.error('Error fetching attorney requests:', err);
      res.status(500).json({ error: 'Failed to fetch requests' });
    }
  }
);

// Accept a request
router.post(
  '/requests/:id/accept',
  verifyJwt,
  requireRoles('lawyer', 'employee', 'admin'),
  async (req, res) => {
    try {
      const request = await AppointmentRequest.findOneAndUpdate(
        { _id: req.params.id, lawyer: req.user._id },
        { status: 'Accepted' },
        { new: true }
      )
        .populate('client', 'name email')
        .populate('lawyer', 'firstName lastName email name');

      if (!request) return res.status(404).json({ error: 'Request not found' });

      console.log('=== NOTIFICATION DEBUG ===');
      console.log('Request lawyer object:', request.lawyer);
      console.log('Request lawyer firstName:', request.lawyer?.firstName);
      console.log('Request lawyer lastName:', request.lawyer?.lastName);
      console.log('Request lawyer name:', request.lawyer?.name);
      console.log('Request lawyer email:', request.lawyer?.email);
      console.log(
        'Request lawyer firstName type:',
        typeof request.lawyer?.firstName
      );
      console.log(
        'Request lawyer lastName type:',
        typeof request.lawyer?.lastName
      );
      console.log(
        'Request lawyer firstName length:',
        request.lawyer?.firstName?.length
      );
      console.log(
        'Request lawyer lastName length:',
        request.lawyer?.lastName?.length
      );

      // Improved lawyer name logic
      let lawyerName = 'the lawyer';
      if (request.lawyer) {
        // Try firstName + lastName first
        const firstName = request.lawyer.firstName?.trim();
        const lastName = request.lawyer.lastName?.trim();
        console.log('Trimmed firstName:', firstName);
        console.log('Trimmed lastName:', lastName);
        console.log('firstName truthy check:', !!firstName);
        console.log('lastName truthy check:', !!lastName);

        if (firstName || lastName) {
          lawyerName = `${firstName || ''} ${lastName || ''}`.trim();
          console.log('Using firstName + lastName:', lawyerName);
        }
        // If no firstName/lastName, try the name field
        else if (request.lawyer.name?.trim()) {
          lawyerName = request.lawyer.name.trim();
          console.log('Using name field:', lawyerName);
        }
        // If no name, use email
        else if (request.lawyer.email) {
          lawyerName = request.lawyer.email;
          console.log('Using email as fallback:', lawyerName);
        }
      } else {
        console.log('Lawyer not populated, fetching separately...');
        // If lawyer is not populated, fetch it separately
        try {
          const User = (await import('../../models/user.js')).default;
          const lawyer = await User.findById(req.user._id).select(
            'firstName lastName email name'
          );
          console.log('Fetched lawyer separately:', lawyer);
          if (lawyer) {
            const firstName = lawyer.firstName?.trim();
            const lastName = lawyer.lastName?.trim();
            if (firstName || lastName) {
              lawyerName = `${firstName || ''} ${lastName || ''}`.trim();
            } else if (lawyer.name?.trim()) {
              lawyerName = lawyer.name.trim();
            } else if (lawyer.email) {
              lawyerName = lawyer.email;
            }
          }
        } catch (fetchErr) {
          console.error('Error fetching lawyer separately:', fetchErr);
        }
      }

      console.log('Final lawyer name for notification:', lawyerName);

      const notification = new ClientNotification({
        client: request.client._id,
        title: 'Appointment Request Accepted',
        message: `Your appointment request with ${lawyerName} has been accepted.`,
        type: 'appointment_request',
        appointmentRequest: request._id,
      });
      await notification.save();

      res.json({ success: true, status: request.status });
    } catch (err) {
      console.error('Error accepting request:', err);
      res.status(500).json({ error: 'Failed to update request' });
    }
  }
);

// Reject a request
router.post(
  '/requests/:id/reject',
  verifyJwt,
  requireRoles('lawyer', 'employee', 'admin'),
  async (req, res) => {
    try {
      const request = await AppointmentRequest.findOneAndUpdate(
        { _id: req.params.id, lawyer: req.user._id },
        { status: 'Rejected' },
        { new: true }
      )
        .populate('client', 'name email')
        .populate('lawyer', 'firstName lastName email name');

      if (!request) return res.status(404).json({ error: 'Request not found' });

      console.log('=== NOTIFICATION DEBUG ===');
      console.log('Request lawyer object:', request.lawyer);
      console.log('Request lawyer firstName:', request.lawyer?.firstName);
      console.log('Request lawyer lastName:', request.lawyer?.lastName);
      console.log('Request lawyer name:', request.lawyer?.name);
      console.log('Request lawyer email:', request.lawyer?.email);

      // Improved lawyer name logic
      let lawyerName = 'the lawyer';
      if (request.lawyer) {
        // Try firstName + lastName first
        const firstName = request.lawyer.firstName?.trim();
        const lastName = request.lawyer.lastName?.trim();
        if (firstName || lastName) {
          lawyerName = `${firstName || ''} ${lastName || ''}`.trim();
        }
        // If no firstName/lastName, try the name field
        else if (request.lawyer.name?.trim()) {
          lawyerName = request.lawyer.name.trim();
        }
        // If no name, use email
        else if (request.lawyer.email) {
          lawyerName = request.lawyer.email;
        }
      } else {
        // If lawyer is not populated, fetch it separately
        try {
          const User = (await import('../../models/user.js')).default;
          const lawyer = await User.findById(req.user._id).select(
            'firstName lastName email name'
          );
          console.log('Fetched lawyer separately:', lawyer);
          if (lawyer) {
            const firstName = lawyer.firstName?.trim();
            const lastName = lawyer.lastName?.trim();
            if (firstName || lastName) {
              lawyerName = `${firstName || ''} ${lastName || ''}`.trim();
            } else if (lawyer.name?.trim()) {
              lawyerName = lawyer.name.trim();
            } else if (lawyer.email) {
              lawyerName = lawyer.email;
            }
          }
        } catch (fetchErr) {
          console.error('Error fetching lawyer separately:', fetchErr);
        }
      }

      console.log('Final lawyer name for notification:', lawyerName);

      const notification = new ClientNotification({
        client: request.client._id,
        title: 'Appointment Request Rejected',
        message: `Your appointment request with ${lawyerName} has been rejected.`,
        type: 'appointment_request',
        appointmentRequest: request._id,
      });
      await notification.save();

      res.json({ success: true, status: request.status });
    } catch (err) {
      console.error('Error rejecting request:', err);
      res.status(500).json({ error: 'Failed to update request' });
    }
  }
);

export default router;
