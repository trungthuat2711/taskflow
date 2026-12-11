import { Injectable, Logger } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';
import { UserRegisteredEvent } from 'src/modules/auth/events/user-registered.event';
import { Product } from '../products/entities/product.entity';
import { InjectQueue } from '@nestjs/bullmq';
import { Queue } from 'bullmq';
import { PasswordForgotEvent } from '../auth/events/password-forgot.event';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class NotificationsService {
  private readonly logger = new Logger(NotificationsService.name);

  constructor(
    @InjectQueue('mail') private readonly mailQueue: Queue,
    private readonly configService: ConfigService,
  ) {}

  @OnEvent('user.registered')
  @OnEvent('auth.verification-resend')
  async handleSendOtp(event: UserRegisteredEvent) {
    this.logger.log(`Gửi OTP xác thực cho: ${event.email}`);
    await this.mailQueue.add(
      'otp-email',
      { to: event.email, name: event.name, otp: event.otp },
      { attempts: 3, backoff: { type: 'exponential', delay: 2000 } },
    );
  }

  @OnEvent('auth.password-forgot')
  async handlePasswordForgot(event: PasswordForgotEvent) {
    this.logger.log(`Gửi link reset password cho: ${event.email}`);

    const frontendOrigin = new URL(
      this.configService.get<string>('FRONTEND_URL') as string,
    ).origin;
    const resetUrl = new URL('/reset-password', frontendOrigin);
    resetUrl.searchParams.set('token', event.token);
    resetUrl.searchParams.set('email', event.email);

    await this.mailQueue.add(
      'reset-password-email',
      { to: event.email, name: event.name, resetLink: resetUrl.toString() },
      { attempts: 3, backoff: { type: 'exponential', delay: 2000 } },
    );
  }

  @OnEvent('ProductCreatedEvent')
  handleProductCreated(event: Product) {
    this.logger.log(`Sản phẩm mới được tạo: ${event.name} (id: ${event.id})`);
  }
}
