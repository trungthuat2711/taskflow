import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { BoardList } from './entities/list.entity';
import { CreateListDto } from './dto/create-list.dto';
import { UpdateListDto } from './dto/update-list.dto';
import { BoardsService } from '../boards/boards.service';

@Injectable()
export class ListsService {
  constructor(
    @InjectRepository(BoardList) private readonly repo: Repository<BoardList>,
    private readonly boardsService: BoardsService,
  ) {}

  async create(userId: number, boardId: number, dto: CreateListDto) {
    await this.boardsService.findOneForUser(userId, boardId);
    return this.repo.save(this.repo.create({ name: dto.name, boardId }));
  }

  async findAllInBoard(userId: number, boardId: number) {
    await this.boardsService.findOneForUser(userId, boardId);
    return this.repo.find({ where: { boardId }, order: { createdAt: 'ASC' } });
  }

  async findOneForUser(userId: number, id: number): Promise<BoardList> {
    const list = await this.repo.findOne({
      where: { id, board: { workspace: { ownerId: userId } } },
    });
    if (!list) throw new NotFoundException('Không tìm thấy list');
    return list;
  }

  async update(userId: number, id: number, dto: UpdateListDto) {
    const list = await this.findOneForUser(userId, id);
    list.name = dto.name;
    return this.repo.save(list);
  }

  async remove(userId: number, id: number): Promise<void> {
    const list = await this.findOneForUser(userId, id);
    await this.repo.remove(list);
  }
}
