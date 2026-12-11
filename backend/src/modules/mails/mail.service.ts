import { Injectable, Logger } from '@nestjs/common';
import { MailerService } from '@nestjs-modules/mailer';

@Injectable()
export class MailService {
  private readonly logger = new Logger(MailService.name);

  constructor(
    private readonly mailerService: MailerService,
  ) {}

  async sendOtpEmail(to: string, name: string, otp: string): Promise<void> {
    try {
      await this.mailerService.sendMail({
        to,
        subject: 'Mã xác nhận tài khoản Shop API',
        template: './otp-verification',
        context: { name, otp },
      });
      this.logger.log(`Đã gửi OTP xác thực tới ${to}`);
    } catch (error) {
      this.logger.error(`Gửi OTP thất bại tới ${to}: ${error.message}`);
    }
  }

  async sendPasswordResetEmail(to: string, name: string, resetLink: string): Promise<void> {
    try {
      await this.mailerService.sendMail({
        to,
        subject: 'Yêu cầu đặt lại mật khẩu',
        template: './reset-password',
        context: { name, resetLink },
      });
      this.logger.log(`Đã gửi link reset password tới ${to}`);
    } catch (error) {
      this.logger.error(`Gửi reset password thất bại tới ${to}: ${error.message}`);
    }
  }
}