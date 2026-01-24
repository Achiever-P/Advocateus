// src/routes/sign.route.js
// import express from 'express';
// import multer from 'multer';
// import {
//     downloadSignedDocument,
//     getAgreementStatus,
//     sendForSignature
// } from '../controllers/sign.controller.js';
// import { verifyJwt } from "../middlewares/auth.Middleware.js";

// const upload = multer({ dest: 'uploads/' });
// const router = express.Router();

// // 1️⃣ Send for signature
// router.post(
//   '/send',
//   verifyJwt,
//   upload.single('file'),
//   sendForSignature
// );

// // 2️⃣ Check status
// router.get(
//   '/:agreementId/status',
//   verifyJwt,
//   getAgreementStatus
// );

// // 3️⃣ Download signed PDF
// router.get(
//   '/:agreementId/download',
//   verifyJwt,
//   downloadSignedDocument
// );

// export default router;
