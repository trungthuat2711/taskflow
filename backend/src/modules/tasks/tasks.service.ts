import { Inject, Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { Product } from '../products/entities/product.entity';
import { Cache } from 'cache-manager';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

@Injectable()
export class TasksService {
  private readonly logger = new Logger(TasksService.name);

  constructor(
    @InjectRepository(Product)
    private readonly productRepository: Repository<Product>,
    @Inject(CACHE_MANAGER) private readonly cacheManager: Cache
  ) {}

  @Cron(CronExpression.EVERY_HOUR)
  async refreshFeaturedProductsCache() {
    this.logger.log('Làm mới cache sản phẩm nổi bật...');
    const products = await this.productRepository.find({
      order: { createdAt: 'DESC' },
      take: 10,
    });
    await this.cacheManager.set('products:featured', products, 60 * 60 * 1000);
  }
}
