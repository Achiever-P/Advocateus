// jobs/syncCases.js
import cron from 'node-cron';
import { upsertCaseFromIndianKanoon } from '../../controllers/legal/caseController.js';
import Case from '../../models/legal/case.js';

export function startCaseSync() {
  // every day at 02:00 UTC
  cron.schedule(
    '0 2 * * *',
    async () => {
      console.log('[CaseSync] Starting background sync…');
      const cutoff = new Date(Date.now() - 24 * 60 * 60 * 1000);

      try {
        // Find cases never fetched or lastFetchedAt older than 24h
        const staleCases = await Case.find({
          $or: [
            { lastFetchedAt: { $exists: false } },
            { lastFetchedAt: { $lt: cutoff } },
          ],
        }).lean();

        console.log(`[CaseSync] Found ${staleCases.length} stale case(s)`);

        for (const { caseNumber } of staleCases) {
          try {
            await upsertCaseFromIndianKanoon(caseNumber);
            console.log(`[CaseSync] Synced case ${caseNumber}`);
          } catch (err) {
            console.error(
              `[CaseSync] Error syncing ${caseNumber}:`,
              err.message
            );
          }
        }

        console.log('[CaseSync] Background sync complete');
      } catch (err) {
        console.error('[CaseSync] Fatal error during sync:', err);
      }
    },
    {
      scheduled: true,
      timezone: 'UTC',
    }
  );

  console.log('[CaseSync] Scheduler registered (02:00 UTC daily)');
}
