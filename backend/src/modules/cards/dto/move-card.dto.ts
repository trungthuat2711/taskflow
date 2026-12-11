import { IsInt, IsOptional, Min } from 'class-validator';

export class MoveCardDto {
  @IsInt()
  @Min(1)
  listId: number;

  @IsOptional()
  @IsInt()
  @Min(1)
  afterCardId?: number | null;
}
