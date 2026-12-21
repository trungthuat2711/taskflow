import {
  BadRequestException,
  Controller,
  Delete,
  Patch,
  Post,
  Req,
  UploadedFile,
  UseGuards,
  UseInterceptors,
  Body,
  Param,
  ParseIntPipe,
} from '@nestjs/common';
import { UsersService } from './users.service';
import { FileInterceptor } from '@nestjs/platform-express';
import { imageUploadOptions } from 'src/common/config/multer.config';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { ApiTags, ApiBearerAuth, ApiConsumes, ApiBody } from '@nestjs/swagger';
import { AssignRoleDto } from './dto/assign-role.dto';
import { PERMISSIONS } from '../rbac/rbac.constants';
import { PermissionsGuard } from 'src/common/guards/permissions.guard';
import { RequirePermissions } from 'src/common/decorators/require-permissions.decorator';

@ApiTags('users')
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @ApiBearerAuth()
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: { avatar: { type: 'string', format: 'binary' } },
      required: ['avatar'],
    },
  })
  @UseGuards(JwtAuthGuard)
  @UseInterceptors(FileInterceptor('avatar', imageUploadOptions))
  @Post('/avatar')
  async updateAvatar(@Req() req, @UploadedFile() file: Express.Multer.File) {
    if (!file) {
      throw new BadRequestException('Thiếu file ảnh (field tên "avatar")');
    }
    return await this.usersService.updateAvatar(req.user.userId, file);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Delete('/avatar')
  async deleteAvatar(@Req() req) {
    return await this.usersService.deleteAvatar(req.user.userId);
  }

  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermissions(PERMISSIONS.USER_ASSIGN_ROLE)
  @Patch('/:id/role')
  assignRole(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: AssignRoleDto,
    @Req() req,
  ) {
    return this.usersService.assignRole(id, dto.roleId, {
      userId: req.user.userId,
      roleId: req.user.roleId,
    });
  }
}
