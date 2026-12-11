import { ArgumentsHost, Catch, ExceptionFilter, HttpException, Logger } from '@nestjs/common';
import { Request, Response } from 'express';
import { GoogleAuthService } from '../google-auth.service';

@Catch()
export class GoogleCallbackExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(GoogleCallbackExceptionFilter.name);

  constructor(private readonly googleAuthService: GoogleAuthService) {}

  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const req = ctx.getRequest<Request>();
    const res = ctx.getResponse<Response>();

    if (!(exception instanceof HttpException)) {
      this.logger.error(`Lỗi không mong đợi ở callback Google: ${(exception as Error)?.message}`);
    }

    const reason = req.query.error === 'access_denied' ? 'google_denied' : 'google_failed';
    res.redirect(this.googleAuthService.frontendUrl('/login', { error: reason }));
  }
}