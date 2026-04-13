import {
  Injectable,
  NotFoundException,
  BadRequestException,
  Logger,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Cart } from './entities/cart.entity';
import { CartItem } from './entities/cart-item.entity';
import { Product } from '../products/entities/product.entity';
import { AddToCartDto } from './dto/add-to-cart.dto';
import { UpdateCartItemDto } from './dto/update-cart-item.dto';
import { CartResponseDto } from './dto/cart-response.dto';

@Injectable()
export class CartService {
  private readonly logger = new Logger(CartService.name);

  constructor(
    @InjectRepository(Cart)
    private readonly cartRepository: Repository<Cart>,
    @InjectRepository(CartItem)
    private readonly cartItemRepository: Repository<CartItem>,
    @InjectRepository(Product)
    private readonly productRepository: Repository<Product>,
  ) {}

  async getOrCreateCart(userId: string): Promise<Cart> {
    let cart = await this.cartRepository.findOne({
      where: { user: { id: userId } },
      relations: ['items', 'items.product'],
    });

    if (!cart) {
      cart = this.cartRepository.create({ user: { id: userId }, items: [] });
      cart = await this.cartRepository.save(cart);
    }

    return cart;
  }

  async getCart(userId: string): Promise<CartResponseDto> {
    const cart = await this.getOrCreateCart(userId);
    return this.toCartResponse(cart);
  }

  async addItem(userId: string, dto: AddToCartDto): Promise<CartResponseDto> {
    const product = await this.productRepository.findOne({
      where: { id: dto.productId },
    });
    if (!product) {
      throw new NotFoundException(`ID: ${dto.productId} olan ürün bulunamadı`);
    }
    if (product.stock < dto.quantity) {
      throw new BadRequestException(
        `Yetersiz stok. Mevcut stok: ${product.stock}`,
      );
    }

    const cart = await this.getOrCreateCart(userId);

    const existingItem = cart.items?.find(
      (item) => item.product?.id === dto.productId,
    );

    if (existingItem) {
      const newQty = existingItem.quantity + dto.quantity;
      if (product.stock < newQty) {
        throw new BadRequestException(
          `Yetersiz stok. Mevcut stok: ${product.stock}`,
        );
      }
      existingItem.quantity = newQty;
      await this.cartItemRepository.save(existingItem);
    } else {
      const cartItem = this.cartItemRepository.create({
        cart,
        product,
        quantity: dto.quantity,
      });
      await this.cartItemRepository.save(cartItem);
    }

    this.logger.log(`Item added to cart for user: ${userId}`);
    return this.getCart(userId);
  }

  async updateItem(
    userId: string,
    itemId: string,
    dto: UpdateCartItemDto,
  ): Promise<CartResponseDto> {
    const cartItem = await this.cartItemRepository.findOne({
      where: { id: itemId, cart: { user: { id: userId } } },
      relations: ['product', 'cart', 'cart.user'],
    });

    if (!cartItem) {
      throw new NotFoundException('Sepet ürünü bulunamadı');
    }

    if (cartItem.product.stock < dto.quantity) {
      throw new BadRequestException(
        `Yetersiz stok. Mevcut stok: ${cartItem.product.stock}`,
      );
    }

    cartItem.quantity = dto.quantity;
    await this.cartItemRepository.save(cartItem);

    this.logger.log(`Cart item updated: ${itemId}`);
    return this.getCart(userId);
  }

  async removeItem(userId: string, itemId: string): Promise<CartResponseDto> {
    const cartItem = await this.cartItemRepository.findOne({
      where: { id: itemId, cart: { user: { id: userId } } },
      relations: ['cart', 'cart.user'],
    });

    if (!cartItem) {
      throw new NotFoundException('Sepet ürünü bulunamadı');
    }

    await this.cartItemRepository.remove(cartItem);
    this.logger.log(`Cart item removed: ${itemId}`);
    return this.getCart(userId);
  }

  async clearCart(userId: string): Promise<void> {
    const cart = await this.getOrCreateCart(userId);
    await this.cartItemRepository.delete({ cart: { id: cart.id } });
    this.logger.log(`Cart cleared for user: ${userId}`);
  }

  private toCartResponse(cart: Cart): CartResponseDto {
    const items = (cart.items ?? []).map((item) => ({
      id: item.id,
      product: item.product,
      quantity: item.quantity,
      subtotal: Number(item.product?.price ?? 0) * item.quantity,
      createdAt: item.createdAt,
    }));

    const totalAmount = items.reduce((sum, item) => sum + item.subtotal, 0);
    const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);

    return {
      id: cart.id,
      items,
      totalAmount,
      totalItems,
      updatedAt: cart.updatedAt,
    };
  }
}
