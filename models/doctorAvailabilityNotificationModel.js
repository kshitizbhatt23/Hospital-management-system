const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema({
  patientEmail: {
    type: String,
    required: true
  },

  patientPhone: {
    type: String,
    required: true
  },

  doctorEmail: {
    type: String,
    required: true
  },

  notified: {
    type: Boolean,
    default: false
  },

  createdAt: {
    type: Date,
    default: Date.now
  }
});

const DoctorAvailabilityNotification =
  mongoose.model('doctorAvailabilityNotification', notificationSchema);

module.exports = DoctorAvailabilityNotification;