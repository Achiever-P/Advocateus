// src/controllers/sign.controller.js
import axios from 'axios';
import FormData from 'form-data';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { getSignAccessToken } from '../auth/signAuth.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const API_HOST = process.env.ACROBAT_API_HOST || 'api.adobe.io';
const BASE_PATH = `/agreements`;

export const sendForSignature = async (req, res) => {
  try {
    const file = req.file;
    if (!file) return res.status(400).json({ error: 'No file uploaded' });

    const accessToken = await getSignAccessToken();
    const url = `https://${API_HOST}${BASE_PATH}`;

    // Build the multipart form-data
    const form = new FormData();
    form.append('File', fs.createReadStream(file.path), file.originalname);
    form.append(
      'ParticipantSets',
      JSON.stringify([
        {
          memberInfos: [{ email: req.body.email, name: req.body.name }],
          order: 1,
          role: 'SIGNER',
        },
      ])
    );
    form.append('Name', req.body.agreementName || file.originalname);

    // Send the agreement
    const response = await axios.post(url, form, {
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'x-api-user': `email:${req.user.email}`, // or your service acct
        'Content-Type': `multipart/form-data; boundary=${form._boundary}`,
      },
    });

    // Cleanup temp upload
    fs.unlinkSync(file.path);

    return res.status(201).json({
      agreementId: response.data.id,
      message: 'Agreement sent for signature',
    });
  } catch (err) {
    console.error(
      '❌ sendForSignature Error:',
      err.response?.data || err.message
    );
    return res.status(500).json({
      error: 'Failed to send for signature',
      details: err.response?.data || err.message,
    });
  }
};

export const getAgreementStatus = async (req, res) => {
  try {
    const { agreementId } = req.params;
    const accessToken = await getSignAccessToken();
    const url = `https://${API_HOST}${BASE_PATH}/${agreementId}`;

    const response = await axios.get(url, {
      headers: { Authorization: `Bearer ${accessToken}` },
    });

    return res.json({ status: response.data.status });
  } catch (err) {
    console.error(
      '❌ getAgreementStatus Error:',
      err.response?.data || err.message
    );
    return res.status(500).json({
      error: 'Failed to fetch agreement status',
      details: err.response?.data || err.message,
    });
  }
};

export const downloadSignedDocument = async (req, res) => {
  try {
    const { agreementId } = req.params;
    const accessToken = await getSignAccessToken();
    const url = `https://${API_HOST}${BASE_PATH}/${agreementId}/combinedDocument`;

    const response = await axios.get(url, {
      responseType: 'stream',
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    });

    const filename = `signed-${agreementId}.pdf`;
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    return response.data.pipe(res);
  } catch (err) {
    console.error(
      '❌ downloadSignedDocument Error:',
      err.response?.data || err.message
    );
    return res.status(500).json({
      error: 'Failed to download signed document',
      details: err.response?.data || err.message,
    });
  }
};
