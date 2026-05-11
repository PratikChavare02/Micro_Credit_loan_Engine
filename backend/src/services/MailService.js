const nodemailer = require('nodemailer');
require('dotenv').config();

class MailService {
  constructor() {
    this.transporter = nodemailer.createTransport({
      service: process.env.SMTP_SERVICE || 'gmail',
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });
  }

  async sendStatusEmail(application) {
    if (!process.env.SMTP_USER || !process.env.SMTP_PASS) {
      console.warn('SMTP credentials not configured. Skipping email notification.');
      return;
    }

    let color = '#22c55e'; // Green for APPROVED
    if (application.decision === 'REJECTED') color = '#ef4444'; // Red
    else if (application.decision === 'REVIEW') color = '#eab308'; // Yellow

    const htmlContent = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #e5e7eb; border-radius: 8px; overflow: hidden;">
        <div style="background-color: ${color}; color: white; padding: 20px; text-align: center;">
          <h1 style="margin: 0; font-size: 24px;">Application ${application.decision}</h1>
        </div>
        <div style="padding: 20px;">
          <p>Dear <strong>${application.applicantName}</strong>,</p>
          <p>Thank you for submitting your micro-credit loan application with us.</p>
          
          <h2 style="color: #374151; font-size: 18px; margin-top: 20px;">Application Summary</h2>
          <ul style="list-style-type: none; padding: 0;">
            <li style="padding: 8px 0; border-bottom: 1px solid #f3f4f6;"><strong>Application ID:</strong> #${application.id}</li>
            <li style="padding: 8px 0; border-bottom: 1px solid #f3f4f6;"><strong>Requested Amount:</strong> $${application.requestedLoanAmount}</li>
            <li style="padding: 8px 0; border-bottom: 1px solid #f3f4f6;"><strong>Calculated Score:</strong> ${application.score}</li>
            <li style="padding: 8px 0; border-bottom: 1px solid #f3f4f6;"><strong>Decision:</strong> <span style="color: ${color}; font-weight: bold;">${application.decision}</span></li>
          </ul>

          <h2 style="color: #374151; font-size: 18px; margin-top: 20px;">Engine Remarks</h2>
          <ul style="padding-left: 20px; color: #4b5563;">
            ${application.reasons.map(reason => `<li style="margin-bottom: 8px;">${reason}</li>`).join('')}
          </ul>

          <p style="margin-top: 30px; font-size: 14px; color: #9ca3af; text-align: center;">
            This is an automated message from the Micro-Credit Approval Engine.
          </p>
        </div>
      </div>
    `;

    const mailOptions = {
      from: `"Micro-Credit Engine" <${process.env.SMTP_USER}>`,
      to: application.applicantEmail,
      subject: `Loan Application Status: ${application.decision}`,
      html: htmlContent,
    };

    try {
      await this.transporter.sendMail(mailOptions);
      console.log(`Status email sent to ${application.applicantEmail}`);
    } catch (error) {
      console.error('Error sending email:', error);
    }
  }
}

module.exports = new MailService();
