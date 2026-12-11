import { Injectable, NestMiddleware } from "@nestjs/common";
import { NextFunction, Request, Response } from "express";

@Injectable()
export class LoggerMiddleware implements NestMiddleware {
  use(req: Request, res: Response, next: NextFunction) {
    const time = Date.now();
    console.log(`[${time} ms] ${req.method} ${req.originalUrl}`);
    res.on('finish', () => {
      console.log(`[${time} ms] ${req.method} ${req.originalUrl} - ${res.statusCode}`);
    });
    next();
  }
}