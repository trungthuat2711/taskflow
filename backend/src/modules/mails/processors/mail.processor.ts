/* eslint-disable @typescript-eslint/no-explicit-any */
import { OnWorkerEvent, Processor, WorkerHost } from '@nestjs/bullmq';
import { Job } from 'bullmq';
import { MailService } from '../mail.service';
import { Logger } from '@nestjs/common';

@Processor('mail')
export class MailProcessor extends WorkerHost {
  private readonly logger = new Logger(MailProcessor.name);

  constructor(private readonly mailService: MailService) {
    super();
  }

  async process(job: Job<any>): Promise<void> {
    switch (job.name) {
      case 'otp-email':
        return this.mailService.sendOtpEmail(job.data.to, job.data.name, job.data.otp);
      case 'reset-password-email':
        return this.mailService.sendPasswordResetEmail(job.data.to, job.data.name, job.data.resetLink);
    }
  }

  @OnWorkerEvent('completed')
  onCompleted(job: Job) {
    this.logger.log(`Job ${job.id} hoàn thành`);
  }

  @OnWorkerEvent('failed')
  onFailed(job: Job, error: Error) {
    this.logger.error(`Job ${job.id} thất bại: ${error.message}`);
  }
}
