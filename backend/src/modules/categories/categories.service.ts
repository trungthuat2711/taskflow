import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Category } from './entities/category.entity';
import { FindOptionsOrder, FindOptionsWhere, ILike, Repository } from 'typeorm';
import { CategoryDto } from './dto/category.dto';
import { Product } from '../products/entities/product.entity';
import { CategoryQueryDto } from './dto/CategoryQueryDto';
import { buildMeta, escapeLike, Paginated, parseSort } from 'src/common/utils/pagination.util';

const CATEGORY_SORT_FIELDS = ['name', 'id'] as const;

@Injectable()
export class CategoriesService {
  constructor(
    @InjectRepository(Category)
    private readonly categoryRepository: Repository<Category>,
    @InjectRepository(Product)
    private readonly productRepository: Repository<Product>,
  ) {}

  async findAll(query: CategoryQueryDto): Promise<Paginated<Category>> {
    const { page, limit } = query;
    const { field, order } = parseSort(query.sort, CATEGORY_SORT_FIELDS, {
      field: 'id',
      order: 'DESC',
    });
    const search = query.search?.trim();
    const where: FindOptionsWhere<Category> = search
      ? { name: ILike(`%${escapeLike(search)}%`) }
      : {};
    const orderBy = (
      field === 'id' ? { id: order } : { [field]: order, id: 'ASC' }
    ) as FindOptionsOrder<Category>;
    const [items, total] = await this.categoryRepository.findAndCount({
      where,
      order: orderBy,
    });

    return { items, meta: buildMeta(page, limit, total)  }
  }

  async findOne(id: number): Promise<Category> {
    const category = await this.categoryRepository.findOneBy({ id });
    if (!category) {
      throw new NotFoundException(`Không tìm thấy danh mục id = ${id}`);
    }
    return category;
  }

  async create(data: CategoryDto): Promise<Category> {
    const newCategory = this.categoryRepository.create(data);
    return this.categoryRepository.save(newCategory);
  }

  async remove(id: number): Promise<Category> {
    const category = await this.findOne(id);
    const productCount = await this.productRepository.count({
      where: { category: { id } },
    });
    if (productCount > 0) {
      throw new ConflictException(
        `Không thể xoá: còn ${productCount} sản phẩm đang thuộc danh mục này`,
      );
    }
    return this.categoryRepository.remove(category);
  }

  async updateName(id: number, data: CategoryDto): Promise<Category> {
    const category = await this.findOne(id);
    category.name = data.name;
    return this.categoryRepository.save(category);
  }
}
