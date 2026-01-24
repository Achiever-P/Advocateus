// controllers/caseController.js

import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

import axios from 'axios';
import Case from '../../models/legal/case.js';

const IK_BASE = process.env.INDIAN_KANOON_API_URL;
const IK_KEY = process.env.INDIAN_KANOON_API_KEY;

console.log('🌍 IK_BASE:', IK_BASE);
console.log('🔑 IK_KEY:', IK_KEY);

export async function upsertCaseFromIndianKanoon(caseNumber) {
  // 1) build the form-body
  const form = new URLSearchParams();
  form.append('formInput', caseNumber);
  form.append('doctypes', 'judgments,highcourts,scorders'); // at least include high courts
  form.append('pagenum', '0');

  // 2) POST it
  const resp = await axios.post(`${IK_BASE}/search/`, form.toString(), {
    headers: {
      Authorization: `Token ${IK_KEY}`,
      'Content-Type': 'application/x-www-form-urlencoded',
    },
  });

  // 3) pick off the hits array
  const docs = resp.data.docs || [];
  if (docs.length === 0) {
    const err = new Error('Not found in Indian Kanoon');
    err.response = { status: 404 };
    throw err;
  }

  // 4) normalize the first hit into your schema
  const doc = docs[0];
  const normalized = {
    caseNumber: caseNumber, // or doc.case_number if they return it
    title: doc.title,
    petitioner: doc.author || '',
    respondent: '',
    judge: Array.isArray(doc.bench) ? doc.bench.join(', ') : doc.bench || '',
    filingDate: doc.publishdate ? new Date(doc.publishdate) : undefined,
    nextHearingDate: undefined,
    description: doc.fragment || doc.summary || '',
    status: 'open',
    caseType: '',
    priority: 'medium',
    assignedAttorney: '',
    history: [],
  };

  // 5) upsert into Mongo
  return Case.findOneAndUpdate(
    { caseNumber },
    { $set: normalized, $currentDate: { lastFetchedAt: true } },
    { upsert: true, new: true }
  ).lean();
}

export async function getCaseByNumber(req, res) {
  const { caseNumber } = req.params;
  try {
    let local = await Case.findOne({ caseNumber }).lean();
    if (!local) {
      local = await upsertCaseFromIndianKanoon(caseNumber);
    }
    return res.json(local);
  } catch (err) {
    console.error('Error in getCaseByNumber:', err);
    if (err.response?.status === 404) {
      return res.status(404).json({ error: 'Case not found in Indian Kanoon' });
    }
    return res
      .status(502)
      .json({ error: 'Failed to fetch from Indian Kanoon' });
  }
}

export async function createOrUpdateCase(req, res) {
  try {
    const { title, petitioner, caseNumber } = req.body;
    if (!title || !petitioner || !caseNumber) {
      return res
        .status(400)
        .json({ error: 'title, petitioner and caseNumber are required' });
    }
    // Always set created_by to current user if not already set
    const update = { ...req.body, created_by: req.user._id };
    const saved = await Case.findOneAndUpdate(
      { caseNumber },
      { $set: update, $currentDate: { lastFetchedAt: true } },
      { upsert: true, new: true }
    );
    return res.status(201).json(saved);
  } catch (err) {
    console.error('Error creating case:', err);
    return res.status(500).json({ error: 'Could not create case' });
  }
}

export async function listCases(req, res) {
  try {
    let query = {};
    const userRole = req.user?.role;

    if (
      userRole === 'client' ||
      userRole === 'lawyer' ||
      userRole === 'employee'
    ) {
      // Clients, lawyers, and employees only see their own created cases
      query.created_by = req.user._id;
    }
    // Admins/firms see all cases — leave query empty for them

    const cases = await Case.find(query).sort({ updatedAt: -1 }).lean();
    return res.json(cases);
  } catch (err) {
    console.error('🔥 listCases error:', err);
    return res.status(500).json({ error: 'Failed to list cases' });
  }
}
