const express = require('express');
const router = express.Router();
const HospitalReport = require('../models/hospitalReportModel');

// Get all hospital discharge reports
router.get('/gethospitalDischargeReport', async (req, res) => {
  try {
    const reports = await HospitalReport.find({});
    if (!reports || reports.length === 0) {
      return res.status(404).json({ message: 'No hospital discharge report found' });
    }
    res.status(200).json(reports);
  } catch (error) {
    console.error('Error fetching hospital reports:', error);
    res.status(500).json({ message: 'Error fetching hospital reports', error: error.message });
  }
});

module.exports = router;
