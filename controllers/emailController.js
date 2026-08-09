const nodemailer = require('nodemailer');
const multer = require('multer');
const upload = multer({ dest: 'uploads/' });

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: 'kshitizbhatt23@gmail.com',
    pass: 'ikqe rycu vskx mtir'
  }
});

exports.sendEmail = async (req, res) => {
  try {
    // Get fields from FormData (multer parses it)
    const { to, subject, message } = req.body;
    const files = req.files || [];

    console.log('Email Data:', { to, subject, message });
    console.log('Attachments:', files.length);

    if (!to || !subject || !message) {
      return res.status(400).json({ 
        error: 'Missing required fields' 
      });
    }

    const mailOptions = {
      from: 'kshitizbhatt23@gmail.com',
      to: to,
      subject: subject,
      text: message,
      html: `<p>${message}</p>`,
      attachments: files.map(file => ({
        filename: file.originalname,
        path: file.path
      }))
    };

    const info = await transporter.sendMail(mailOptions);
    console.log('Email sent:', info.response);

    res.status(200).json({
      success: true,
      message: 'Email sent successfully'
    });

  } catch (error) {
    console.error('Email error:', error);
    res.status(500).json({
      error: 'Failed to send email',
      details: error.message
    });
  }
};