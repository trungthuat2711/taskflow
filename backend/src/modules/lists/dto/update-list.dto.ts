import { IsNotEmpty, IsString, MaxLength } from 'class-validator';

export class UpdateListDto {
  @IsNotEmpty()
  @IsString()
  @MaxLength(100)
  name: string;
}