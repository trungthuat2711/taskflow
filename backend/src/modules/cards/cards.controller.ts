import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { ApiBearerAuth, ApiBody, ApiConsumes, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from 'src/common/decorators/current-user.decorator';
import { CardsService } from './cards.service';
import { CreateCardDto } from './dto/create-card.dto';
import { UpdateCardDto } from './dto/update-card.dto';
import { FileInterceptor } from '@nestjs/platform-express';
import { imageUploadOptions } from 'src/common/config/multer.config';
import { MoveCardDto } from './dto/move-card.dto';

@ApiTags('cards')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller()
export class CardsController {
  constructor(private readonly service: CardsService) {}
  @Post('lists/:listId/cards')
  create(
    @CurrentUser('userId') userId: number,
    @Param('listId', ParseIntPipe) listId: number,
    @Body() dto: CreateCardDto,
  ) {
    return this.service.create(userId, listId, dto);
  }

  @Get('lists/:listId/cards')
  findAll(
    @CurrentUser('userId') userId: number,
    @Param('listId', ParseIntPipe) listId: number,
  ) {
    return this.service.findAllInList(userId, listId);
  }

  @Get('cards/:id')
  findOne(
    @CurrentUser('userId') userId: number,
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.service.findOneForUser(userId, id);
  }

  @Patch('cards/:id')
  update(
    @CurrentUser('userId') userId: number,
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateCardDto,
  ) {
    return this.service.update(userId, id, dto);
  }

  @Delete('cards/:id')
  @HttpCode(204)
  remove(
    @CurrentUser('userId') userId: number,
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.service.remove(userId, id);
  }

  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: { image: { type: 'string', format: 'binary' } },
      required: ['image'],
    },
  })
  @Post('cards/:id/image')
  @UseInterceptors(FileInterceptor('image', imageUploadOptions))
  setImage(
    @CurrentUser('userId') userId: number,
    @Param('id', ParseIntPipe) id: number,
    @UploadedFile() file: Express.Multer.File,
  ) {
    if (!file) {
      throw new BadRequestException('Thiếu file ảnh (field tên "image")');
    }
    return this.service.setImage(userId, id, file);
  }

  @Delete('cards/:id/image')
  removeImage(
    @CurrentUser('userId') userId: number,
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.service.removeImage(userId, id);
  }

  @Patch('cards/:id/move')
  move(
    @CurrentUser('userId') userId: number,
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: MoveCardDto,
  ) {
    return this.service.move(userId, id, dto);
  }
}
