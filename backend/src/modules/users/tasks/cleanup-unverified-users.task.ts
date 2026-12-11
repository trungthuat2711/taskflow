import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { InjectRepository } from '@nestjs/typeorm';
import { LessThan, Repository } from 'typeorm';
import { User } from '../entities/user.entity';

@Injectable()
export class CleanupUnverifiedUsersTask {
  private readonly logger = new Logger(CleanupUnverifiedUsersTask.name);

  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
  ) {}

  @Cron(CronExpression.EVERY_HOUR)
  async cleanup() {
    const expiredThreshold = new Date(Date.now() - 24 * 60 * 60 * 1000);
    const result = await this.userRepository.delete({
      isEmailVerified: false,
      createdAt: LessThan(expiredThreshold),
    });
    this.logger.log(`Đã xoá ${result.affected} tài khoản rác chưa xác thực`);
  }
}