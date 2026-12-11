import { Body, Controller, Delete, Get, HttpCode, Param, ParseIntPipe, Patch, Post, UseGuards } from '@nestjs/common';
import { WorkspacesService } from './workspaces.service';
import { CurrentUser } from 'src/common/decorators/current-user.decorator';
import { CreateWorkspaceDto } from './dto/create-workspace.dto';
import { UpdateWorkspaceDto } from './dto/update-workspace.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';

@Controller('workspaces')
@UseGuards(JwtAuthGuard)
@ApiTags('workspaces')
@ApiBearerAuth()
export class WorkspacesController {
  constructor(private readonly service: WorkspacesService) {}
  @Post() create(
    @CurrentUser('userId') userId: number,
    @Body() dto: CreateWorkspaceDto,
  ) {
    return this.service.create(userId, dto);
  }
  @Get() findAll(@CurrentUser('userId') userId: number) {
    return this.service.findAllForUser(userId);
  }
  @Get(':id') findOne(
    @CurrentUser('userId') userId: number,
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.service.findOneForUser(userId, id);
  }
  @Patch(':id') update(
    @CurrentUser('userId') userId: number,
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateWorkspaceDto,
  ) {
    return this.service.update(userId, id, dto);
  }
  @Delete(':id') @HttpCode(204) remove(
    @CurrentUser('userId') userId: number,
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.service.remove(userId, id);
  }
}
