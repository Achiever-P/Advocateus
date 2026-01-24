// ---- Imports ----
import './models/user/Employee.js';

import dotenv from 'dotenv';
import jwt from 'jsonwebtoken';
import path from 'path';
import { fileURLToPath } from 'url';
import User from './models/user.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

if (process.env.NODE_ENV !== 'production') {
  const __filename = fileURLToPath(import.meta.url);
  const __dirname = path.dirname(__filename);
  dotenv.config({ path: path.resolve(__dirname, '../../.env') });
}

import axios from 'axios';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import csrf from 'csurf';
import express from 'express';
import fs from 'fs';
import helmet from 'helmet';
import http from 'http';
import { Server as SocketServer } from 'socket.io';

import CalendarEvent from './models/client/CalendarEvent.js';
import Notification from './models/legal/Notification.js';
import socketRcsHandler from './services/legal/socketRcsHandler.js';
import onlineLawyers from './utils/legal/onlineLawyers.js';

// ---- Routes ----
import {
  default as appointmentRoutesV1,
  default as availabilityRoutesV1,
} from './routes/appointmentRoutes.js';
import authRoutesV1 from './routes/auth.js';
import calendarRoutesV1 from './routes/calendarEventRoutes.js';
import causeListRoutes from './routes/causelistRoutes.js';
import onlyclientroute from './routes/client/clientRoutes.js';
import invoiceRoutesV1 from './routes/invoice.js';
import lawyerRoutesV1 from './routes/legal/Lawyer.js';
import attachmentRoutes from './routes/legal/attachmentRoutes.js';
import attorneyRequestsRouter from './routes/legal/attorneyRequests.js';
import CartRouter from './routes/legal/cart.router.js';
import caseRoutes from './routes/legal/caseRoutes.js';
import clientDocumentRoutes from './routes/legal/clientDocuments.js';
import clientRoutes from './routes/legal/clientRoutes.js';
import compressRouter from './routes/legal/compress.route.js';
import convertRouter from './routes/legal/convert.routes.js';
import documentRoutesV1 from './routes/legal/document.routes.js';
import employeeRoutes from './routes/legal/employeeRoutes.js';
import firmStatsRoutes from './routes/legal/firmStatsRoutes.js';
import genRouter from './routes/legal/gen.routes.js';
import imageRoutes from './routes/legal/image.routes.js';
import lawFirmRoutes from './routes/legal/lawFirmRoutes.js';
import mergePDFHandler from './routes/legal/merge.route.js';
import splitPDFHandler from './routes/legal/split.route.js';
import timeRoutes from './routes/legal/timeRoutes.js';
import userRoutes from './routes/legal/userRoutes.js';
import versionRoutes from './routes/legal/Version.routes.js';
import videoRoutes from './routes/legal/video.routes.js';
import paymentRoutesV1 from './routes/paymentRoutes.js';
import whatsappRoutes from './routes/whatsappRoutes.js';

import inviteemployeeRoutes from './routes/inviteemployeeRoutes.js';
import chatRoutes from './routes/legal/chat.routes.js';
import messageRoutes from './routes/legal/messageRoutes.js';
import taskRoutes from './routes/taskRoutes.js';
import supportRoutes from './routes/supportRoutes.js';
import feedbackRoutes from './routes/feedbackRoutes.js';

// Client routes
import appointments from './routes/appointmentRoutes.js';
import calendarOAuthRoutes from './routes/calendar.routes.js';
import calendarEventRoutes from './routes/calendarEventRoutes.js';
import authRoutes from './routes/client/authRoutes.js';
import coeditRouter from './routes/client/coedit.js';
import documentsRouter from './routes/client/documents.js';
import foldersRouter from './routes/client/folders.js';
import lawyers from './routes/client/lawyerRoutes.js';
import notificationsRouter from './routes/client/notifications.js';
import rulesRouter from './routes/client/rules.js';
import shareableLinks from './routes/client/ShareableLinks.js';
import invoiceRoutes from './routes/invoice.js';

// Other
import phoneVerificationRoutes from './routes/phoneVerificationRoutes.js';
import { metricsMiddleware, metricsRouter } from './metrics.js';

// ---- App Initialization ----
const app = express();
const PORT = process.env.PORT || 5001;

// ---- Middleware ----
app.use(metricsMiddleware);
app.use('/metrics', metricsRouter);

app.use((req, res, next) => {
  console.log(`[GLOBAL LOGGER] ${req.method} ${req.originalUrl}`);
  next();
});

// CORS setup
const ALLOWED_ORIGINS = process.env.CORS_ORIGINS
  ? process.env.CORS_ORIGINS.split(',').map((o) => o.trim())
  : [
      process.env.NODE_ENV === 'production'
        ? process.env.FRONTEND_URL
        : 'http://localhost:3000',
    ];

app.use(
  cors({
    origin: (origin, callback) => {
      if (
        !origin ||
        ALLOWED_ORIGINS.includes(origin) ||
        origin.startsWith('http://localhost')
      ) {
        return callback(null, true);
      }
      return callback(new Error('Not allowed by CORS'));
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: [
      'Content-Type',
      'Authorization',
      'X-CSRF-Token',
      'X-Requested-With',
      'Accept',
      'X-Timezone',
      'x-timezone',
    ],
  })
);

// CSRF
const csrfProtection = csrf({
  cookie: { httpOnly: true, secure: false, sameSite: 'lax' },
});

app.use((req, res, next) => {
  if (req.path.includes('respond')) {
    console.log('DEBUG: cookies:', req.cookies);
    console.log('DEBUG: x-csrf-token:', req.headers['x-csrf-token']);
  }
  next();
});

app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
    crossOriginOpenerPolicy: { policy: 'unsafe-none' },
  })
);
app.use(cookieParser());
app.use(express.json({ limit: '16kb' }));
app.use(express.urlencoded({ extended: true, limit: '16kb' }));
app.use(express.static(path.join(process.cwd(), 'public')));

const csrfExcludedRoutes = [
  '/api/auth/login',
  '/api/auth/register',
  '/api/auth/refresh-token',
  '/api/auth/forgot-password',
  '/api/auth/reset-password',
  '/api/v1/users/me',
  '/api/v1/appointments/client',
  '/api/v1/cases/my',
  '/api/v1/attorney/requests',
  '/api/v1/auth/google',
  '/api/v1/auth/google/login',
  '/api/calendar/google/auth',
  '/api/calendar/google/callback',
  '/api/lawyers',
  '/api/lawyers/',
  '/socket.io',
];

app.use((req, res, next) => {
  if (csrfExcludedRoutes.some((r) => req.path.startsWith(r))) {
    return next();
  }
  // csrfProtection(req, res, next); // disabled for debugging
  next();
});

app.get('/api/csrf-token', csrfProtection, (req, res) => {
  res.json({ csrfToken: req.csrfToken() });
});

app.get('/', (req, res) => res.send('Welcome to AdvocateUS API'));

// ---- HTTP & Socket.IO ----
const server = http.createServer(app);
const io = new SocketServer(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST', 'PATCH', 'DELETE'],
    credentials: true,
  },
  path: '/socket.io',
});

// ... (Socket middleware & events unchanged)
io.use(async (socket, next) => {
  console.log('🔍 Socket connection attempt - socket.id:', socket.id);
  console.log('🔍 Socket handshake auth:', socket.handshake.auth);
  console.log('🔍 JWT_SECRET exists:', !!process.env.JWT_SECRET);
  console.log(
    '🔍 JWT_SECRET length:',
    process.env.JWT_SECRET ? process.env.JWT_SECRET.length : 0
  );
  console.log(
    '🔍 JWT_SECRET first 10 chars:',
    process.env.JWT_SECRET
      ? process.env.JWT_SECRET.substring(0, 10) + '...'
      : 'undefined'
  );

  try {
    const token = socket.handshake.auth.token;
    if (!token) {
      console.log('❌ No token provided');
      return next(new Error('Authentication token required'));
    }

    console.log('🔍 Token received:', token.substring(0, 20) + '...');
    console.log('🔍 Token length:', token.length);
    console.log(
      '🔍 Token structure check - contains dots:',
      token.split('.').length === 3
    );

    // Verify JWT token
    console.log('🔍 Attempting JWT verification...');
    console.log(
      '🔍 Using JWT_SECRET:',
      process.env.JWT_SECRET ? 'Secret is set' : 'Secret is NOT set'
    );

    let payload;
    try {
      payload = jwt.verify(token, process.env.JWT_SECRET);
      console.log('🔍 JWT verification successful, payload:', payload);
    } catch (jwtError) {
      console.error('❌ JWT verification failed:', jwtError.message);
      console.error('❌ JWT error name:', jwtError.name);
      console.error('❌ JWT error stack:', jwtError.stack);
      return next(new Error('JWT verification failed: ' + jwtError.message));
    }

    // Get user from database
    console.log('🔍 Looking for user with _id:', payload._id);
    const user = await User.findById(payload._id)
      .select('-password -refreshToken')
      .lean();

    if (!user) {
      console.log('❌ User not found in database');
      return next(new Error('User not found'));
    }

    console.log('🔍 User found:', {
      _id: user._id,
      email: user.email,
      role: user.role,
    });

    // Attach user to socket
    socket.user = user;
    console.log(
      '✅ Socket authenticated for user:',
      user._id,
      'role:',
      user.role
    );
    next();
  } catch (error) {
    console.error('❌ Socket authentication failed:', error.message);
    console.error('❌ Error stack:', error.stack);
    return next(new Error('Authentication failed'));
  }
});

app.use((req, res, next) => {
  req.io = io;
  next();
});

const socketToLawyer = new Map();
const socketToEmployee = new Map();
io.on('connection', (socket) => {
  console.log('✅ Socket connected:', socket.id);
  console.log('🔍 Socket user:', socket.user);

  socket.on('lawyerOnline', (lawyerId) => {
    if (lawyerId) {
      onlineLawyers.add(lawyerId);
      socketToLawyer.set(socket.id, lawyerId);
      io.emit('lawyerStatusChanged', { lawyerId, status: 'online' });
    }
  });

  socket.on('lawyerOffline', (lawyerId) => {
    if (lawyerId) {
      onlineLawyers.delete(lawyerId);
      for (const [sid, lid] of socketToLawyer.entries()) {
        if (lid === lawyerId) socketToLawyer.delete(sid);
      }
      io.emit('lawyerStatusChanged', { lawyerId, status: 'offline' });
    }
  });

  // Add employee online/offline events
  socket.on('employeeOnline', (employeeId) => {
    console.log('🔍 employeeOnline event received:', employeeId);
    if (employeeId) {
      onlineLawyers.add(employeeId); // Reuse the same Set for employees
      socketToEmployee.set(socket.id, employeeId);
      console.log('✅ Employee marked as online:', employeeId);
      io.emit('employeeStatusChanged', { employeeId, status: 'online' });
    }
  });

  socket.on('employeeOffline', (employeeId) => {
    if (employeeId) {
      onlineLawyers.delete(employeeId); // Reuse the same Set for employees
      for (const [sid, eid] of socketToEmployee.entries()) {
        if (eid === employeeId) socketToEmployee.delete(sid);
      }
      io.emit('employeeStatusChanged', { employeeId, status: 'offline' });
    }
  });

  socket.on('joinLawyerRoom', (id) => socket.join(`lawyer_${id}`));
  socket.on('leaveLawyerRoom', (id) => socket.leave(`lawyer_${id}`));

  // Add employee room events
  socket.on('joinEmployeeRoom', (id) => socket.join(`employee_${id}`));
  socket.on('leaveEmployeeRoom', (id) => socket.leave(`employee_${id}`));

  // Auto-join user-specific room if authenticated
  try {
    if (socket.user?._id) {
      const uid = String(socket.user._id);
      socket.join(`employee_${uid}`);
      socket.join(`lawyer_${uid}`);
    }
  } catch (e) {
    console.warn('Failed to auto-join rooms:', e?.message);
  }

  socket.on('createEvent', async (data) => {
    try {
      const EventModel = (await import('./models/modal.Event.js')).default;
      const event = new EventModel(data);
      await event.save();
      socket.emit('eventCreated', { success: true, event });
    } catch (err) {
      socket.emit('eventCreated', { success: false, error: err.message });
    }
  });

  socket.on('joinDoc', (docId) => socket.join(docId));
  socket.on('leaveDoc', (docId) => socket.leave(docId));

  socket.on('disconnect', () => {
    const lawyerId = socketToLawyer.get(socket.id);
    const employeeId = socketToEmployee.get(socket.id);

    if (lawyerId) {
      onlineLawyers.delete(lawyerId);
      socketToLawyer.delete(socket.id);
      io.emit('lawyerStatusChanged', { lawyerId, status: 'offline' });
    }

    if (employeeId) {
      onlineLawyers.delete(employeeId);
      socketToEmployee.delete(socket.id);
      io.emit('employeeStatusChanged', { employeeId, status: 'offline' });
    }

    console.log('Socket disconnected:', socket.id);
  });

  socketRcsHandler(io, socket);
});

// Reminder scheduler: every minute, emit notifications 10 minutes before event start
async function runReminderSweep() {
  try {
    const now = new Date();
    const in10min = new Date(now.getTime() + 10 * 60 * 1000);

    // Window: events starting between 10:00 and 11:00 minutes from now to avoid double fire
    const in11min = new Date(now.getTime() + 11 * 60 * 1000);

    const dueEvents = await CalendarEvent.find({
      startTime: { $gte: in10min, $lt: in11min },
      reminder10Sent: { $ne: true },
    }).lean();

    for (const ev of dueEvents) {
      try {
        const title = `Reminder: ${ev.title}`;
        const msg = `Your event starts at ${new Date(
          ev.startTime
        ).toLocaleTimeString()}`;

        // Persist as Notification (target by lawyerId = user_id)
        const notif = await Notification.create({
          lawyerId: ev.user_id,
          firmId: ev.firmId || undefined,
          title,
          message: msg,
          type: 'reminder',
          status: 'pending',
          sentAt: new Date(),
        });

        // Emit to both employee_ and lawyer_ rooms for that user id
        const uid = String(ev.user_id);
        io.to(`employee_${uid}`).emit('calendar:reminder', {
          ...notif.toObject(),
          event: ev,
        });
        io.to(`lawyer_${uid}`).emit('calendar:reminder', {
          ...notif.toObject(),
          event: ev,
        });

        // Mark as sent
        await CalendarEvent.updateOne(
          { _id: ev._id },
          { $set: { reminder10Sent: true } }
        );
      } catch (inner) {
        console.warn('Reminder send failed for event', ev?._id, inner?.message);
      }
    }
  } catch (err) {
    console.warn('Reminder sweep error:', err?.message);
  }
}

setInterval(runReminderSweep, 60 * 1000);

// ---- Routes ----
app.use('/api/v1/calendar', calendarRoutesV1);
app.use('/api/v1/client-docs', clientDocumentRoutes);
app.use('/api/v1/clients', clientRoutes);
app.use('/api/v1/videos', videoRoutes);
app.use('/api/v1/image', imageRoutes);
app.use('/api/v1/documents', documentRoutesV1);
app.use('/api/v1/convert', convertRouter);
app.use('/api/v1/merge', mergePDFHandler);
app.use('/api/v1/compress', compressRouter);
app.use('/api/v1/split', splitPDFHandler);
app.use('/api/v1/gen', genRouter);
app.use('/api/v1/documentGeneration', genRouter);
app.use('/api/v1/invoices', invoiceRoutesV1);
app.use('/api/v1/documents/version', versionRoutes);
app.use('/api/v1/appointments', appointmentRoutesV1);
app.use('/api/v1/attachments', attachmentRoutes);
app.use('/api/v1/auth', authRoutesV1);
app.use('/api/v1/lawyers', lawyerRoutesV1);
app.use('/api/v1/causelists', causeListRoutes);
app.use('/api/v1/cases', caseRoutes);
app.use('/api/v1/cart', CartRouter);
app.use('/api/v1/payment', paymentRoutesV1);
app.use('/api/v1/time', timeRoutes);
app.use('/api/v1/availability', availabilityRoutesV1);
app.use('/api/v1/whatsapp', whatsappRoutes);
app.use('/api/v1/lawfirms', lawFirmRoutes);
app.use('/api/v1', firmStatsRoutes);
app.use('/api/v1/employees', employeeRoutes);
app.use('/api/v1/chat', chatRoutes);
app.use('/api/v1/users', userRoutes);
app.use('/api/v1/messages', messageRoutes);
app.use('/api/v1/tasks', taskRoutes);
app.use('/api/v1', inviteemployeeRoutes);
app.use('/api/v1/attorney', attorneyRequestsRouter);
app.use('/api/phone', phoneVerificationRoutes);
app.use('/api/support', supportRoutes);
app.use('/api/feedback', feedbackRoutes);

// Client routes
app.use('/uploads', express.static(path.join(process.cwd(), 'uploads')));
app.use('/api/invoices', invoiceRoutes);
app.use('/api/clients', onlyclientroute);
app.use('/api/auth', authRoutes);
app.use('/api/appointments', appointments);
app.use('/api/lawyers', lawyers);
app.use('/api/calendarevent', calendarEventRoutes);
app.use('/api/documents', documentsRouter);
app.use('/api/folders', foldersRouter);
app.use('/api/notifications', notificationsRouter);
app.use('/api/rules', rulesRouter);
app.use('/api', shareableLinks);
// Mount Google Calendar OAuth handshake
app.use('/api/calendar', calendarOAuthRoutes);
app.use('/api/documents/coedit', coeditRouter);

// Chatbot route
app.post('/api/chatbot/query', async (req, res) => {
  const { query } = req.body;
  if (!query) return res.status(400).json({ error: 'Missing "query"' });
  try {
    const { data } = await axios.post(
      'https://openrouter.ai/api/v1/chat/completions',
      {
        model: 'openrouter/auto',
        messages: [{ role: 'user', content: query }],
        max_tokens: 150,
      },
      {
        headers: {
          Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
          'Content-Type': 'application/json',
          'HTTP-Referer': process.env.FRONTEND_URL || 'http://localhost:3000/',
          'X-Title': 'YourKicks Chatbot',
        },
      }
    );
    res.json({ reply: data.choices[0].message.content });
  } catch (err) {
    console.error('Chatbot Error:', err.response?.data || err.message);
    res.status(500).json({ error: 'Chatbot API failure' });
  }
});

// Serve frontend
if (process.env.NODE_ENV === 'production') {
  const frontendPath = path.join(process.cwd(), 'frontend', 'build');
  app.use(express.static(frontendPath));

  app.get(/.*/, (req, res) => {
    const indexFile = path.join(frontendPath, 'index.html');
    if (fs.existsSync(indexFile)) {
      res.sendFile(indexFile);
    } else {
      res.status(404).send('React build not found.');
    }
  });
}

// ---- Global error handler ----
app.use((err, req, res, next) => {
  console.error('[GLOBAL ERROR HANDLER]', {
    message: err.message,
    status: err.statusCode || err.status || 500,
    stack: err.stack,
  });
  const status = err.statusCode || err.status || 500;
  res.status(status).json({
    success: false,
    message: err.message || 'Internal server error',
  });
});

// ---- Export ----
export { io, server };
