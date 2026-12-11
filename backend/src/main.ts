/* eslint-disable @typescript-eslint/no-explicit-any */
import { NestFactory, Reflector } from '@nestjs/core';
import { AppModule } from './app.module';
import {
  BadRequestException,
  ClassSerializerInterceptor,
  ValidationPipe,
} from '@nestjs/common';
import { HttpExceptionFilter } from './common/filters/http-exception.filter';
import { QueryFailedFilter } from './common/filters/query-failed.filter';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { ConfigService } from '@nestjs/config';
import { WinstonModule } from 'nest-winston';
import { winstonConfig } from './common/config/winston.config';
import { ExpressAdapter } from '@bull-board/express';
import { createBullBoard } from '@bull-board/api';
import { BullMQAdapter } from '@bull-board/api/bullMQAdapter';
import { getQueueToken } from '@nestjs/bullmq';
import { flattenValidationErrors } from './common/utils/validation-errors.util';
import cookieParser from 'cookie-parser';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    logger: WinstonModule.createLogger(winstonConfig),
  });

  app.use(cookieParser());

  const configService = app.get(ConfigService);

  app.setGlobalPrefix('api');

  const frontendOrigin = new URL(
    configService.get<string>('FRONTEND_URL') as string,
  ).origin;

  app.enableCors({
    origin: [frontendOrigin],
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    maxAge: 600,
  });

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      exceptionFactory: (errors) =>
        new BadRequestException({
          message: 'Dữ liệu không hợp lệ',
          errors: flattenValidationErrors(errors),
        }),
    }),
  );

  app.useGlobalInterceptors(new ClassSerializerInterceptor(app.get(Reflector)));

  app.useGlobalFilters(new HttpExceptionFilter(), new QueryFailedFilter());

  if (process.env.NODE_ENV !== 'production') {
    const config = new DocumentBuilder()
      .setTitle('Shop API')
      .setDescription('API học NestJS: sản phẩm, danh mục, xác thực')
      .setVersion('1.0')
      .addBearerAuth()
      .build();
    const document = SwaggerModule.createDocument(app, config);
    Object.values(document.paths).forEach((pathItem: any) => {
      Object.values(pathItem).forEach((operation: any) => {
        ['200', '201'].forEach((code) => {
          const response = operation.responses?.[code];
          const originalSchema =
            response?.content?.['application/json']?.schema;
          if (originalSchema) {
            response.content['application/json'].schema = {
              type: 'object',
              properties: {
                success: { type: 'boolean', example: true },
                data: originalSchema,
                timestamp: { type: 'string', format: 'date-time' },
              },
            };
          }
        });
      });
    });
    SwaggerModule.setup('docs', app, document, { useGlobalPrefix: true });
  }

  if (process.env.NODE_ENV !== 'production') {
    const serverAdapter = new ExpressAdapter();
    serverAdapter.setBasePath('/api/admin/queues');
    createBullBoard({
      queues: [new BullMQAdapter(app.get(getQueueToken('image-processing')))],
      serverAdapter,
    });
    app.use('/api/admin/queues', serverAdapter.getRouter());
  }

  await app.listen(configService.get<number>('PORT') ?? 4000, () => {
    console.log(
      `Server is running on port ${configService.get<number>('PORT') ?? 4000}`,
    );
  });
}
bootstrap();
