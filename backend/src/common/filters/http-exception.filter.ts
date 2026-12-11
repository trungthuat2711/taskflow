import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
} from '@nestjs/common';
import { Response } from 'express';

@Catch(HttpException)
export class HttpExceptionFilter implements ExceptionFilter {
  catch(exception: HttpException, host: ArgumentsHost) {
    const response = host.switchToHttp().getResponse<Response>();
    const status = exception.getStatus();
    const payload = exception.getResponse();

    let message: string;
    let errors: Record<string, string[]> | undefined;

    if (typeof payload === 'string') {
      message = payload;
    } else {
      const body = payload as {
        message?: string | string[];
        errors?: Record<string, string[]>;
      };
      message = Array.isArray(body.message)
        ? body.message.join('; ')
        : (body.message ?? exception.message);
      errors = body.errors;
    }

    response.status(status).json({
      statusCode: status,
      message,
      ...(errors ? { errors } : {}),
    });
  }
}
