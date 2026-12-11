import {
  Body, Controller, Delete, Get, Param, ParseIntPipe, Post, Put, Req, UseGuards,
} from '@nestjs/common';
import { RbacService } from './rbac.service';
import { CreateRoleDto } from './dto/create-role.dto';
import { SetRolePermissionsDto } from './dto/set-role-permissions.dto';
import { PERMISSIONS } from './rbac.constants';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { PermissionsGuard } from 'src/common/guards/permissions.guard';
import { RequirePermissions } from 'src/common/decorators/require-permissions.decorator';

@Controller('rbac')
@UseGuards(JwtAuthGuard, PermissionsGuard)
@RequirePermissions(PERMISSIONS.ROLE_MANAGE)
export class RbacController {
  constructor(private readonly rbacService: RbacService) {}

  @Get('permissions')
  listPermissions() {
    return this.rbacService.listPermissions();
  }

  @Get('roles')
  listRoles() {
    return this.rbacService.listRoles();
  }

  @Post('roles')
  createRole(@Body() dto: CreateRoleDto, @Req() req) {
    return this.rbacService.createRole(dto, req.user.roleId);
  }

  @Put('roles/:id/permissions')
  setPermissions(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: SetRolePermissionsDto,
    @Req() req,
  ) {
    return this.rbacService.setRolePermissions(id, dto.permissionCodes, req.user.roleId);
  }

  @Delete('roles/:id')
  async deleteRole(@Param('id', ParseIntPipe) id: number) {
    await this.rbacService.deleteRole(id);
    return { message: 'Đã xoá vai trò' };
  }
}