import { IsNotEmpty, IsString, MinLength } from 'class-validator';

export class UpdateTagDto {
  @IsNotEmpty()
  @IsString()
  @MinLength(3)
  name: string;
}
