import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  ParseUUIDPipe,
  UseGuards,
  Request,
  HttpCode,
  HttpStatus,
  UseInterceptors,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiParam,
} from '@nestjs/swagger';
import { CartService } from './cart.service';
import { AddToCartDto } from './dto/add-to-cart.dto';
import { UpdateCartItemDto } from './dto/update-cart-item.dto';
import { CartResponseDto } from './dto/cart-response.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { LoggingInterceptor } from '../../common/interceptors/logging.interceptor';
import { User } from '../auth/entities/user.entity';

interface RequestWithUser extends Request {
  user: User;
}

@ApiTags('cart')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@UseInterceptors(LoggingInterceptor)
@Controller('cart')
export class CartController {
  constructor(private readonly cartService: CartService) {}

  @Get()
  @ApiOperation({ summary: 'Sepeti görüntüle' })
  @ApiResponse({ status: 200, type: CartResponseDto })
  getCart(@Request() req: RequestWithUser): Promise<CartResponseDto> {
    return this.cartService.getCart(req.user.id);
  }

  @Post('items')
  @ApiOperation({ summary: 'Sepete ürün ekle' })
  @ApiResponse({ status: 201, type: CartResponseDto })
  @ApiResponse({ status: 400, description: 'Yetersiz stok' })
  @ApiResponse({ status: 404, description: 'Ürün bulunamadı' })
  addItem(
    @Request() req: RequestWithUser,
    @Body() dto: AddToCartDto,
  ): Promise<CartResponseDto> {
    return this.cartService.addItem(req.user.id, dto);
  }

  @Put('items/:itemId')
  @ApiOperation({ summary: 'Sepetteki ürün adedini güncelle' })
  @ApiParam({ name: 'itemId', type: 'string', format: 'uuid' })
  @ApiResponse({ status: 200, type: CartResponseDto })
  updateItem(
    @Request() req: RequestWithUser,
    @Param('itemId', ParseUUIDPipe) itemId: string,
    @Body() dto: UpdateCartItemDto,
  ): Promise<CartResponseDto> {
    return this.cartService.updateItem(req.user.id, itemId, dto);
  }

  @Delete('items/:itemId')
  @ApiOperation({ summary: 'Sepetten ürün çıkar' })
  @ApiParam({ name: 'itemId', type: 'string', format: 'uuid' })
  @ApiResponse({ status: 200, type: CartResponseDto })
  removeItem(
    @Request() req: RequestWithUser,
    @Param('itemId', ParseUUIDPipe) itemId: string,
  ): Promise<CartResponseDto> {
    return this.cartService.removeItem(req.user.id, itemId);
  }
}
