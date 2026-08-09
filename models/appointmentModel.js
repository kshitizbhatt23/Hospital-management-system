const mongoose = require('mongoose');

const appointmentSchema = new mongoose.Schema({
  username: {
    type: String
  },

  email: {
    type: String
  },

  departmentName: {
    type: String,
    required: true
  },

  doctorname: {
    type: String,
    required: true
  },

  date: {
    type: Date,
    required: true
  },

  phone: {
    type: String,
  },

  problem: {
    type: String,
    required: true
  },

  isPaid: {
    type: Boolean,
    default: false
  },
  amount: {
type: Number,
default: 0
},
paymentDetails: {
type: Object
},

  status: {
    type: String,
    default: "Pending"
  }
});

const Appointments = mongoose.model("appointment", appointmentSchema);

module.exports = Appointments;