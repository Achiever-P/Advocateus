// src/controllers/split.controller.js

import {
  MimeType,
  PDFServices,
  SDKError,
  ServicePrincipalCredentials,
  SplitPDFJob,
  SplitPDFParams,
  SplitPDFResult,
} from '@adobe/pdfservices-node-sdk';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { uploadToS3 } from '../../middlewares/uploadS3.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const splitPDFHandler = async (req, res) => {
  try {
    const file = req.file;
    if (!file) {
      return res
        .status(400)
        .json({ error: 'No PDF file uploaded for splitting.' });
    }
    console.log(`📄 Splitting file: ${file.originalname}`);

    // 1) Credentials
    const credentials = new ServicePrincipalCredentials({
      clientId: process.env.ADOBE_CLIENT_ID,
      clientSecret: process.env.ADOBE_CLIENT_SECRET,
    });

    // 2) SDK instance
    const pdfServices = new PDFServices({ credentials, httpTimeout: 30000 });

    // 3) Upload
    console.log('📤 Uploading to Adobe…');
    const inputAsset = await pdfServices.upload({
      readStream: fs.createReadStream(file.path),
      mimeType: MimeType.PDF,
    });
    console.log('✅ Uploaded');

    // 4) Split parameters: one page per output
    const splitParams = new SplitPDFParams({
      pageCount: 1,
    });

    // 5) Submit job
    const splitJob = new SplitPDFJob({ inputAsset, params: splitParams });
    console.log('🔄 Submitting split job…');
    const pollingURL = await pdfServices.submit({ job: splitJob });
    console.log('📍 Job URL:', pollingURL);

    // 6) Poll
    console.log('⏳ Waiting for split to complete…');
    const splitResult = await pdfServices.getJobResult({
      pollingURL,
      resultType: SplitPDFResult,
    });

    // 7) Download parts, upload to S3
    const outputDir = path.join(__dirname, '../../outputs');
    if (!fs.existsSync(outputDir)) fs.mkdirSync(outputDir, { recursive: true });

    const fileLinks = [];
    for (let i = 0; i < splitResult.result.assets.length; i++) {
      const asset = splitResult.result.assets[i];
      console.log(`📥 Downloading part ${i + 1}…`);
      const { readStream } = await pdfServices.getContent({ asset });
      const outputName = `split-${Date.now()}-part${i + 1}.pdf`;
      const outputPath = path.join(outputDir, outputName);

      await new Promise((resolve, reject) => {
        const ws = fs.createWriteStream(outputPath);
        readStream.pipe(ws);
        ws.on('finish', resolve);
        ws.on('error', reject);
      });
      console.log(`✅ Saved: ${outputPath}`);

      const url = await uploadToS3(outputPath, outputName);
      fileLinks.push({ part: i + 1, url });
      fs.unlinkSync(outputPath);
    }

    // 8) Cleanup
    fs.unlinkSync(file.path);

    // 9) Respond
    return res.json({
      message: 'PDF split successfully',
      files: fileLinks,
    });
  } catch (err) {
    console.error('❌ PDF Split Error:', err);
    if (req.file?.path) fs.unlinkSync(req.file.path);
    if (err instanceof SDKError) {
      return res
        .status(500)
        .json({ error: 'Adobe SDK Error', details: err.message });
    }
    return res
      .status(500)
      .json({ error: 'PDF split failed', details: err.message });
  }
};
