import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Board } from './entities/board.entity';
import { Repository } from 'typeorm';
import { WorkspacesService } from '../workspaces/workspaces.service';
import { UpdateBoardDto } from './dto/update-board.dto';
import { CreateBoardDto } from './dto/create-board.dto';

@Injectable()
export class BoardsService {
  constructor(
    @InjectRepository(Board) private readonly repo: Repository<Board>,
    private readonly workspacesService: WorkspacesService,
  ) {}

  async create(userId: number, workspaceId: number, dto: CreateBoardDto) {
    await this.workspacesService.findOneForUser(userId, workspaceId);
    return this.repo.save(this.repo.create({ name: dto.name, workspaceId }));
  }

  async findAllInWorkspace(userId: number, workspaceId: number) {
    await this.workspacesService.findOneForUser(userId, workspaceId);
    return this.repo.find({
      where: { workspaceId },
      order: { createdAt: 'DESC' },
    });
  }

  async findOneForUser(userId: number, id: number): Promise<Board> {
    const board = await this.repo.findOne({
      where: { id, workspace: { ownerId: userId } },
    });
    if (!board) throw new NotFoundException('Không tìm thấy board');
    return board;
  }

  async update(userId: number, id: number, dto: UpdateBoardDto) {
    const board = await this.findOneForUser(userId, id);
    board.name = dto.name;
    return this.repo.save(board);
  }

  async remove(userId: number, id: number): Promise<void> {
    const board = await this.findOneForUser(userId, id);
    await this.repo.remove(board);
  }
}
