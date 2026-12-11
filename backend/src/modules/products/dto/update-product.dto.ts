import { IsNotEmpty, IsNumber, IsPositive } from "class-validator";

export class UpdateProductDto {
  @IsNotEmpty()
  @IsNumber()
  @IsPositive()
  price: number;
}