// src/controllers/gen.controller.js

import {
  DocumentMergeJob,
  DocumentMergeParams,
  DocumentMergeResult,
  MimeType, // ← ensure MimeType is imported
  OutputFormat, // ← ensure OutputFormat is imported
  PDFServices,
  SDKError,
  ServicePrincipalCredentials,
} from '@adobe/pdfservices-node-sdk';

import fs from 'fs';
import path from 'path';
import { PassThrough } from 'stream';
import { uploadToS3 } from '../../middlewares/uploadS3.js';

export const generateDocumentHandler = async (req, res) => {
  try {
    // 1️⃣ Validate input
    const template = req.file;
    const dataJson = req.body.data;
    if (!template) {
      return res.status(400).json({ error: 'No template file uploaded.' });
    }
    if (!dataJson) {
      return res
        .status(400)
        .json({ error: 'No merge data provided in "data" field.' });
    }

    let mergeData;
    try {
      mergeData = JSON.parse(dataJson);
    } catch {
      return res.status(400).json({ error: 'Invalid JSON in "data" field.' });
    }

    console.log(`📄 Generating PDF from template "${template.originalname}"`);

    // 2️⃣ Build credentials from env
    const credentials = new ServicePrincipalCredentials({
      clientId: process.env.ADOBE_CLIENT_ID,
      clientSecret: process.env.ADOBE_CLIENT_SECRET,
    });

    // 3️⃣ Instantiate the SDK
    const pdfServices = new PDFServices({
      credentials,
      httpTimeout: 30000,
    });

    // 4️⃣ Create a read‐stream from the in-memory buffer
    const ext = path.extname(template.originalname).toLowerCase();
    const mimeType = ext === '.docx' ? MimeType.DOCX : MimeType.PDF;
    const bufferStream = new PassThrough();
    bufferStream.end(template.buffer);

    // 5️⃣ Upload the template asset
    const inputAsset = await pdfServices.upload({
      readStream: bufferStream,
      mimeType,
    });
    console.log('✅ Template uploaded to Adobe');

    // 6️⃣ Build merge parameters
    const mergeParams = new DocumentMergeParams({
      jsonDataForMerge: mergeData,
      outputFormat: OutputFormat.PDF, // ← now using the correct enum
    });

    // 7️⃣ Create & submit the merge job
    const mergeJob = new DocumentMergeJob({ inputAsset, params: mergeParams });
    const pollingURL = await pdfServices.submit({ job: mergeJob });
    console.log('🔄 Merge job submitted, waiting…');

    // 8️⃣ Poll until complete
    const result = await pdfServices.getJobResult({
      pollingURL,
      resultType: DocumentMergeResult,
    });

    // 9️⃣ Download the merged PDF
    const streamAsset = await pdfServices.getContent({
      asset: result.result.asset,
    });

    // 🔟 Save locally then upload to S3
    const timestamp = Date.now();
    const outputDir = path.join(process.cwd(), 'outputs');
    if (!fs.existsSync(outputDir)) fs.mkdirSync(outputDir, { recursive: true });
    const outputName = `generated-${timestamp}.pdf`;
    const outputPath = path.join(outputDir, outputName);

    await new Promise((resolve, reject) => {
      const ws = fs.createWriteStream(outputPath);
      streamAsset.readStream.pipe(ws);
      ws.on('finish', resolve);
      ws.on('error', reject);
    });
    console.log(`✅ Merged PDF saved: ${outputPath}`);

    const s3Url = await uploadToS3(outputPath, outputName);

    // Cleanup local file
    fs.unlinkSync(outputPath);

    // Respond with the S3 URL
    return res.json({ url: s3Url });
  } catch (err) {
    console.error('❌ Document Generation Error:', err);
    if (err instanceof SDKError) {
      return res
        .status(500)
        .json({ error: 'Adobe SDK Error', details: err.message });
    }
    return res.status(500).json({ error: err.message });
  }
};
