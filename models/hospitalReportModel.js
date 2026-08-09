const mongoose = require('mongoose');

const hospitalReportSchema = new mongoose.Schema({
  patientName: { type: String, required: true },
  patientEmail: { type: String, required: true },
  patientAge: { type: Number, required: true },
  patientGender: { type: String, required: true },
  admissionDate: { type: Date, required: true },
  dischargeDate: { type: Date, required: true },
  finalDiagnosis: { type: String, required: true },
  summaryOfTreatment: { type: String, required: true },
  dischargeMedications: { type: String, required: true },
  followUpInstructions: { type: String, required: true },
  doctorName: { type: String },
  isPaid: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('HospitalReport', hospitalReportSchema);
