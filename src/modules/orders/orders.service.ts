import {
  Injectable,
  NotFoundException,
  BadRequestException,
  Logger,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Order } from './entities/order.entity';
import { OrderItem } from './entities/order-item.entity';
import { CartService } from '../cart/cart.service';
import { ProductsService } from '../products/products.service';
import { OrderResponseDto } from './dto/order-response.dto';

@Injectable()
export class OrdersService {
  private readonly logger = new Logger(OrdersService.name);

  constructor(
    @InjectRepository(Order)
    private readonly orderRepository: Repository<Order>,
    @InjectRepository(OrderItem)
    private readonly orderItemRepository: Repository<OrderItem>,
    private readonly cartService: CartService,
    private readonly productsService: ProductsService,
  ) {}

  async createFromCart(userId: string): Promise<OrderResponseDto> {
    const cartResponse = await this.cartService.getCart(userId);

    if (!cartResponse.items || cartResponse.items.length === 0) {
      throw new BadRequestException('Sepet boş, sipariş oluşturulamaz');
    }

    for (const item of cartResponse.items) {
      const product = await this.productsService.findOne(item.product.id);
      if (product.stock < item.quantity) {
        throw new BadRequestException(
          `"${product.name}" ürünü için yetersiz stok. Mevcut: ${product.stock}`,
        );
      }
    }

    const order = this.orderRepository.create({
      user: { id: userId },
      totalAmount: cartResponse.totalAmount,
    });
    const savedOrder = await this.orderRepository.save(order);

    const orderItems: OrderItem[] = [];
    for (const item of cartResponse.items) {
      const product = await this.productsService.findOne(item.product.id);
      const orderItem = this.orderItemRepository.create({
        order: savedOrder,
        product,
        quantity: item.quantity,
        unitPrice: Number(product.price),
      });
      orderItems.push(orderItem);

      product.stock -= item.quantity;
      await this.productsService.update(product.id, { stock: product.stock });
    }

    await this.orderItemRepository.save(orderItems);
    await this.cartService.clearCart(userId);

    const fullOrder = await this.findOne(userId, savedOrder.id);
    this.logger.log(`Order created: ${savedOrder.id} for user: ${userId}`);
    return fullOrder;
  }

  async findAll(userId: string): Promise<OrderResponseDto[]> {
    const orders = await this.orderRepository.find({
      where: { user: { id: userId } },
      relations: ['items', 'items.product'],
      order: { createdAt: 'DESC' },
    });
    return orders.map(this.toOrderResponse);
  }

  async findOne(userId: string, orderId: string): Promise<OrderResponseDto> {
    const order = await this.orderRepository.findOne({
      where: { id: orderId, user: { id: userId } },
      relations: ['items', 'items.product'],
    });
    if (!order) {
      throw new NotFoundException(`ID: ${orderId} olan sipariş bulunamadı`);
    }
    return this.toOrderResponse(order);
  }

  private toOrderResponse(order: Order): OrderResponseDto {
    return {
      id: order.id,
      items: (order.items ?? []).map((item) => ({
        id: item.id,
        product: item.product,
        quantity: item.quantity,
        unitPrice: Number(item.unitPrice),
        subtotal: Number(item.unitPrice) * item.quantity,
      })),
      totalAmount: Number(order.totalAmount),
      status: order.status,
      createdAt: order.createdAt,
      updatedAt: order.updatedAt,
    };
  }
}
