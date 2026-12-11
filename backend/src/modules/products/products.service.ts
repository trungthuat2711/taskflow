import {
  BadRequestException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Product } from './entities/product.entity';
import { FindOptionsOrder, FindOptionsWhere, ILike, Repository } from 'typeorm';
import { CategoriesService } from '../categories/categories.service';
import { CloudinaryService } from '../cloudinary/cloudinary.service';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { Cache } from 'cache-manager';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { InjectQueue } from '@nestjs/bullmq';
import { Queue } from 'bullmq';
import { ProductQueryDto } from './dto/product-query.dto';
import {
  buildMeta,
  escapeLike,
  Paginated,
  parseSort,
} from 'src/common/utils/pagination.util';
import { Logger } from '@nestjs/common';
import { createHash } from 'crypto';

const PRODUCT_SORT_FIELDS = ['createdAt', 'price', 'name', 'id'] as const;
const LIST_VERSION_KEY = 'products:list:version';
const LIST_TTL_MS = 30 * 1000;

@Injectable()
export class ProductsService {
  constructor(
    @InjectRepository(Product)
    private readonly productRepository: Repository<Product>,
    private readonly categoryService: CategoriesService,
    private readonly cloudinaryService: CloudinaryService,
    private readonly eventEmitter: EventEmitter2,
    @Inject(CACHE_MANAGER) private readonly cacheManager: Cache,
    @InjectQueue('image-processing') private readonly imageQueue: Queue,
  ) {}

  private readonly logger = new Logger(ProductsService.name);

  private async listCacheKey(query: ProductQueryDto): Promise<string> {
    const version =
      (await this.cacheManager.get<number>(LIST_VERSION_KEY)) ?? 0;
    const params = JSON.stringify({
      page: query.page,
      limit: query.limit,
      sort: query.sort ?? '',
      search: query.search?.trim().toLowerCase() ?? '',
      categoryId: query.categoryId ?? null,
    });
    const hash = createHash('sha256').update(params).digest('hex');
    return `products:list:v${version}:${hash}`;
  }

  private async invalidateProductLists(): Promise<void> {
    await this.cacheManager.set(
      LIST_VERSION_KEY,
      Date.now(),
      7 * 24 * 60 * 60 * 1000,
    );
  }

  async queryProducts(query: ProductQueryDto): Promise<Paginated<Product>> {
    const { page, limit } = query;
    const { field, order } = parseSort(query.sort, PRODUCT_SORT_FIELDS, {
      field: 'createdAt',
      order: 'DESC',
    });

    const base: FindOptionsWhere<Product> = query.categoryId
      ? { category: { id: query.categoryId } }
      : {};

    const search = query.search?.trim();
    const where: FindOptionsWhere<Product>[] = search
      ? [
          { ...base, name: ILike(`%${escapeLike(search)}%`) },
          { ...base, description: ILike(`%${escapeLike(search)}%`) },
        ]
      : [base];

    const orderBy = (
      field === 'id' ? { id: order } : { [field]: order, id: 'ASC' }
    ) as FindOptionsOrder<Product>;

    const [items, total] = await this.productRepository.findAndCount({
      where,
      relations: { category: true, tags: true },
      order: orderBy,
      skip: (page - 1) * limit,
      take: limit,
    });

    return { items, meta: buildMeta(page, limit, total) };
  }

  async findAll(query: ProductQueryDto): Promise<Paginated<Product>> {
    let key: string | undefined;
    try {
      key = await this.listCacheKey(query);
      const cached = await this.cacheManager.get<Paginated<Product>>(key);
      if (cached) {
        return cached;
      }
    } catch (error) {
      this.logger.warn(`Cache lỗi, tra DB: ${error.message}`);
    }

    const result = await this.queryProducts(query);

    if (key) {
      try {
        await this.cacheManager.set(key, result, LIST_TTL_MS);
      } catch (error) {
        this.logger.warn(`Ghi cache lỗi: ${error.message}`);
      }
    }

    return result;
  }

  async findOne(id: number): Promise<Product> {
    const product = await this.productRepository.findOne({
      where: { id },
      relations: { category: true, tags: true },
    });
    if (!product) {
      throw new NotFoundException(`Không tìm thấy sản phẩm id = ${id}`);
    }
    return product;
  }

  async create(data: CreateProductDto): Promise<Product> {
    await this.categoryService.findOne(data.categoryId);
    const newProduct = this.productRepository.create({
      name: data.name,
      price: data.price,
      description: data.description,
      category: { id: data.categoryId },
      tags: data.tagIds.map((id) => ({ id })),
    });
    const saved = await this.productRepository.save(newProduct);
    await this.invalidateProductLists();

    this.eventEmitter.emit('ProductCreatedEvent', saved);

    return saved;
  }

  async remove(id: number): Promise<Product> {
    const product = await this.findOne(id);
    const saved = await this.productRepository.remove(product);

    await this.invalidateProductLists();
    return saved;
  }

  async updatePrice(id: number, data: UpdateProductDto): Promise<Product> {
    const product = await this.findOne(id);
    product.price = data.price;
    const saved = await this.productRepository.save(product);

    await this.invalidateProductLists();
    return saved;
  }

  async updateImage(id: number, file: Express.Multer.File): Promise<Product> {
    const product = await this.findOne(id);

    const uploaded = await this.cloudinaryService.uploadImage(file, 'products');

    const oldPublicId = product.imagePublicId;
    product.imageUrl = uploaded.secure_url;
    product.imagePublicId = uploaded.public_id;

    let saved: Product;
    try {
      saved = await this.productRepository.save(product);
    } catch (error) {
      await this.cloudinaryService.deleteImage(uploaded.public_id);
      throw error;
    }

    if (oldPublicId) {
      await this.cloudinaryService.deleteImage(oldPublicId);
    }

    await this.invalidateProductLists();

    await this.imageQueue.add(
      'resize-thumbnail',
      { productId: saved.id, imageUrl: uploaded.secure_url },
      {
        attempts: 3,
        backoff: {
          type: 'exponential',
          delay: 1000,
        },
      },
    );

    return saved;
  }

  async deleteImage(id: number): Promise<Product> {
    const product = await this.findOne(id);

    if (!product.imagePublicId) {
      throw new BadRequestException('Sản phẩm này chưa có ảnh');
    }

    const publicId = product.imagePublicId;
    product.imageUrl = null;
    product.imagePublicId = null;
    const saved = await this.productRepository.save(product);

    await this.cloudinaryService.deleteImage(publicId);
    await this.invalidateProductLists();
    return saved;
  }
}
