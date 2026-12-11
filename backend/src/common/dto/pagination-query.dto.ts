import { Type } from 'class-transformer';
import { IsInt, IsOptional, IsString, Matches, Max, MaxLength, Min } from 'class-validator';

export class PaginationQueryDto {
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page: number = 1;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  limit: number = 20;

  @IsOptional()
  @Matches(/^[A-Za-z]+:(asc|desc)$/i, { message: 'sort phải có dạng <trường>:<asc|desc>' })
  sort?: string;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  search?: string;
}