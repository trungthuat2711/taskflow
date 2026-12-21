import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Exclude } from 'class-transformer';
import { ApiHideProperty } from '@nestjs/swagger';
import { Role } from 'src/modules/rbac/entities/role.entity';

@Entity('users')
export class User {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar', length: 100, unique: true })
  email: string;

  @ApiHideProperty()
  @Exclude()
  @Column({ type: 'varchar', nullable: true })
  password: string | null;

  @Exclude()
  @Column({ type: 'varchar', length: 64, nullable: true, unique: true })
  googleId: string | null;

  @Column({ type: 'varchar', length: 100 })
  name: string;

  @Column({ name: 'role_id', type: 'int' })
  roleId: number;

  @ManyToOne(() => Role, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'role_id' })
  role: Role;

  @Column({ type: 'varchar', length: 500, nullable: true })
  avatarUrl: string | null;

  @ApiHideProperty()
  @Exclude()
  @Column({ type: 'varchar', length: 255, nullable: true })
  avatarPublicId: string | null;

  @Column({ type: 'boolean', default: false })
  isEmailVerified: boolean;

  @ApiHideProperty()
  @Exclude()
  @Column({ type: 'varchar', nullable: true })
  emailVerificationToken: string | null;

  @ApiHideProperty()
  @Exclude()
  @Column({ type: 'timestamp', nullable: true })
  emailVerificationExpires: Date | null;

  @ApiHideProperty()
  @Exclude()
  @Column({ type: 'int', default: 0 })
  emailVerificationAttempts: number;

  @ApiHideProperty()
  @Exclude()
  @Column({ type: 'varchar', nullable: true })
  passwordResetToken: string | null;

  @ApiHideProperty()
  @Exclude()
  @Column({ type: 'timestamp', nullable: true })
  passwordResetExpires: Date | null;

  @ApiHideProperty()
  @Exclude()
  @Column({ type: 'varchar', nullable: true })
  currentHashedRefreshToken: string | null;

  @ApiHideProperty()
  @Exclude()
  @Column({ type: 'varchar', nullable: true })
  previousRefreshTokenHash: string | null;

  @ApiHideProperty()
  @Exclude()
  @Column({ type: 'timestamptz', nullable: true })
  previousRefreshRotatedAt: Date | null;

  @CreateDateColumn({ type: 'timestamp' })
  createdAt: Date;
}
