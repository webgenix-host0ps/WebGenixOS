import nodemailer from 'nodemailer';
import config from '@config/index';
import logger from './logger';

class EmailService {
  private transporter;

  constructor() {
    this.transporter = nodemailer.createTransport({
      host: config.smtp.host,
      port: config.smtp.port,
      secure: config.smtp.port === 465,
      auth: { user: config.smtp.user, pass: config.smtp.pass },
    });
  }

  async sendMail(to: string, subject: string, html: string): Promise<void> {
    if (!config.smtp.host) {
      logger.warn('SMTP not configured, skipping email to', to);
      return;
    }
    await this.transporter.sendMail({ from: config.smtp.from, to, subject, html });
    logger.info(`Email sent to ${to}: ${subject}`);
  }

  async sendNotification(to: string, title: string, message: string, link?: string): Promise<void> {
    const html = `<div style="font-family:sans-serif;max-width:600px;margin:0 auto;padding:20px;border:1px solid #e0e0e0;border-radius:8px;">
      <h2 style="color:#333;">${title}</h2>
      <p style="color:#555;line-height:1.6;">${message}</p>
      ${link ? `<a href="${link}" style="display:inline-block;padding:10px 20px;background:#6366f1;color:white;text-decoration:none;border-radius:6px;margin-top:12px;">View Details</a>` : ''}
      <hr style="border:none;border-top:1px solid #eee;margin:20px 0;">
      <p style="color:#999;font-size:12px;">CompanyOS Notification</p>
    </div>`;
    await this.sendMail(to, title, html);
  }
}

export default new EmailService();
