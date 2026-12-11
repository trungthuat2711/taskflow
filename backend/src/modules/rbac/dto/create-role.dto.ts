import { ArrayUnique, IsArray, IsIn, IsOptional, IsString, Length, Matches } from 'class-validator';
import { ALL_PERMISSION_CODES } from '../rbac.constants';

export class CreateRoleDto {
  @IsString()
  @Length(2, 50)
  @Matches(/^[a-z][a-z0-9_-]*$/, {
    message: 'Tên vai trò chỉ gồm chữ thường, số, gạch ngang/dưới và bắt đầu bằng chữ',
  })
  name: string;

  @IsOptional()
  @IsString()
  @Length(0, 255)
  description?: string;

  @IsArray()
  @ArrayUnique()
  @IsIn(ALL_PERMISSION_CODES, { each: true })
  permissionCodes: string[];
}