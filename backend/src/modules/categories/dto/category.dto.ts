import { IsNotEmpty, IsString, MinLength } from "class-validator";

export class CategoryDto {
  @IsNotEmpty()
  @MinLength(2)
  @IsString()
  name: string;
}