// src/services/courtService.js
import axios from 'axios';

const EC_BASE =
  process.env.ECOURTS_BASE_URL ||
  'https://ecourts.gov.in/njdg_public/getCaseInfo';

export async function fetchCourtData(rawCnr) {
  const cnrNumber = rawCnr.trim();
  const url = `${EC_BASE}?cnr=${encodeURIComponent(cnrNumber)}`;

  try {
    const { data } = await axios.get(url, {
      timeout: 5_000, // 5 seconds max
      headers: {
        'User-Agent': 'AdvocateUs-Server',
      },
    });

    // parse the real response here...
    const nextHearing = data.caseDetails?.nextHearingDate
      ? new Date(data.caseDetails.nextHearingDate)
      : null;

    return { nextHearing };
  } catch (err) {
    console.warn('⚠️ fetchCourtData failed:', err.code || err.message);
    // fallback: return an empty result so linking still works
    return { nextHearing: null };
  }
}
