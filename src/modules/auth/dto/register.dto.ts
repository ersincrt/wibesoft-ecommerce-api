import { ApiProperty } from '@nestjs/swagger';
import {
  IsEmail,
  IsString,
  IsNotEmpty,
  MinLength,
  MaxLength,
} from 'class-validator';

export class RegisterDto {
  @ApiProperty({ example: 'Ahmet Yılmaz', description: 'Ad soyad' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  name: string;

  @ApiProperty({ example: 'ahmet@example.com', description: 'E-posta adresi' })
  @IsEmail()
  @IsNotEmpty()
  email: string;

  @ApiProperty({ example: 'securePass123', description: 'Şifre (min 6 karakter)' })
  @IsString()
  @MinLength(6)
  @MaxLength(100)
  password: string;
}
