const express = require('express');
const router = express.Router();
const Signup = require('../models/userModel');

router.put('/updatedoctor', async (req, res) => {
  try {
    const { email, department } = req.body;
    const doctor = await Signup.findOneAndUpdate(
      { email: email },
      { department: department },
      { new: true }
    );
    res.json(doctor);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
