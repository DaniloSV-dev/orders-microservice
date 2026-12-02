import { HttpStatus, Inject, Injectable } from '@nestjs/common';
import { CreateOrderDto } from './dto/create-order.dto.js';
import { PrismaService } from '../prisma.service.js';
import { ClientProxy, RpcException } from '@nestjs/microservices';
import { PaginationDto } from '../common/dto/pagination.dto.js';
import { ChangeOrderStatusDto } from './dto/change-order.dto.js';
import { NATS_SERVICE } from '../common/services/services.js';
import { PRODUCT_COMMANDS } from '../common/constants/commands.js';
import { firstValueFrom } from 'rxjs';

@Injectable()
export class OrdersService {
  constructor(
    private readonly prisma: PrismaService,
    @Inject(NATS_SERVICE) private readonly client: ClientProxy,
  ) {}

  async create(createOrderDto: CreateOrderDto) {
    try {
      const productsIds = createOrderDto.items.map((item) => item.productId);
      const products: any[] = await firstValueFrom(
        this.client.send(
          { cmd: PRODUCT_COMMANDS.validateProduct },
          productsIds,
        ),
      );

      const totalAmount = createOrderDto.items.reduce((acc, orderItem) => {
        const price = products.find(
          (product) => product.id === orderItem.productId,
        ).price;

        return price * orderItem.quantity;
      }, 0);

      const totalItems = createOrderDto.items.reduce((acc, orderItem) => {
        return acc + orderItem.quantity;
      }, 0);

      const order = await this.prisma.order.create({
        data: {
          totalAmount,
          totalItems,
          OrderItem: {
            createMany: {
              data: createOrderDto.items.map((orderItem) => ({
                productId: orderItem.productId,
                quantity: orderItem.quantity,
                price:
                  products.find((product) => product.id === orderItem.productId)
                    ?.price ?? 0,
              })),
            },
          },
        },
        include: {
          OrderItem: {
            select: {
              price: true,
              quantity: true,
              productId: true,
            },
          },
        },
      });

      return {
        ...order,
        orderItem: order.OrderItem.map((orderItem) => ({
          ...orderItem,
          name: products.find((product) => product.id === orderItem.productId)
            .name,
        })),
      };
    } catch (error: any) {
      throw new RpcException({
        statusCode:
          error?.statusCode ?? error?.status ?? HttpStatus.BAD_REQUEST,
        message: error?.message ?? error?.error ?? 'Error validating products',
      });
    }
  }
  async findAll(paginationDto: PaginationDto = {}) {
    const currentPage = paginationDto.page ?? 1;
    const perPage = paginationDto.limit ?? 10;

    const where = paginationDto.status ? { status: paginationDto.status } : {};

    const total = await this.prisma.order.count({ where });

    const orders = await this.prisma.order.findMany({
      skip: (currentPage - 1) * perPage,
      take: perPage,
      where,
      orderBy: {
        createdAt: 'desc',
      },
    });

    return {
      data: orders,
      meta: {
        total,
        page: currentPage,
        limit: perPage,
        totalPages: Math.ceil(total / perPage),
      },
    };
  }
  async findOne(id: string) {
    const order = await this.prisma.order.findUnique({
      where: { id },
      include: {
        OrderItem: {
          select: {
            price: true,
            quantity: true,
            productId: true,
          },
        },
      },
    });

    if (!order) {
      throw new RpcException({
        status: HttpStatus.NOT_FOUND,
        message: `Order with id ${id} not found`,
      });
    }

    const productids = order.OrderItem.map((orderItem) => orderItem.productId);

    const products: any[] = await firstValueFrom(
      this.client.send({ cmd: PRODUCT_COMMANDS.validateProduct }, productids),
    );

    return {
      ...order,
      OrderItem: order.OrderItem.map((orderItem) => ({
        ...orderItem,
        name: products.find((product) => product.id === orderItem.productId)
          ?.name,
      })),
    };
  }

  changeOrderStatus() {
    return `This action returns a order`;
  }

  async changeStatus(changeOrderStatus: ChangeOrderStatusDto) {
    const { id, status } = changeOrderStatus;
    const order = await this.findOne(id);

    if (order.status === status) {
      return order;
    }

    return this.prisma.order.update({
      where: { id },
      data: { status },
    });
  }
}
