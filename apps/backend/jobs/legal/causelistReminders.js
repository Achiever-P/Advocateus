import cron from 'node-cron';
import nodemailer from 'nodemailer';
import Twilio from 'twilio';
import Causelist from '../../models/legal/Causelist.js';
import { asyncHandler } from '../../utils/legal/asyncHandler.js';

// Initialize Twilio client
const twilioClient = new Twilio(
  process.env.TWILIO_SID,
  process.env.TWILIO_AUTH_TOKEN
);

// Initialize Nodemailer transporter
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

// Send reminders 1 day and 1 hour before hearings
const sendCauselistReminders = async () => {
  const now = new Date();
  console.log('Checking for causelist reminders at', now.toISOString());

  // 1 day before (check every hour)
  const oneDayLater = new Date(now.getTime() + 24 * 60 * 60 * 1000);
  const oneDayWindow = new Date(oneDayLater.getTime() + 60 * 60 * 1000); // 1-hour window

  // 1 hour before (check every minute)
  const oneHourLater = new Date(now.getTime() + 60 * 60 * 1000);
  const oneHourWindow = new Date(oneHourLater.getTime() + 60 * 1000); // 1-minute window

  const causelists = await Causelist.find({
    $or: [
      { date: { $gte: oneDayLater, $lte: oneDayWindow } }, // 1 day before
      { date: { $gte: oneHourLater, $lte: oneHourWindow } }, // 1 hour before
    ],
    status: 'scheduled',
  }).populate('assigned_to');

  for (const causelist of causelists) {
    const lawyer = causelist.assigned_to;
    const hearingDateTime = new Date(
      `${causelist.date.toISOString().split('T')[0]}T${causelist.hearing_time}:00`
    );
    const timeDiff = (hearingDateTime - now) / (1000 * 60 * 60); // Difference in hours

    const message = `Reminder: Hearing for case ${causelist.case_number} (${causelist.case_title}) on ${causelist.date.toISOString().split('T')[0]} at ${causelist.hearing_time} in ${causelist.court_name}.`;

    // Send SMS via Twilio to registered mobile number
    if (lawyer.contact_phone) {
      await twilioClient.messages.create({
        body: message,
        from: process.env.TWILIO_PHONE_NUMBER,
        to: lawyer.contact_phone,
      });
      console.log(
        `SMS reminder sent to ${lawyer.contact_phone} for case ${causelist.case_number}`
      );
    }

    // Send Email via Nodemailer
    if (lawyer.contact_email) {
      await transporter.sendMail({
        from: process.env.EMAIL_USER,
        to: lawyer.contact_email,
        subject: `Hearing Reminder: Case ${causelist.case_number}`,
        text: message,
      });
      console.log(
        `Email reminder sent to ${lawyer.contact_email} for case ${causelist.case_number}`
      );
    }
  }
};

// Schedule the job to run every minute to catch 1-hour reminders
cron.schedule('* * * * *', asyncHandler(sendCauselistReminders));

export default sendCauselistReminders;

// import cron from "node-cron";
// import Causelist from "../models/Causelist.js";
// import User from "../models/User.js";
// import { asyncHandler } from "../utils/asyncHandler.js";
// import { ApiError } from "../utils/ApiError.js";
// import Twilio from "twilio";
// import nodemailer from "nodemailer";

// // Initialize Twilio client
// const twilioClient = new Twilio(process.env.TWILIO_SID, process.env.TWILIO_AUTH_TOKEN);

// // Initialize Nodemailer transporter
// const transporter = nodemailer.createTransport({
//   service: "gmail",
//   auth: {
//     user: process.env.EMAIL_USER,
//     pass: process.env.EMAIL_PASS,
//   },
// });

// // Send reminders 1 day and 1 hour before hearings
// const sendCauselistReminders = async () => {
//   const now = new Date();
//   console.log("Checking for causelist reminders at", now.toISOString());

//   // 1 day before (check every hour)
//   const oneDayLater = new Date(now.getTime() + 24 * 60 * 60 * 1000);
//   const oneDayWindow = new Date(oneDayLater.getTime() + 60 * 60 * 1000); // 1-hour window

//   // 1 hour before (check every minute)
//   const oneHourLater = new Date(now.getTime() + 60 * 60 * 1000);
//   const oneHourWindow = new Date(oneHourLater.getTime() + 60 * 1000); // 1-minute window

//   const causelists = await Causelist.find({
//     $or: [
//       { date: { $gte: oneDayLater, $lte: oneDayWindow } }, // 1 day before
//       { date: { $gte: oneHourLater, $lte: oneHourWindow } }, // 1 hour before
//     ],
//     status: "scheduled",
//   }).populate("assigned_to");

//   for (const causelist of causelists) {
//     const lawyer = causelist.assigned_to;
//     const hearingDateTime = new Date(`${causelist.date.toISOString().split("T")[0]}T${causelist.hearing_time}:00`);
//     const timeDiff = (hearingDateTime - now) / (1000 * 60 * 60); // Difference in hours

//     const message = `Reminder: Hearing for case ${causelist.case_number} (${causelist.case_title}) on ${causelist.date.toISOString().split("T")[0]} at ${causelist.hearing_time} in ${causelist.court_name}.`;

//     // Send SMS via Twilio
//     if (lawyer.contact_phone) {
//       await twilioClient.messages.create({
//         body: message,
//         from: process.env.TWILIO_PHONE_NUMBER,
//         to: lawyer.contact_phone,
//       });
//     }

//     // Send Email via Nodemailer
//     if (lawyer.contact_email) {
//       await transporter.sendMail({
//         from: process.env.EMAIL_USER,
//         to: lawyer.contact_email,
//         subject: `Hearing Reminder: Case ${causelist.case_number}`,
//         text: message,
//       });
//     }

//     console.log(`Reminder sent to ${lawyer.name} for case ${causelist.case_number}`);
//   }
// };

// // Schedule the job to run every minute to catch 1-hour reminders
// cron.schedule("* * * * *", asyncHandler(sendCauselistReminders));

// export default sendCauselistReminders;
