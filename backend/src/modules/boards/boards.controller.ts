import { Body, Controller, Delete, Get, HttpCode, Param, ParseIntPipe, Patch, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { BoardsService } from './boards.service';
import { CurrentUser } from 'src/common/decorators/current-user.decorator';
import { CreateBoardDto } from './dto/create-board.dto';
import { UpdateBoardDto } from './dto/update-board.dto';

@ApiTags('boards')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller()
export class BoardsController {
  constructor(private readonly service: BoardsService) {}
  @Post('workspaces/:workspaceId/boards')
  create(
    @CurrentUser('userId') userId: number,
    @Param('workspaceId', ParseIntPipe) workspaceId: number,
    @Body() dto: CreateBoardDto,
  ) {
    return this.service.create(userId, workspaceId, dto);
  }
  @Get('workspaces/:workspaceId/boards')
  findAll(
    @CurrentUser('userId') userId: number,
    @Param('workspaceId', ParseIntPipe) workspaceId: number,
  ) {
    return this.service.findAllInWorkspace(userId, workspaceId);
  }
  @Get('boards/:id')
  findOne(
    @CurrentUser('userId') userId: number,
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.service.findOneForUser(userId, id);
  }
  @Patch('boards/:id')
  update(
    @CurrentUser('userId') userId: number,
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateBoardDto,
  ) {
    return this.service.update(userId, id, dto);
  }
  @Delete('boards/:id')
  @HttpCode(204)
  remove(
    @CurrentUser('userId') userId: number,
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.service.remove(userId, id);
  }
}
