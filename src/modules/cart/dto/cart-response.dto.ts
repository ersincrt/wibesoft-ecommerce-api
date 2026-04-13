import { ApiProperty } from '@nestjs/swagger';
import { ProductResponseDto } from '../../products/dto/product-response.dto';

export class CartItemResponseDto {
  @ApiProperty()
  id: string;

  @ApiProperty({ type: () => ProductResponseDto })
  product: ProductResponseDto;

  @ApiProperty()
  quantity: number;

  @ApiProperty()
  subtotal: number;

  @ApiProperty()
  createdAt: Date;
}

export class CartResponseDto {
  @ApiProperty()
  id: string;

  @ApiProperty({ type: () => [CartItemResponseDto] })
  items: CartItemResponseDto[];

  @ApiProperty()
  totalAmount: number;

  @ApiProperty()
  totalItems: number;

  @ApiProperty()
  updatedAt: Date;
}
