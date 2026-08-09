const express = require('express');
const router = express.Router();
const appointments = require('../models/appointmentModel');
const Signup = require('../models/userModel');
const Doctor = require('../models/doctorModel');
const verifyToken = require('../middleware');
const Prescription = require('../models/appPrescription.model');
const Schedule = require('../models/scheduleModel');

// ============================================
// CREATE APPOINTMENT
// ============================================
router.post('/postAppointment', verifyToken, async (req, res) => {
  const email = req.user.email;
  const username = req.user.username;
  const { departmentName, doctorname, date, phone, problem } = req.body;

  try {
    // Check if appointment already exists
    const existingAppointment = await appointments.findOne({
      email,
      doctorname,
      date
    });

    if (existingAppointment) {
      return res.status(400).json({ message: 'You have already booked an appointment with this doctor on this date.' });
    }

  // Check if doctor is available
console.log("Searching for doctor:", doctorname);
console.log("Searching for date:", date);

// Get all schedules for this doctor
const allSchedules = await Schedule.find({ doctorName: doctorname });
console.log("All schedules for doctor:", allSchedules);

// Direct string comparison
const doctorSchedule = allSchedules.find(schedule => {
  return schedule.date === date;
});

console.log("Found schedule:", doctorSchedule);

if (!doctorSchedule) {
  console.log("No schedule found!");
  return res.status(400).json({ message: 'The doctor is not available on the selected date.' });
}

console.log("Schedule found, proceeding...");

    // Create appointment
    const appointment = new appointments({
      username,
      email,
      departmentName,
      doctorname,
      date,
      phone,
      problem,
      isPaid: false
    });

    const newAppointment = await appointment.save();
    return res.status(201).json(newAppointment);
  } catch (err) {
    return res.status(400).json({ message: err.message });
  }
});

// ============================================
// UPDATE APPOINTMENT
// ============================================
router.put('/updateAppointment/:id', verifyToken, async (req, res) => {
  const { id } = req.params;
  const { departmentName, doctorname, date, phone, problem } = req.body;

  try {
    const updatedAppointment = await appointments.findByIdAndUpdate(
      id,
      { departmentName, doctorname, date, phone, problem },
      { new: true }
    );

    if (!updatedAppointment) {
      return res.status(404).json({ message: 'Appointment not found' });
    }

    return res.status(200).json(updatedAppointment);
  } catch (err) {
    return res.status(400).json({ message: err.message });
  }
});

// ============================================
// GET PAID APPOINTMENTS
// ============================================
router.get('/paidAppointments', verifyToken, async (req, res) => {
  try {
    const paidAppointments = await appointments.find({ isPaid: true });
    return res.status(200).json(paidAppointments);
  } catch (error) {
    console.error('Error fetching paid appointments:', error);
    return res.status(500).json({ message: 'Error fetching paid appointments', error: error.message });
  }
});

// ============================================
// GET ALL APPOINTMENTS (FIXED)
// ============================================
router.get('/appointments', async (req, res) => {
  try {
    const userAppointments = await appointments.find();

    if (!userAppointments || userAppointments.length === 0) {
      return res.status(404).json({ message: 'No appointments found' });
    }

    const appointmentByName = await Promise.all(userAppointments.map(async (appoint) => {
      const doctor = await Doctor.findOne({
  email: appoint.doctorname
});
      const patient = await Signup.findOne({ email: appoint.email });
      console.log("================================");
console.log("APPOINTMENT DOCTOR VALUE:", appoint.doctorname);
console.log("DOCTOR FOUND:", doctor);
console.log("PATIENT EMAIL:", appoint.email);
console.log("PATIENT FOUND:", patient);
console.log("================================");
      
      // Handle missing doctor
      let doctorName = 'Doctor Not Found';
      if (doctor) {
        doctorName = doctor.firstName + ' ' + doctor.lastName;
      }
      
      // Handle missing patient
      let patientName = 'Patient Not Found';
      if (patient) {
        patientName = patient.firstName + ' ' + patient.lastName;
      }
      
      return {
        ...appoint._doc,
        doctorname: doctorName,
        email: patientName
      };
    }));

    return res.status(200).send(appointmentByName);
  } catch (error) {
    console.error('Error fetching appointments:', error);
    return res.status(500).json({ message: 'Error fetching appointments', error: error.message });
  }
});

// ============================================
// GET APPOINTMENTS BY USER EMAIL
// ============================================
router.get('/appointmentsByEmail', verifyToken, async (req, res) => {
  try {
    const email = req.user.email;
    const userAppointments = await appointments.find({ email });

    if (!userAppointments || userAppointments.length === 0) {
      return res.status(404).json({ message: 'No appointments found for this user' });
    }

    const appointmentByName = await Promise.all(userAppointments.map(async (appoint) => {
      const doctor = await Doctor.findOne({ email: appoint.doctorname });

      let doctorName = 'Unknown Doctor';
      let schedule = 'No schedule available';
      
      if (doctor) {
        doctorName = doctor.firstName + ' ' + doctor.lastName;
        const doctorSchedule = await Schedule.findOne({ doctorName: appoint.doctorname });
        if (doctorSchedule) {
          schedule = doctorSchedule;
        }
      }

      return {
        ...appoint._doc,
        doctorname: doctorName,
        doctorSchedule: schedule
      };
    }));

    return res.json({ appointmentByName });
  } catch (error) {
    console.error('Error fetching appointments by email:', error);
    return res.status(500).json({ message: 'Internal server error', error: error.message });
  }
});

// ============================================
// UPDATE PAYMENT STATUS
// ============================================
router.post('/updatePaymentStatus', verifyToken, async (req, res) => {
  const { id, payload } = req.body;

  try {
    const appointment = await appointments.findById(id);

    if (!appointment) {
      return res.status(404).json({ message: 'Appointment not found' });
    }

    appointment.isPaid = true;
appointment.amount = payload.amount;
appointment.paymentDetails = payload;

    const updatedAppointment = await appointment.save();
    return res.status(200).json(updatedAppointment);
  } catch (error) {
    console.error('Error updating payment status:', error);
    return res.status(500).json({ message: 'Error updating payment status', error: error.message });
  }
});

// ============================================
// GET APPOINTMENT BY DOCTOR EMAIL (FIXED)
// ============================================
router.get('/appointment', verifyToken, async (req, res) => {
  try {
    const doctorEmail = req.user.email;
    const appointment = await appointments.find({ email: doctorEmail });
    return res.json(appointment);
  } catch (error) {
    console.error('Error fetching appointment:', error);
    return res.status(500).json({ message: 'Error fetching appointments', error: error.message });
  }
});

// ============================================
// GET DOCTOR APPOINTMENTS WITH PRESCRIPTIONS (FIXED)
// ============================================
router.get('/docAppointmentsEmail', verifyToken, async (req, res) => {
  try {
    const doctorEmail = req.user.email;
    const user = await Signup.findOne({ email: doctorEmail });
    
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Find paid appointments for this doctor
    const appointmentList = await appointments.find({ 
      doctorname: doctorEmail, 
      isPaid: true 
    });
    
    if (!appointmentList || appointmentList.length === 0) {
      return res.status(404).json({ message: 'No appointments found for this doctor' });
    }

    const appointmentIds = appointmentList.map(appointment => appointment._id);
    const prescriptions = await Prescription.find({ appointmentId: { $in: appointmentIds } });

    // Process each appointment
    const appointmentWithName = [];
    
    for (const appointment of appointmentList) {
      const appointmentPrescriptions = prescriptions.filter(prescription => 
        prescription.appointmentId.toString() === appointment._id.toString()
      );

      const patient = await Signup.findOne({ email: appointment.email });
      let patientName = 'Patient Not Found';
      
      if (patient) {
        patientName = patient.firstName + ' ' + patient.lastName;
      }

      appointmentWithName.push({
        ...appointment.toObject(),
        username: patientName,
        prescriptions: appointmentPrescriptions
      });
    }

    if (appointmentWithName.length === 0) {
      return res.status(404).json({ message: 'No valid appointments found for this doctor' });
    }

    return res.status(200).json({ 
      message: 'Appointments for doctor',
      appointmentwithName: appointmentWithName 
    });
    
  } catch (error) {
    console.error('Error fetching appointments:', error);
    return res.status(500).json({ message: 'Internal server error', error: error.message });
  }
});

// ============================================
// GET APPOINTMENTS BY PATIENT
// ============================================
router.get('/appointmentsByPatient', verifyToken, async (req, res) => {
  try {
    const { email } = req.user;
    const user = await Signup.findOne({ email });
    
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const patient = await appointments.find({ email: user.email });
    
    if (!patient || patient.length === 0) {
      return res.status(404).json({ message: 'No appointments found for this patient' });
    }

    const patientWithName = await Promise.all(patient.map(async (appoint) => {
     const doctor = await Doctor.findOne({ email: appoint.doctorname });
      let doctorName = 'Doctor Not Found';
      
      if (doctor) {
        doctorName = doctor.firstName + ' ' + doctor.lastName;
      }

      return {
        ...appoint._doc,
        username: user.firstName + ' ' + user.lastName,
        doctorname: doctorName
      };
    }));

    return res.status(200).json({ 
      message: 'Appointments for patient',
      patientwithName: patientWithName 
    });
    
  } catch (error) {
    console.error('Error fetching appointments by patient:', error);
    return res.status(500).json({ 
      message: 'Internal server error', 
      error: error.message 
    });
  }
});

// ============================================
// UPDATE APPOINTMENT (PUT)
// ============================================
router.put('/updateAppointment/:id', verifyToken, async (req, res) => {
  try {
    const { departmentName, doctorname, date, time, phone, problem } = req.body;
    const appointment = await appointments.findByIdAndUpdate(
      req.params.id,
      { departmentName, doctorname, date, time, phone, problem },
      { new: true }
    );
    
    if (!appointment) {
      return res.status(404).json({ message: 'Appointment not found' });
    }
    
    return res.status(200).json({ 
      message: 'Appointment updated successfully',
      appointment 
    });
  } catch (error) {
    console.error('Error updating appointment:', error);
    return res.status(500).json({ message: 'Internal server error', error: error.message });
  }
});

// ============================================
// DELETE APPOINTMENT
// ============================================
router.delete('/delAppointment/:id', verifyToken, async (req, res) => {
  try {
    const appointment = await appointments.findByIdAndDelete(req.params.id);
    
    if (!appointment) {
      return res.status(404).json({ message: 'Appointment not found' });
    }
    
    return res.status(200).json({ 
      message: 'Appointment deleted successfully',
      appointment 
    });
  } catch (error) {
    console.error('Error deleting appointment:', error);
    return res.status(500).json({ message: 'Internal server error', error: error.message });
  }
});
router.put('/updateAppointmentStatus/:id', verifyToken, async (req, res) => {
  try {
    const appointment = await appointments.findByIdAndUpdate(
      req.params.id,
      {
        status: req.body.status
      },
      { new: true }
    );

    if (!appointment) {
      return res.status(404).json({
        message: "Appointment not found"
      });
    }

    res.json({
      message: "Appointment status updated successfully",
      appointment
    });

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
});

module.exports = router;
