import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Workspace } from './entities/workspace.entity';
import { CreateWorkspaceDto } from './dto/create-workspace.dto';
import { UpdateWorkspaceDto } from './dto/update-workspace.dto';

@Injectable()
export class WorkspacesService {
  constructor(
    @InjectRepository(Workspace) private readonly repo: Repository<Workspace>,
  ) {}

  create(userId: number, dto: CreateWorkspaceDto) {
    return this.repo.save(
      this.repo.create({ name: dto.name, ownerId: userId }),
    );
  }

  findAllForUser(userId: number) {
    return this.repo.find({
      where: { ownerId: userId },
      order: { createdAt: 'DESC' },
    });
  }

  async findOneForUser(userId: number, id: number): Promise<Workspace> {
    const ws = await this.repo.findOne({ where: { id, ownerId: userId } });
    if (!ws) throw new NotFoundException('Không tìm thấy workspace');
    return ws;
  }

  async update(userId: number, id: number, dto: UpdateWorkspaceDto) {
    const ws = await this.findOneForUser(userId, id);
    ws.name = dto.name;
    return this.repo.save(ws);
  }

  async remove(userId: number, id: number): Promise<void> {
    const ws = await this.findOneForUser(userId, id);
    await this.repo.remove(ws);
  }
}
