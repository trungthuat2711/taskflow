import { Module } from '@nestjs/common';
import { ProductsService } from './products.service';
import { ProductsController } from './products.controller';
import { Product } from './entities/product.entity';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CategoriesModule } from '../categories/categories.module';
import { CloudinaryModule } from '../cloudinary/cloudinary.module';
import { BullModule } from '@nestjs/bullmq';
import { ImageProcessor } from './processors/image.processor';

@Module({
  imports: [
    TypeOrmModule.forFeature([Product]),
    CategoriesModule,
    CloudinaryModule,
    BullModule.registerQueue({ name: 'image-processing' }),
  ],
  controllers: [ProductsController],
  providers: [ProductsService, ImageProcessor],
})
export class ProductsModule {}
