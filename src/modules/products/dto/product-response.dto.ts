import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class ProductResponseDto {
  @ApiProperty({ example: 'uuid-string' })
  id: string;

  @ApiProperty({ example: 'Wireless Headphones' })
  name: string;

  @ApiProperty({ example: 'High quality wireless headphones' })
  description: string;

  @ApiProperty({ example: 299.99 })
  price: number;

  @ApiPropertyOptional({ example: 'https://example.com/image.jpg' })
  imageUrl: string;

  @ApiProperty({ example: 100 })
  stock: number;

  @ApiProperty()
  createdAt: Date;

  @ApiProperty()
  updatedAt: Date;
}
