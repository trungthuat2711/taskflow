import { BadRequestException } from '@nestjs/common';
import { Request } from 'express';
import { memoryStorage } from 'multer';

const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

export const imageUploadOptions = {
  storage: memoryStorage(),

  fileFilter: (
    req: Request,
    file: Express.Multer.File,
    cb: (error: Error | null, acceptFile: boolean) => void,
  ) => {
    if (!ALLOWED_IMAGE_TYPES.includes(file.mimetype)) {
      return cb(new BadRequestException('Chỉ chấp nhận ảnh JPG, PNG, WEBP'), false);
    }
    cb(null, true);
  },

  limits: { fileSize: 2 * 1024 * 1024 },
};
