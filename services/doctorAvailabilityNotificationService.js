const AvailabilityNotification = require("../models/doctorAvailabilityNotificationModel");
const Schedule = require("../models/scheduleModel");

async function checkDoctorAvailabilityNotifications() {
  try {
    const pendingNotifications = await AvailabilityNotification.find({
      notified: false
    });

    if (pendingNotifications.length === 0) {
      return;
    }

    console.log(
      `🔔 Checking ${pendingNotifications.length} pending availability notification(s)...`
    );

    for (const notification of pendingNotifications) {

      console.log(
        `🔎 Checking doctor: ${notification.doctorEmail}`
      );

      const schedules = await Schedule.find({
        doctorName: notification.doctorEmail
      }).sort({ date: 1 });

      if (schedules.length === 0) {
        console.log(
          `❌ No schedule found for ${notification.doctorEmail}`
        );
        continue;
      }

      console.log(
        `📅 Found ${schedules.length} schedule(s) for ${notification.doctorEmail}`
      );

      const today = new Date().toISOString().split("T")[0];

      const futureSchedule = schedules.find(
        schedule => schedule.date >= today
      );

      if (!futureSchedule) {
        console.log(
          `⏳ No current/future availability for ${notification.doctorEmail}`
        );
        continue;
      }

      console.log(
        `✅ Doctor available: ${futureSchedule.date} ${futureSchedule.startTime}-${futureSchedule.endTime}`
      );

      /*
       * SMS will be connected here.
       *
       * For now we only test that the system
       * correctly detects the doctor's availability.
       */

      console.log(
        `📱 Patient ${notification.patientPhone} is ready to be notified.`
      );

      notification.notified = true;

      await notification.save();

      console.log(
        `✅ Notification marked as completed for ${notification.patientEmail}`
      );
    }

  } catch (error) {
    console.error(
      "❌ Availability notification checker error:",
      error.message
    );
  }
}

module.exports = {
  checkDoctorAvailabilityNotifications
};