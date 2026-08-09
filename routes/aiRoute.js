const express = require("express");
const axios = require("axios");
const Doctor = require("../models/doctorModel");
const Appointment = require("../models/appointmentModel");
const Schedule = require("../models/scheduleModel");
const AvailabilityNotification = require("../models/doctorAvailabilityNotificationModel");
const symptomsKeywords = {
  fever: "General Physician",
  cough: "Pulmonologist",
  headache: "Neurologist",
  chestpain: "Cardiologist",
  stomachpain: "Gastroenterologist",
  skinrash: "Dermatologist",
  vomiting: "General Physician",
  diarrhoea: "Gastroenterologist",
  diabetes: "Endocrinologist",
  eyepain: "Ophthalmologist"
};
const router = express.Router();
const verifyToken = require("../middleware");
// Common symptoms
const symptomKeywords = [
  "fever",
  "headache",
  "cough",
  "cold",
  "vomiting",
  "diarrhea",
  "stomach pain",
  "chest pain",
  "sore throat",
  "body pain",
  "back pain",
  "dizziness",
  "fatigue",
  "breathing problem",
  "shortness of breath",
  "rash"
];
// Helper function to extract doctor name and date/time from message
function extractAppointmentDetails(message) {
  // Find doctor name - improved to catch names without "Dr."
  let doctorName = null;
  
  // First try: Find "with [Name]"
  const withMatch = message.match(/with\s+([A-Za-z]+)/i);
  if (withMatch) {
    doctorName = withMatch[1];
  }
  
  // Second try: Find "Dr. [Name]" or "Dr [Name]"
  if (!doctorName) {
    const doctorMatch = message.match(/Dr\.?\s+([A-Za-z]+)/i);
    if (doctorMatch) {
      doctorName = doctorMatch[1];
    }
  }
  
  // Third try: Find any capitalized word that might be a name
  if (!doctorName) {
    const words = message.split(' ');
    for (let word of words) {
      // If word starts with capital letter and is not "Book", "Appointment", etc.
      if (word[0] === word[0].toUpperCase() && 
          !['Book', 'Appointment', 'Schedule', 'Meet', 'With', 'Tomorrow', 'Today'].includes(word)) {
        doctorName = word;
        break;
      }
    }
  }
  
    // Find date - improved to catch day names
  let date = null;
  
  // Check for day names (Monday, Tuesday, etc.)
  const dayMatch = message.match(/\b(Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday)\b/i);
  if (dayMatch) {
    date = dayMatch[1];
  }
  
  // If no day found, check for tomorrow/today
  if (!date) {
    const dateMatch = message.match(/(tomorrow|today|next\s+\w+day|\d{1,2}\/\d{1,2}\/\d{4})/i);
    if (dateMatch) {
      date = dateMatch[1];
    }
  }
  // Find time
  let time = null;
  const timeMatch = message.match(/(\d{1,2}\s*(?:am|pm|AM|PM))/i);
  if (timeMatch) {
    time = timeMatch[1];
  }
  
  return { doctorName, date, time };
}
// Helper function to check doctor availability
async function checkDoctorAvailability(doctorName, date) {
  // Find the doctor
  const doctors = await Doctor.find({});
  const matchedDoctor = doctors.find(d => 
    d.firstName.toLowerCase().includes(doctorName.toLowerCase()) ||
    d.lastName.toLowerCase().includes(doctorName.toLowerCase())
  );
  
  if (!matchedDoctor) {
    return { error: `Doctor "${doctorName}" not found` };
  }
  
  // Check schedule for this doctor
  const schedules = await Schedule.find({
  doctorName: matchedDoctor.email
});
  
  if (schedules.length === 0) {
    return { 
      error: `No schedule found for Dr. ${matchedDoctor.firstName} ${matchedDoctor.lastName}` 
    };
  }
  
  // Check if the date exists in schedule
  const dateStr = date.toLowerCase();
  const available = schedules.filter(s => 
    s.date && s.date.toLowerCase().includes(dateStr)
  );
  
  if (available.length === 0) {
    return { 
      available: false,
      message: `Dr. ${matchedDoctor.firstName} ${matchedDoctor.lastName} is not available on ${date}`,
      doctor: matchedDoctor
    };
  }
  
  return {
    available: true,
    message: `Dr. ${matchedDoctor.firstName} ${matchedDoctor.lastName} is available on ${date}`,
    doctor: matchedDoctor,
    schedule: available
  };
}

router.post("/chat", verifyToken, async (req, res) => {
  try {
    const { message } = req.body;
    const userEmail = req.user.email;
    console.log(req.user);
    // CHECK SYMPTOMS
const lowerMessage = message.toLowerCase().replace(/\s/g, "");

for (const symptom in symptomsKeywords) {
  if (lowerMessage.includes(symptom)) {

    return res.json({
      reply: `🩺 Based on your symptoms, you may consult a ${symptomsKeywords[symptom]}.\n\n⚠️ This is only an AI suggestion, not a medical diagnosis. Please visit a doctor for proper examination.`
    });

  }
}
    // Check whether the message contains symptoms

const detectedSymptoms = symptomKeywords.filter(symptom =>
  lowerMessage.includes(symptom)
);
    // CHECK: Is this an appointment booking request?
    const isAppointment = message.toLowerCase().includes("appointment") || 
                          message.toLowerCase().includes("book") ||
                          message.toLowerCase().includes("schedule") ||
                          message.toLowerCase().includes("meet with");

                          // CHECK DOCTOR AVAILABILITY NOTIFICATION REQUEST
const isNotificationRequest =
  message.toLowerCase().includes("notify me") ||
  message.toLowerCase().includes("let me know") ||
  message.toLowerCase().includes("tell me when") ||
  message.toLowerCase().includes("when the doctor is available");

  if (isNotificationRequest) {
  const { doctorName } = extractAppointmentDetails(message);

  if (!doctorName) {
    return res.json({
      reply: "Please tell me which doctor you want to be notified about."
    });
  }

  const doctors = await Doctor.find({});

  const matchedDoctor = doctors.find(d =>
    d.firstName.toLowerCase().includes(doctorName.toLowerCase()) ||
    d.lastName.toLowerCase().includes(doctorName.toLowerCase())
  );

  if (!matchedDoctor) {
    return res.json({
      reply: `❌ I couldn't find a doctor named "${doctorName}" in our system.`
    });
  }

  const patient = await require("../models/userModel").findOne({
    email: req.user.email
  });
  console.log("PATIENT FROM DATABASE:", patient);

  if (!patient) {
    return res.json({
      reply: "❌ I couldn't find your patient account."
    });
  }

  const patientPhone = patient.phoneNo || patient.mobileNo;

  if (!patientPhone) {
    return res.json({
      reply: "❌ No phone number is registered in your account."
    });
  }

  const existingRequest = await AvailabilityNotification.findOne({
    patientEmail: patient.email,
    doctorEmail: matchedDoctor.email,
    notified: false
  });

  if (existingRequest) {
    return res.json({
      reply: `🔔 You are already on the notification list for Dr. ${matchedDoctor.firstName} ${matchedDoctor.lastName}.`
    });
  }

  await AvailabilityNotification.create({
    patientEmail: patient.email,
    patientPhone: String(patientPhone),
    doctorEmail: matchedDoctor.email,
    notified: false
  });

  return res.json({
    reply: `🔔 Done! I will notify you when Dr. ${matchedDoctor.firstName} ${matchedDoctor.lastName} becomes available.`
  });
}
    // CHECK: Is this an availability check?
    const isAvailabilityCheck = message.toLowerCase().includes("available") || 
                                message.toLowerCase().includes("free") ||
                                message.toLowerCase().includes("when is") ||
                                message.toLowerCase().includes("is dr");


// ================= SYMPTOM ANALYSIS =================
if (detectedSymptoms.length > 0) {

  let advice = [];

  if (detectedSymptoms.includes("fever")) {
    advice.push("🌡️ Fever: Drink plenty of water, get adequate rest, and monitor your temperature.");
  }

  if (detectedSymptoms.includes("cough")) {
    advice.push("🤧 Cough: Stay hydrated and avoid cold drinks. If it persists, consult a doctor.");
  }

  if (detectedSymptoms.includes("headache")) {
    advice.push("🤕 Headache: Rest in a quiet place, stay hydrated, and avoid excessive screen time.");
  }

  if (detectedSymptoms.includes("vomiting")) {
    advice.push("🤢 Vomiting: Drink oral rehydration solution (ORS) and take small sips of water.");
  }

  if (detectedSymptoms.includes("diarrhea")) {
    advice.push("🚰 Diarrhea: Drink plenty of fluids and ORS to prevent dehydration.");
  }

  if (detectedSymptoms.includes("chest pain")) {
    advice.push("🚨 Chest pain can be serious. Please seek immediate medical attention.");
  }

  if (detectedSymptoms.includes("shortness of breath")) {
    advice.push("🚨 Difficulty breathing requires immediate medical evaluation.");
  }

  return res.json({
    reply:
      "🩺 I noticed these symptoms: **" +
      detectedSymptoms.join(", ") +
      "**\n\n" +
      advice.join("\n\n") +
      "\n\n⚠️ This is general guidance only and not a medical diagnosis. If your symptoms become severe or worsen, please consult a doctor."
  });
}
// CHECK MY APPOINTMENT STATUS
if (
  message.toLowerCase().includes("my appointment") ||
  message.toLowerCase().includes("appointment status") ||
  message.toLowerCase().includes("my booking")
) {

  const myAppointments = await Appointment.find({ email: userEmail })
    .sort({ date: -1 });

  if (myAppointments.length === 0) {
    return res.json({
      reply: "You don't have any appointments."
    });
  }

  let reply = "📋 Your Appointments:\n\n";

  for (const [i, a] of myAppointments.entries()) {

  const doctor = await Doctor.findOne({
    email: a.doctorname
  });

  let doctorName = a.doctorname;

  if (doctor) {
    doctorName = `Dr. ${doctor.firstName} ${doctor.lastName}`;
  }

  reply += `${i + 1}. Doctor: ${doctorName}\n`;
  reply += `Date: ${new Date(a.date).toDateString()}\n`;
  reply += `Status: ${a.status}\n`;
  reply += `Payment: ${a.isPaid ? "Paid" : "Pending"}\n\n`;
}

  return res.json({ reply });
}
    
    if (isAvailabilityCheck && !isAppointment) {
      console.log("📋 Availability check detected!");
      
      // Extract doctor name and date
      const { doctorName, date } = extractAppointmentDetails(message);
      
      if (!doctorName) {
        return res.json({
          reply: "Please tell me which doctor you want to check availability for."
        });
      }
      
      const availability = await checkDoctorAvailability(doctorName, date || "today");
      
      if (availability.error) {
        return res.json({ reply: availability.error });
      }
      
      if (!availability.available) {
        return res.json({ 
          reply: `${availability.message}. Please try another date.` 
        });
      }
      
      let reply = `${availability.message}\n\n`;
      reply += `Schedule: ${availability.schedule.map(s => 
        `${s.date}: ${s.startTime} - ${s.endTime}`
      ).join('\n')}`;
      
      return res.json({ reply });
    }
    
    if (isAppointment) {
      console.log("📅 Appointment request detected!");
      
      // Extract details
      const { doctorName, date, time } = extractAppointmentDetails(message);
      
      if (!doctorName) {
        return res.json({
          reply: "I can help you book an appointment! Please tell me: \n1. Doctor's name \n2. Date (e.g., tomorrow, today) \n3. Time (e.g., 10 AM)"
        });
      }
      
      // Find doctor in database
      const doctors = await Doctor.find({});
      const matchedDoctor = doctors.find(d => 
        d.firstName.toLowerCase().includes(doctorName.toLowerCase()) ||
        d.lastName.toLowerCase().includes(doctorName.toLowerCase())
      );
      
      if (!matchedDoctor) {
        return res.json({
          reply: `❌ I couldn't find a doctor named "${doctorName}" in our system. Please check the name and try again.`
        });
      }
      
      // If no date or time provided, ask for it
      if (!date || !time) {
        let reply = `✅ I found Dr. ${matchedDoctor.firstName} ${matchedDoctor.lastName}.\n`;
        if (!date) reply += "📅 Please tell me the date (e.g., tomorrow, today)\n";
        if (!time) reply += "⏰ Please tell me the time (e.g., 10 AM)";
        return res.json({ reply });
      }
      
      // Parse date
      let appointmentDate = new Date();
      if (date.toLowerCase().includes("tomorrow")) {
        appointmentDate.setDate(appointmentDate.getDate() + 1);
      } else if (date.toLowerCase().includes("today")) {
        // Use today
      } else {
        const parsed = new Date(date);
        if (!isNaN(parsed)) {
          appointmentDate = parsed;
        }
      }
      
            // Create appointment
     const appointment = new Appointment({
  doctorname: matchedDoctor.email,
  departmentName: matchedDoctor.department || "General",
  phone: req.user.phoneNo,
  problem: message,
  username: req.user.firstName,
  email: req.user.email,
  date: appointmentDate,
  status: "Pending"
});
      await appointment.save();
      
      return res.json({
        reply: `✅ **Appointment Booked!**\n\n👨‍⚕️ Doctor: Dr. ${matchedDoctor.firstName} ${matchedDoctor.lastName}\n📅 Date: ${appointmentDate.toDateString()}\n⏰ Time: ${time}\n📋 Status: Pending confirmation`
      });
    }
    
    // Fetch doctors from database
    const doctors = await Doctor.find(
      {},
      "firstName lastName department designation careerTitle"
    );
    
    console.log("Doctors found:", doctors.length); // Debug log

    // Build doctor list string
    let doctorListString = "";
    if (doctors.length === 0) {
      doctorListString = "NO DOCTORS ARE CURRENTLY REGISTERED IN THE SYSTEM";
    } else {
      doctorListString = doctors.map(d => 
        `Dr. ${d.firstName} ${d.lastName}
Department: ${d.department}
Designation: ${d.designation}
Career Title: ${d.careerTitle}`
      ).join("\n\n");
    }

    const response = await axios.post(
      "https://api.groq.com/openai/v1/chat/completions",
      {
        model: "llama-3.3-70b-versatile",
        messages: [
          {
            role: "system",
            content: `
You are the AI Assistant of Aaspatal Hospital Management System.

You MUST follow these rules STRICTLY:

1. You can ONLY answer hospital-related questions.

2. Here is the COMPLETE list of doctors in our hospital:
${doctorListString}

3. CRITICAL RULES ABOUT DOCTORS:
   - If the list says "NO DOCTORS ARE CURRENTLY REGISTERED IN THE SYSTEM", you MUST reply:
     "I'm sorry, but there are currently no doctors registered in our hospital system. Please check back later."
   
   - If a user asks for a doctor by name, ONLY mention doctors from the list above.
   
   - NEVER invent, create, imagine, or guess any doctor names.
   
   - If a doctor is not in the list above, reply:
     "I couldn't find that doctor in our database."

4. If someone asks something outside hospital management, reply:
   "I can only answer questions related to this hospital."

5. DO NOT make up any information. Only use the data provided above.

Remember: If the doctor list is empty, SAY THERE ARE NO DOCTORS. DO NOT MAKE UP NAMES.
`
          },
          {
            role: "user",
            content: message
          }
        ]
      },
      {
        headers: {
          Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
          "Content-Type": "application/json"
        }
      }
    );

    res.json({
      reply: response.data.choices[0].message.content
    });

  } catch (error) {
    console.log("Error:", error.response?.data || error.message);

    res.status(500).json({
      error: error.response?.data || error.message
    });
  }
});

module.exports = router;
