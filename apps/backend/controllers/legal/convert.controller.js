// src/controllers/convert.controller.js

import {
  CreatePDFJob,
  CreatePDFResult,
  MimeType,
  PDFServices,
  SDKError,
  ServicePrincipalCredentials,
} from '@adobe/pdfservices-node-sdk';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { uploadToS3 } from '../../middlewares/uploadS3.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const convertToPDF = async (req, res) => {
  try {
    const file = req.file;
    if (!file) {
      return res
        .status(400)
        .json({ error: 'No file uploaded for conversion.' });
    }
    console.log(`📄 Converting "${file.originalname}" to PDF`);

    // 1) Credentials
    const credentials = new ServicePrincipalCredentials({
      clientId: process.env.ADOBE_CLIENT_ID,
      clientSecret: process.env.ADOBE_CLIENT_SECRET,
    });

    // 2) SDK instance
    const pdfServices = new PDFServices({
      credentials,
      httpTimeout: 30000,
    });

    // 3) Upload the source file
    console.log('📤 Uploading source to Adobe…');
    const inputAsset = await pdfServices.upload({
      readStream: fs.createReadStream(file.path),
      mimeType:
        file.mimetype ===
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
          ? MimeType.DOCX
          : file.mimetype ===
              'application/vnd.openxmlformats-officedocument.presentationml.presentation'
            ? MimeType.PPTX
            : file.mimetype ===
                'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
              ? MimeType.XLSX
              : MimeType.PDF,
    });
    console.log('✅ Upload complete');

    // 4) Create the job, passing inputAsset directly
    const createJob = new CreatePDFJob({ inputAsset });
    console.log('🔄 Submitting convert-to-PDF job…');
    const pollingURL = await pdfServices.submit({ job: createJob });
    console.log('📍 Job URL:', pollingURL);

    // 5) Poll for completion
    console.log('⏳ Waiting for conversion to finish…');
    const result = await pdfServices.getJobResult({
      pollingURL,
      resultType: CreatePDFResult,
    });

    // 6) Download the PDF
    const streamAsset = await pdfServices.getContent({
      asset: result.result.asset,
    });

    // 7) Write to disk
    const timestamp = Date.now();
    const outputDir = path.join(__dirname, '../../outputs');
    if (!fs.existsSync(outputDir)) fs.mkdirSync(outputDir, { recursive: true });
    const outputName = `converted-${timestamp}.pdf`;
    const outputPath = path.join(outputDir, outputName);

    await new Promise((resolve, reject) => {
      const ws = fs.createWriteStream(outputPath);
      streamAsset.readStream.pipe(ws);
      ws.on('finish', resolve);
      ws.on('error', reject);
    });
    console.log(`✅ Converted PDF saved: ${outputPath}`);

    // 8) (Optional) Upload to S3 & clean up
    const s3Url = await uploadToS3(outputPath, outputName);
    console.log(`📦 Uploaded to S3: ${s3Url}`);

    fs.unlinkSync(file.path);
    fs.unlinkSync(outputPath);

    // 9) Respond
    return res.json({ message: 'Conversion successful', url: s3Url });
  } catch (err) {
    console.error('❌ PDF Conversion Error:', err);
    if (req.file?.path) fs.unlinkSync(req.file.path);

    if (err instanceof SDKError) {
      return res
        .status(500)
        .json({ error: 'Adobe SDK Error', details: err.message });
    }
    return res
      .status(500)
      .json({ error: 'PDF conversion failed', details: err.message });
  }
};
