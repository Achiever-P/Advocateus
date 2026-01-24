// src/controllers/compress.controller.js

import {
  CompressPDFJob,
  CompressPDFParams,
  CompressPDFResult,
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

export const compressPDFHandler = async (req, res) => {
  try {
    const file = req.file;
    if (!file) {
      return res.status(400).json({ error: 'No PDF file uploaded.' });
    }
    console.log(`📄 Compressing file: ${file.originalname}`);

    // --- 1) Credentials via the classic constructor
    const credentials = new ServicePrincipalCredentials({
      clientId: process.env.ADOBE_CLIENT_ID,
      clientSecret: process.env.ADOBE_CLIENT_SECRET,
    });

    // --- 2) SDK instance
    const pdfServices = new PDFServices({
      credentials,
      httpTimeout: 30000,
    });

    // --- 3) Upload
    const inputAsset = await pdfServices.upload({
      readStream: fs.createReadStream(file.path),
      mimeType: 'application/pdf',
    });
    console.log('✅ Uploaded to Adobe');

    // --- 4) Params
    const compressParams = new CompressPDFParams({
      compressionLevel: 'MEDIUM',
    });

    // --- 5) Job submit
    const compressJob = new CompressPDFJob({
      inputAsset,
      params: compressParams,
    });
    console.log('🔄 Submitting compression job...');
    const jobLocation = await pdfServices.submit({ job: compressJob });
    console.log('📍 Job URL:', jobLocation);

    // --- 6) Poll for result using the object signature
    console.log('⏳ Waiting for completion...');
    const pdfServicesResponse = await pdfServices.getJobResult({
      pollingURL: jobLocation,
      resultType: CompressPDFResult,
    });

    // --- 7) Download result
    const resultAsset = pdfServicesResponse.result.asset;
    const streamAsset = await pdfServices.getContent({ asset: resultAsset });

    // --- 8) Write to disk
    const timestamp = Date.now();
    const outputDir = path.join(__dirname, '../../outputs');
    if (!fs.existsSync(outputDir)) fs.mkdirSync(outputDir, { recursive: true });
    const outputName = `compressed-${timestamp}.pdf`;
    const outputPath = path.join(outputDir, outputName);
    await new Promise((resolve, reject) => {
      const ws = fs.createWriteStream(outputPath);
      streamAsset.readStream.pipe(ws);
      ws.on('finish', resolve);
      ws.on('error', reject);
    });
    console.log(`✅ Compressed file saved: ${outputPath}`);

    // --- 9) Upload to S3 & cleanup
    const s3Url = await uploadToS3(outputPath, outputName);
    fs.unlinkSync(file.path);
    fs.unlinkSync(outputPath);

    return res.json({ message: 'Compression successful', url: s3Url });
  } catch (err) {
    console.error('❌ Compression Error:', err);
    if (req.file?.path) fs.unlinkSync(req.file.path);
    if (err instanceof SDKError) {
      return res
        .status(500)
        .json({ error: 'Adobe SDK Error', details: err.message });
    }
    return res
      .status(500)
      .json({ error: 'Compression failed', details: err.message });
  }
};
