import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsString,
  IsNotEmpty,
  IsNumber,
  IsPositive,
  IsInt,
  Min,
  IsUrl,
  IsOptional,
  MaxLength,
} from 'class-validator';

export class CreateProductDto {
  @ApiProperty({ example: 'Wireless Headphones', description: 'Ürün adı' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  name: string;

  @ApiProperty({
    example: 'High quality wireless headphones with noise cancellation',
    description: 'Ürün açıklaması',
  })
  @IsString()
  @IsNotEmpty()
  description: string;

  @ApiProperty({ example: 299.99, description: 'Ürün fiyatı (TL)' })
  @IsNumber({ maxDecimalPlaces: 2 })
  @IsPositive()
  price: number;

  @ApiPropertyOptional({
    example: 'https://example.com/image.jpg',
    description: 'Ürün görsel URL',
  })
  @IsUrl()
  @IsOptional()
  imageUrl?: string;

  @ApiProperty({ example: 100, description: 'Stok adedi' })
  @IsInt()
  @Min(0)
  stock: number;
}
