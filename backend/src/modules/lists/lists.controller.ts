import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from 'src/common/decorators/current-user.decorator';
import { ListsService } from './lists.service';
import { CreateListDto } from './dto/create-list.dto';
import { UpdateListDto } from './dto/update-list.dto';

@ApiTags('lists')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller()
export class ListsController {
  constructor(private readonly service: ListsService) {}

  @Post('boards/:boardId/lists')
  create(
    @CurrentUser('userId') userId: number,
    @Param('boardId', ParseIntPipe) boardId: number,
    @Body() dto: CreateListDto,
  ) {
    return this.service.create(userId, boardId, dto);
  }

  @Get('boards/:boardId/lists')
  findAll(
    @CurrentUser('userId') userId: number,
    @Param('boardId', ParseIntPipe) boardId: number,
  ) {
    return this.service.findAllInBoard(userId, boardId);
  }

  @Get('lists/:id')
  findOne(
    @CurrentUser('userId') userId: number,
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.service.findOneForUser(userId, id);
  }

  @Patch('lists/:id')
  update(
    @CurrentUser('userId') userId: number,
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateListDto,
  ) {
    return this.service.update(userId, id, dto);
  }

  @Delete('lists/:id')
  @HttpCode(204)
  remove(
    @CurrentUser('userId') userId: number,
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.service.remove(userId, id);
  }
}
