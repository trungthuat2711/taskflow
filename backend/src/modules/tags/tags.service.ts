import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreateTagDto } from './dto/create-tag.dto';
import { UpdateTagDto } from './dto/update-tag.dto';
import { FindOptionsOrder, FindOptionsWhere, ILike, Repository } from 'typeorm';
import { Tag } from './entities/tag.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { TagQueryDto } from './dto/TagQueryDto';
import { buildMeta, escapeLike, Paginated, parseSort } from 'src/common/utils/pagination.util';

const TAG_SORT_FIELDS = ['name', 'id'] as const;

@Injectable()
export class TagsService {
  constructor(
    @InjectRepository(Tag)
    private readonly tagRepository: Repository<Tag>,
  ) {}

  async create(data: CreateTagDto) {
    const newTag = this.tagRepository.create(data);
    return this.tagRepository.save(newTag);
  }

  async findAll(query: TagQueryDto): Promise<Paginated<Tag>> {
    const { page, limit } = query;
    const { field, order } = parseSort(query.sort, TAG_SORT_FIELDS, {
      field: 'id',
      order: 'DESC',
    });
    const search = query.search?.trim();
    const where: FindOptionsWhere<Tag> = search
      ? { name: ILike(`%${escapeLike(search)}%`) }
      : {};
    const orderBy = (
      field === 'id' ? { id: order } : { [field]: order, id: 'ASC' }
    ) as FindOptionsOrder<Tag>;
    const [items, total] = await this.tagRepository.findAndCount({
      where,
      order: orderBy,
    });

    return { items, meta: buildMeta(page, limit, total) };
  }

  async findOne(id: number) {
    const tag = await this.tagRepository.findOne({ where: { id } });
    if (!tag) {
      throw new NotFoundException(`Không tìm thấy tag id = ${id}`);
    }
    return tag;
  }

  async update(id: number, updateTagDto: UpdateTagDto) {
    const tag = await this.findOne(id);
    tag.name = updateTagDto.name;
    return this.tagRepository.save(tag);
  }

  async remove(id: number) {
    const tag = await this.tagRepository.findOne({
      where: { id },
      relations: { products: true },
    });
    if (!tag) {
      throw new NotFoundException(`Không tìm thấy tag id = ${id}`);
    }
    if (tag.products.length > 0) {
      throw new ConflictException(
        `Không thể xoá: còn ${tag.products.length} sản phẩm đang gắn tag này`,
      );
    }
    return this.tagRepository.remove(tag);
  }
}
