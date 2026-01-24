import cron from 'node-cron';
import Appointment from '../../models/Appointment.js';
import { sendEmail } from '../../services/emailService.js';
import { sendWhatsAppMessage } from '../../services/twilioService.js';

// Run every 15 minutes
cron.schedule('*/15 * * * *', async () => {
  console.log('⏳ Running appointment reminder scheduler...');

  const now = new Date();
  const upcomingAppointments = await Appointment.find({
    status: 'confirmed',
    start_datetime: {
      $gte: now,
      $lte: new Date(now.getTime() + 15 * 60 * 1000),
    },
  });

  if (upcomingAppointments.length === 0) {
    console.log('✅ No upcoming appointments needing reminders.');
    return;
  }

  upcomingAppointments.forEach(async (appt) => {
    try {
      await sendEmail(
        appt.clientEmail,
        'Appointment Reminder',
        `<p>Reminder: Your appointment with Lawyer ${appt.lawyer_id} is in 15 minutes.</p>
        <p>Meeting Link: ${appt.googleMeetLink || appt.zoomLink}</p>`
      );

      await sendWhatsAppMessage(
        appt.clientPhone,
        `Reminder: Your appointment with Lawyer ${appt.lawyer_id} is in 15 minutes. 
        Meeting Link: ${appt.googleMeetLink || appt.zoomLink}`
      );

      console.log(
        `✅ Reminder sent to ${appt.clientEmail} & ${appt.clientPhone}`
      );
    } catch (err) {
      console.error('❌ Error sending reminders:', err);
    }
  });
});
