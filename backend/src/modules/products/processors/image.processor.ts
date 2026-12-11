import { Processor, WorkerHost, OnWorkerEvent } from '@nestjs/bullmq';
import { Logger } from '@nestjs/common';
import { Job } from 'bullmq';

@Processor('image-processing')
export class ImageProcessor extends WorkerHost {
  private readonly logger = new Logger(ImageProcessor.name);

  async process(job: Job<{ productId: number; imageUrl: string }>): Promise<void> {
    this.logger.log(`Bắt đầu xử lý job ${job.id}: ${job.name}`);

    if (job.name === 'resize-thumbnail') {
      await new Promise((resolve) => setTimeout(resolve, 3000));
      this.logger.log(`Đã tạo thumbnail cho sản phẩm id=${job.data.productId}`);
    }
  }

  @OnWorkerEvent('completed')
  onCompleted(job: Job) {
    this.logger.log(`Job ${job.id} hoàn thành`);
  }

  @OnWorkerEvent('failed')
  onFailed(job: Job, error: Error) {
    this.logger.error(`Job ${job.id} thất bại: ${error.message}`);
  }
}