import { ApiProperty } from '@nestjs/swagger';
import { IsUUID, IsInt, Min, IsNotEmpty } from 'class-validator';

export class AddToCartDto {
  @ApiProperty({ example: 'uuid-of-product', description: 'Ürün ID' })
  @IsUUID()
  @IsNotEmpty()
  productId: string;

  @ApiProperty({ example: 1, description: 'Eklenecek adet', default: 1 })
  @IsInt()
  @Min(1)
  quantity: number;
}
