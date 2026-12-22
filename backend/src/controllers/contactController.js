const ContactMessage = require('../models/ContactMessage');
const Settings = require('../models/Settings');
const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/apiError');
const sendEmail = require('../utils/sendEmail');

const escapeHtml = (str = '') =>
  String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

// @desc    Submit customer contact / enquiry message
// @route   POST /api/v1/contact
// @access  Public
exports.submitContactMessage = asyncHandler(async (req, res, next) => {
  const { name, email, phone, message } = req.body;

  if (!name?.trim() || !email?.trim() || !phone?.trim() || !message?.trim()) {
    return next(new ApiError('Please fill in all required fields (name, email, phone, message)', 400));
  }

  const emailRegex = /^\S+@\S+\.\S+$/;
  if (!emailRegex.test(email.trim())) {
    return next(new ApiError('Please provide a valid email address', 400));
  }

  const contactMessage = await ContactMessage.create({
    name: name.trim(),
    email: email.trim(),
    phone: phone.trim(),
    message: message.trim(),
  });

  // Determine admin recipient email (separate adminEmail first, then env, then public support email)
  const settings = await Settings.findOne();
  const recipientEmail =
    settings?.adminEmail?.trim() ||
    process.env.ADMIN_EMAIL ||
    settings?.email?.trim() ||
    process.env.FROM_EMAIL ||
    'sisterschoice2026@gmail.com';

  const storeName = settings?.storeName || 'Sisters Choice Laddus';
  const safeName = escapeHtml(name.trim());
  const safeEmail = escapeHtml(email.trim());
  const safePhone = escapeHtml(phone.trim());
  const safeMessage = escapeHtml(message.trim()).replace(/\n/g, '<br />');

  const emailHtml = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #e7e5e4; border-radius: 12px; overflow: hidden;">
      <div style="background-color: #78350f; color: #ffffff; padding: 20px 24px;">
        <h2 style="margin: 0; font-size: 20px;">New Customer Enquiry — ${escapeHtml(storeName)}</h2>
      </div>
      <div style="padding: 24px; background-color: #ffffff; color: #292524;">
        <p style="margin-top: 0;">You have received a new message from the website contact form:</p>
        <table style="width: 100%; border-collapse: collapse; margin: 16px 0; font-size: 14px;">
          <tr>
            <td style="padding: 8px 0; font-weight: bold; width: 120px; color: #57534e;">Name:</td>
            <td style="padding: 8px 0;">${safeName}</td>
          </tr>
          <tr>
            <td style="padding: 8px 0; font-weight: bold; color: #57534e;">Email:</td>
            <td style="padding: 8px 0;"><a href="mailto:${safeEmail}">${safeEmail}</a></td>
          </tr>
          <tr>
            <td style="padding: 8px 0; font-weight: bold; color: #57534e;">Phone:</td>
            <td style="padding: 8px 0;">${safePhone}</td>
          </tr>
        </table>
        <div style="background-color: #fafaf9; border: 1px solid #e7e5e4; border-radius: 8px; padding: 16px; margin-top: 12px;">
          <p style="margin: 0 0 6px 0; font-weight: bold; color: #57534e; font-size: 13px;">Message:</p>
          <p style="margin: 0; line-height: 1.6; font-size: 14px;">${safeMessage}</p>
        </div>
        <p style="margin-top: 20px; font-size: 12px; color: #78716c;">
          Tip: You can reply directly to this email to respond to ${safeName}.
        </p>
      </div>
    </div>
  `;

  const mailResult = await sendEmail({
    to: recipientEmail,
    replyTo: email.trim(),
    subject: `New Customer Enquiry from ${name.trim()} (${phone.trim()})`,
    text: `New Customer Enquiry\nName: ${name.trim()}\nEmail: ${email.trim()}\nPhone: ${phone.trim()}\n\nMessage:\n${message.trim()}`,
    html: emailHtml,
  });

  if (mailResult?.success && !mailResult?.simulated) {
    contactMessage.emailSent = true;
    await contactMessage.save();
  }

  res.status(201).json({
    success: true,
    message: 'Vanakkam! We have received your message. Our team will contact you shortly. 🌾',
    data: {
      id: contactMessage._id,
    },
  });
});
