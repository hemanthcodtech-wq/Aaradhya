const nodemailer = require('nodemailer');

/**
 * Nodemailer Email & OTP Service for AARADHYA - SILKS & FABRICS
 * Uses SMTP credentials from .env in production; falls back to console logging in sandbox/dev.
 */
class EmailService {
  constructor() {
    this.transporter = null;
    this.initTransporter();
  }

  initTransporter() {
    const host = process.env.SMTP_HOST;
    const port = Number(process.env.SMTP_PORT || 587);
    const user = process.env.SMTP_USER;
    const pass = process.env.SMTP_PASS;

    if (host && user && pass) {
      this.transporter = nodemailer.createTransport({
        host,
        port,
        secure: port === 465 || process.env.SMTP_SECURE === 'true',
        auth: { user, pass },
      });
    }
  }

  async sendMail({ to, subject, html, text }) {
    const from = process.env.SMTP_FROM || process.env.SMTP_USER || '"AARADHYA - Silks & Fabrics" <noreply@aaradhya.com>';

    if (!this.transporter) {
      console.log(`[EmailService:Sandbox] To: ${to} | Subject: ${subject}`);
      if (text) console.log(`[EmailService:Sandbox] Body: ${text}`);
      return { success: true, mode: 'sandbox', messageId: `sandbox_${Date.now()}` };
    }

    try {
      const info = await this.transporter.sendMail({ from, to, subject, html, text });
      return { success: true, mode: 'smtp', messageId: info.messageId };
    } catch (err) {
      console.error('[EmailService] SMTP send failed:', err.message);
      return { success: false, mode: 'smtp', error: err.message };
    }
  }

  async sendOtpEmail({ to, otp, purpose = 'Verification' }) {
    const subject = `Your AARADHYA ${purpose} OTP: ${otp}`;
    const text = `Your AARADHYA - Silks & Fabrics ${purpose} OTP is ${otp}. Valid for 10 minutes.`;
    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 520px; margin: 0 auto; border: 1px solid #F0E7ED; border-radius: 12px; overflow: hidden;">
        <div style="background: linear-gradient(135deg, #17233B 0%, #E90064 100%); padding: 20px; text-align: center; color: #fff;">
          <h2 style="margin: 0; letter-spacing: 2px;">AARADHYA</h2>
          <p style="margin: 4px 0 0; font-size: 11px; letter-spacing: 3px; opacity: 0.9;">SILKS &amp; FABRICS</p>
        </div>
        <div style="padding: 24px; color: #17233B;">
          <p style="font-size: 14px; margin-top: 0;">Hello,</p>
          <p style="font-size: 14px;">Use the One-Time Password (OTP) below for <strong>${purpose}</strong>:</p>
          <div style="background: #FFF0F5; border: 1px dashed #E90064; border-radius: 8px; padding: 14px; text-align: center; margin: 18px 0;">
            <span style="font-size: 28px; font-weight: bold; letter-spacing: 6px; color: #E90064;">${otp}</span>
          </div>
          <p style="font-size: 12px; color: #64748B;">This OTP is valid for 10 minutes. Do not share it with anyone.</p>
        </div>
      </div>
    `;
    return this.sendMail({ to, subject, html, text });
  }
}

module.exports = new EmailService();
