import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { MoreThan, Not, Repository } from 'typeorm';
import { Card } from './entities/card.entity';
import { CreateCardDto } from './dto/create-card.dto';
import { UpdateCardDto } from './dto/update-card.dto';
import { ListsService } from '../lists/lists.service';
import { CloudinaryService } from '../cloudinary/cloudinary.service';
import { hasImageSignature } from 'src/common/utils/image-signature.util';
import { MoveCardDto } from './dto/move-card.dto';

const POSITION_STEP = 65536;

@Injectable()
export class CardsService {
  constructor(
    @InjectRepository(Card) private readonly repo: Repository<Card>,
    private readonly listsService: ListsService,
    private readonly cloudinaryService: CloudinaryService,
  ) {}

  async create(userId: number, listId: number, dto: CreateCardDto) {
    await this.listsService.findOneForUser(userId, listId);
    const last = await this.repo.findOne({
      where: { listId },
      order: { position: 'DESC', id: 'DESC' },
    });
    const position = last ? last.position + POSITION_STEP : POSITION_STEP;
    return this.repo.save(
      this.repo.create({
        title: dto.title,
        description: dto.description ?? null,
        listId,
        position,
      }),
    );
  }

  async findAllInList(userId: number, listId: number) {
    await this.listsService.findOneForUser(userId, listId);
    return this.repo.find({
      where: { listId },
      order: { position: 'ASC', id: 'ASC' },
    });
  }

  async findOneForUser(userId: number, id: number): Promise<Card> {
    const card = await this.repo.findOne({
      where: { id, list: { board: { workspace: { ownerId: userId } } } },
    });
    if (!card) throw new NotFoundException('Không tìm thấy card');
    return card;
  }

  async update(userId: number, id: number, dto: UpdateCardDto) {
    const card = await this.findOneForUser(userId, id);
    if (dto.title !== undefined) card.title = dto.title;
    if (dto.description !== undefined) card.description = dto.description;
    return this.repo.save(card);
  }

  async remove(userId: number, id: number): Promise<void> {
    const card = await this.findOneForUser(userId, id);
    const publicId = card.imagePublicId;
    await this.repo.remove(card);
    if (publicId) await this.cloudinaryService.deleteImage(publicId);
  }

  async setImage(
    userId: number,
    id: number,
    file: Express.Multer.File,
  ): Promise<Card> {
    const card = await this.findOneForUser(userId, id);
    if (!hasImageSignature(file.buffer)) {
      throw new BadRequestException(
        'Tệp không phải ảnh JPG, PNG hoặc WEBP hợp lệ',
      );
    }

    const uploaded = await this.cloudinaryService.uploadImage(file, 'cards');
    const oldPublicId = card.imagePublicId;
    card.imageUrl = uploaded.secure_url;
    card.imagePublicId = uploaded.public_id;

    let saved: Card;
    try {
      saved = await this.repo.save(card);
    } catch (error) {
      await this.cloudinaryService.deleteImage(uploaded.public_id);
      throw error;
    }

    if (oldPublicId) await this.cloudinaryService.deleteImage(oldPublicId);
    return saved;
  }

  async removeImage(userId: number, id: number): Promise<Card> {
    const card = await this.findOneForUser(userId, id);
    if (!card.imagePublicId)
      throw new BadRequestException('Card này chưa có ảnh');

    const publicId = card.imagePublicId;
    card.imageUrl = null;
    card.imagePublicId = null;
    const saved = await this.repo.save(card);

    await this.cloudinaryService.deleteImage(publicId);
    return saved;
  }

  async move(userId: number, id: number, dto: MoveCardDto): Promise<Card> {
    const card = await this.findOneForUser(userId, id);
    await this.listsService.findOneForUser(userId, dto.listId);

    if (dto.afterCardId === id) {
      throw new BadRequestException('Không thể đặt card sau chính nó');
    }

    let prev: Card | null = null;
    if (dto.afterCardId != null) {
      prev = await this.repo.findOne({
        where: { id: dto.afterCardId, listId: dto.listId },
      });
      if (!prev) throw new NotFoundException('Không tìm thấy card đứng trước');
    }

    const next = await this.repo.findOne({
      where: {
        listId: dto.listId,
        id: Not(id),
        ...(prev ? { position: MoreThan(prev.position) } : {}),
      },
      order: { position: 'ASC', id: 'ASC' },
    });

    let position: number;
    if (prev && next) position = (prev.position + next.position) / 2;
    else if (prev) position = prev.position + POSITION_STEP;
    else if (next) position = next.position - POSITION_STEP;
    else position = POSITION_STEP;

    if (
      prev &&
      next &&
      !(position > prev.position && position < next.position)
    ) {
      throw new ConflictException(
        'Không còn chỗ trống để chèn, cần sắp xếp lại list',
      );
    }

    card.listId = dto.listId;
    card.position = position;
    return this.repo.save(card);
  }
}
