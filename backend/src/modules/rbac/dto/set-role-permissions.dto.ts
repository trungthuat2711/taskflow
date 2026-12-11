import { ArrayUnique, IsArray, IsIn } from 'class-validator';
import { ALL_PERMISSION_CODES } from '../rbac.constants';

export class SetRolePermissionsDto {
  @IsArray()
  @ArrayUnique()
  @IsIn(ALL_PERMISSION_CODES, { each: true })
  permissionCodes: string[];
}