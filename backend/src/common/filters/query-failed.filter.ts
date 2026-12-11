import { ArgumentsHost, Catch, ExceptionFilter } from "@nestjs/common";
import { Response } from "express";
import { QueryFailedError } from "typeorm";

@Catch(QueryFailedError)
export class QueryFailedFilter implements ExceptionFilter {
  catch(exception: QueryFailedError & { code?: string }, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();

    let status = 400;
    let message = "Yêu cầu không hợp lệ";

    switch (exception.code) {
      case "23503":
        status = 409;
        message = "ID tham chiếu không tồn tại, hoặc bản ghi này đang được liên kết bởi dữ liệu khác nên không thể xoá";
        break;
      case "23505":
        status = 409;
        message = "Dữ liệu đã tồn tại";
        break;
      default:
        message = "Lỗi truy vấn cơ sở dữ liệu";
    }

    response.status(status).json({
      statusCode: status,
      message,
    })
  }
}