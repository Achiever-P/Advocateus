// src/middlewares/uploadS3.js

import AWS from 'aws-sdk';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

// Load env early
import dotenv from 'dotenv';
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.resolve(__dirname, '../../../.env') }); // Adjust path if needed
console.log(
  '[DEBUG] AWS_REGION at runtime (uploadS3.js):',
  process.env.AWS_REGION
);
// Configure AWS SDK
const s3 = new AWS.S3({
  accessKeyId: process.env.AWS_ACCESS_KEY_ID, // match your .env keys
  secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  region: process.env.AWS_REGION,
  signatureVersion: 'v4', // Ensure AWS4-HMAC-SHA256 is used
});

/**
 * Uploads a local file to S3 and returns its public URL.
 * @param {string} filePath - path to the local file
 * @param {string} key - S3 key (including any folders/filename)
 * @returns {Promise<string>} the S3 file URL
 */
export async function uploadToS3(filePath, key) {
  const fileContent = fs.readFileSync(filePath);

  const params = {
    Bucket: process.env.S3_BUCKET,
    Key: key,
    Body: fileContent,
    ContentType: 'application/pdf',
    ACL: 'public-read',
  };

  const { Location } = await s3.upload(params).promise();
  return Location;
}
