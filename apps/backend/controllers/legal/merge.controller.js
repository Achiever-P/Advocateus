import {
  CombinePDFJob,
  CombinePDFParams,
  CombinePDFResult,
  MimeType,
  PDFServices,
  SDKError,
  ServicePrincipalCredentials,
  StreamAsset,
} from '@adobe/pdfservices-node-sdk';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { uploadToS3 } from '../../middlewares/uploadS3.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const mergePDFHandler = async (req, res) => {
  try {
    const files = req.files;
    if (!files || files.length < 2) {
      return res
        .status(400)
        .json({ error: 'At least 2 PDF files are required to merge.' });
    }
    console.log(`📄 Merging ${files.length} PDFs…`);

    // 1) Credentials
    const credentials = new ServicePrincipalCredentials({
      clientId: process.env.ADOBE_CLIENT_ID,
      clientSecret: process.env.ADOBE_CLIENT_SECRET,
    });

    // 2) PDFServices instance
    const pdfServices = new PDFServices({ credentials, httpTimeout: 30000 });

    // 3) Create StreamAssets
    const streamAssets = files.map(
      (f) => new StreamAsset(fs.createReadStream(f.path), MimeType.PDF)
    );

    // 4) Upload them
    console.log('📤 Uploading to Adobe…');
    const uploadedAssets = await pdfServices.uploadAssets({ streamAssets });
    console.log(`✅ Uploaded ${uploadedAssets.length} assets`);

    // 5) Build CombinePDFParams via .addAsset()
    let combineParams = new CombinePDFParams();
    uploadedAssets.forEach((asset) => {
      combineParams = combineParams.addAsset(asset);
    });

    // 6) Create & submit the Combine job
    const job = new CombinePDFJob({ params: combineParams });
    console.log('🔄 Submitting merge job…');
    const jobLocation = await pdfServices.submit({ job });
    console.log('📍 Job URL:', jobLocation);

    // 7) Poll for completion
    console.log('⏳ Waiting for merge to complete…');
    const result = await pdfServices.getJobResult({
      pollingURL: jobLocation,
      resultType: CombinePDFResult,
    });

    // 8) Download merged PDF
    const mergedStream = await pdfServices.getContent({
      asset: result.result.asset,
    });

    // 9) Save locally
    const outputDir = path.join(__dirname, '../../outputs');
    if (!fs.existsSync(outputDir)) fs.mkdirSync(outputDir, { recursive: true });
    const outputName = `merged-${Date.now()}.pdf`;
    const outputPath = path.join(outputDir, outputName);

    await new Promise((resolve, reject) => {
      const ws = fs.createWriteStream(outputPath);
      mergedStream.readStream.pipe(ws);
      ws.on('finish', resolve);
      ws.on('error', reject);
    });
    console.log(`✅ Merged PDF saved: ${outputPath}`);

    // 10) Upload to S3, clean up, respond
    const s3Url = await uploadToS3(outputPath, outputName);
    files.forEach((f) => fs.unlinkSync(f.path));
    fs.unlinkSync(outputPath);

    return res.json({ message: 'PDFs merged successfully', url: s3Url });
  } catch (err) {
    console.error('❌ Merge Error:', err);
    if (req.files)
      req.files.forEach((f) => fs.existsSync(f.path) && fs.unlinkSync(f.path));
    if (err instanceof SDKError) {
      return res
        .status(500)
        .json({ error: 'Adobe SDK Error', details: err.message });
    }
    return res
      .status(500)
      .json({ error: 'PDF merge failed', details: err.message });
  }
};
