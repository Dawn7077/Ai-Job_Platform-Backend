import nodemailer from 'nodemailer';
import { IEmailService } from '../../application/interface/services/i-email.service';
import { injectable } from 'inversify';
import { logger } from '../../shared/utils/loggers.util';

@injectable()
export class EmailService implements IEmailService {
  private transporter: nodemailer.Transporter;

  constructor() {
    const smtpUser = process.env.SMTP_USER || process.env.SMTP_User;
    const smtpPass = process.env.SMTP_PASS || process.env.SMTP_Password;

    this.transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST || 'smtp.gmail.com',
      port: Number(process.env.SMTP_PORT) || 587,
      secure: false,
      family: 4,
      auth: {
        user: smtpUser,
        pass: smtpPass,
      },
    } as nodemailer.TransportOptions);

    this.transporter.verify().catch((err) => {
      logger.error(err);
    });
  }

  async sendOtpEmail(
    email: string,
    otp: string,
    subject: string
  ): Promise<void> {
    const fromUser = process.env.SMTP_USER || process.env.SMTP_User;
    try {
      await this.transporter.sendMail({
        from: `"App Support" <${fromUser}>`,
        to: email,
        subject,
        html: `<div style="font-family: Arial, sans-serif; padding: 20px;">
                  <h2 style="color: #333;">Authentication Code</h2>
                  <p>Your verification code is:</p>
                  <h1 style="color: #4F46E5; letter-spacing: 5px;">${otp}</h1>
                  <p>This code expires in 10 minutes.</p>
              </div>`,
      });
    } catch (err) {
      logger.error(err);
      throw err;
    }
  }
}
