const nodemailer = require('nodemailer');
const Settings = require('../models/Settings');

const getMailConfig = async () => {
  let dbMail = {};
  try {
    const settings = await Settings.findOne().select('+mailConfig.smtpPass');
    if (settings?.mailConfig) {
      dbMail = settings.mailConfig;
    }
  } catch (err) {
    // Fallback to env vars if DB is unavailable
  }

  const rawHost = dbMail.smtpHost || process.env.SMTP_HOST;
  const smtpHost = rawHost && rawHost.includes('@') ? process.env.SMTP_HOST || 'smtp.gmail.com' : rawHost;
  const smtpPort = Number(dbMail.smtpPort || process.env.SMTP_PORT || 587);
  const rawUser = dbMail.smtpUser || process.env.SMTP_USER;
  const smtpUser =
    rawUser && !rawUser.includes('@') && smtpHost === 'smtp.gmail.com'
      ? process.env.SMTP_USER || rawUser
      : rawUser;
  const smtpPass = dbMail.smtpPass || process.env.SMTP_PASS;
  const fromName = dbMail.fromName || process.env.FROM_NAME || 'Sisters Choice Laddus';
  const fromEmail = dbMail.fromEmail || process.env.FROM_EMAIL || smtpUser || 'sisterschoice2026@gmail.com';

  return { smtpHost, smtpPort, smtpUser, smtpPass, fromName, fromEmail };
};

const sendEmail = async ({ to, subject, html, text, replyTo }) => {
  const { smtpHost, smtpPort, smtpUser, smtpPass, fromName, fromEmail } = await getMailConfig();

  // If SMTP is not configured, gracefully log and proceed
  if (!smtpHost || !smtpUser || !smtpPass || smtpUser === 'test_smtp_user') {
    console.log('📧 [EMAIL DISPATCHED SIMULATION]');
    console.log(`   To: ${to}`);
    if (replyTo) console.log(`   Reply-To: ${replyTo}`);
    console.log(`   Subject: ${subject}`);
    console.log(`   Body Preview: ${text || html?.substring(0, 100)}...`);
    return { success: true, simulated: true };
  }

  try {
    const transporter = nodemailer.createTransport({
      host: smtpHost,
      port: smtpPort,
      secure: smtpPort === 465,
      auth: {
        user: smtpUser,
        pass: smtpPass,
      },
    });

    const mailOptions = {
      from: `"${fromName}" <${fromEmail}>`,
      to,
      subject,
      text,
      html,
    };
    if (replyTo) {
      mailOptions.replyTo = replyTo;
    }

    const info = await transporter.sendMail(mailOptions);

    console.log(`📧 Email sent to ${to}: ${info.messageId}`);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error(`❌ Email sending error: ${error.message}`);
    // Do not throw so business logic doesn't break if mail server is unreachable
    return { success: false, error: error.message };
  }
};

module.exports = sendEmail;
