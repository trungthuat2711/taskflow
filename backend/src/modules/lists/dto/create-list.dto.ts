import { IsNotEmpty, IsString, MaxLength } from 'class-validator';

export class CreateListDto {
  @IsNotEmpty()
  @IsString()
  @MaxLength(100)
  name: string;
}