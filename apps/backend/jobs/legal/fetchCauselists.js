import axios from 'axios';
import cron from 'node-cron';
import Causelist from '../../models/legal/Causelist.js';
import User from '../../models/user.js';
import { asyncHandler } from '../../utils/legal/asyncHandler.js';

// simple delay util
const sleep = (ms) => new Promise((res) => setTimeout(res, ms));

const fetchCauselists = async () => {
  console.log('⏰ Fetching causelists at', new Date().toISOString());

  const lawyers = await User.find({ role: 'lawyer' });
  for (const lawyer of lawyers) {
    try {
      // Use firstName + lastName for lawyers, fallback to name for clients
      const advocateName =
        lawyer.firstName && lawyer.lastName
          ? `${lawyer.firstName} ${lawyer.lastName}`.trim()
          : lawyer.name || 'Unknown Lawyer';

      if (!advocateName || advocateName === 'Unknown Lawyer') {
        console.log(`⚠️ Skipping lawyer ${lawyer._id} - no name found`);
        continue;
      }

      console.log(`→ Fetching for ${advocateName}`);

      const { data: list } = await axios.get(
        `https://ecourts.gov.in/api/causelists`,
        {
          params: { advocate_name: advocateName },
          headers: { Authorization: `Bearer ${process.env.ECOURTS_API_KEY}` },
        }
      );

      if (!Array.isArray(list) || list.length === 0) {
        console.log(`  • no entries for ${advocateName}`);
        continue;
      }

      // filter out existing
      const toCreate = [];
      for (const e of list) {
        const exists = await Causelist.exists({
          case_number: e.case_number,
          date: new Date(e.date),
        });
        if (!exists) {
          toCreate.push({
            date: new Date(e.date),
            court_name: e.court_name,
            bench: e.bench,
            case_number: e.case_number,
            case_title: e.case_title,
            petitioner: e.petitioner,
            respondent: e.respondent,
            advocate_name: advocateName,
            hearing_time: e.hearing_time,
            court_hall: e.court_hall,
            remarks: e.remarks,
            assigned_to: lawyer._id,
            lawfirm_id: null,
          });
        }
      }

      if (toCreate.length) {
        const inserted = await Causelist.insertMany(toCreate, {
          ordered: false,
        });
        console.log(
          `  ✔ created ${inserted.length} new entries for ${advocateName}`
        );
      } else {
        console.log(`  • no new entries to add for ${advocateName}`);
      }
    } catch (err) {
      const lawyerName =
        lawyer.firstName && lawyer.lastName
          ? `${lawyer.firstName} ${lawyer.lastName}`.trim()
          : lawyer.name || 'Unknown Lawyer';
      console.error(`❌ error processing ${lawyerName}:`, err.message);
      // continue to next lawyer
    }

    // pause between lawyers
    await sleep(500);
  }
};

cron.schedule('0 6 * * *', asyncHandler(fetchCauselists), {
  timezone: 'Asia/Kolkata',
});

export default fetchCauselists;
