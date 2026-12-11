import { Module } from '@nestjs/common';
import { UsersService } from './users.service';
import { UsersController } from './users.controller';
import { User } from './entities/user.entity';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CloudinaryModule } from '../cloudinary/cloudinary.module';
import { CleanupUnverifiedUsersTask } from './tasks/cleanup-unverified-users.task';
import { TokenBlacklistModule } from '../token-blacklist/token-blacklist.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([User]),
    CloudinaryModule,
    TokenBlacklistModule
  ],
  controllers: [UsersController],
  providers: [UsersService, CleanupUnverifiedUsersTask],
  exports: [UsersService, TypeOrmModule]
})

export class UsersModule {}
