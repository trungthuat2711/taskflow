import { IsEmail, IsString, MaxLength, MinLength } from "class-validator";

export class ResetPasswordDto {
  @IsEmail()
  email: string;

  @IsString()
  token: string;

  @IsString()
  @MinLength(8, { message: 'Password phải có ít nhất 8 ký tự' })
  @MaxLength(72, { message: 'Password tối đa 72 ký tự' })
  newPassword: string;
}