const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: Number(process.env.SMTP_PORT) || 587,
  secure: false,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

async function sendConfirmationEmail(toEmail, name, token) {
  const verifyUrl = `${process.env.BACKEND_URL}/api/auth/verify?token=${encodeURIComponent(token)}`;
  await transporter.sendMail({
    from: `"The App" <${process.env.SMTP_USER}>`,
    to: toEmail,
    subject: 'Confirm your email address',
    html: `
      <h3>Hello ${name},</h3>
      <p>Thank you for registering. Please click the link below to verify your email:</p>
      <p><a href="${verifyUrl}">${verifyUrl}</a></p>
    `,
  });
}

module.exports = { sendConfirmationEmail };