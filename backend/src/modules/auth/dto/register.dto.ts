import { IsEmail, IsString, MinLength, MaxLength } from 'class-validator';

export class RegisterDto {
  @IsEmail({},{ message: 'Email không đúng định dạng' })
  email: string;

  @IsString()
  @MinLength(8, { message: 'Password phải có ít nhất 8 ký tự' })
  @MaxLength(72, { message: 'Password tối đa 72 ký tự' })
  password: string;

  @IsString({ message: 'Tên phải là chuỗi kí tự' })
  name: string;
}