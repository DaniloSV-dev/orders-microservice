import {
  Controller,
  Get,
  ParseIntPipe,
  ParseUUIDPipe,
  Query,
} from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { OrdersService } from './orders.service.js';
import { CreateOrderDto } from './dto/create-order.dto.js';
import { ORDER_COMMANDS } from '../common/constants/commands.js';
import { PaginationDto } from '../common/dto/pagination.dto.js';
import { ChangeOrderStatusDto } from './dto/change-order.dto.js';

@Controller()
export class OrdersController {
  constructor(private readonly ordersService: OrdersService) {}

  @MessagePattern({ cmd: ORDER_COMMANDS.createOrder })
  create(@Payload() createOrderDto: CreateOrderDto) {
    return this.ordersService.create(createOrderDto);
  }

  @MessagePattern({ cmd: ORDER_COMMANDS.findAllOrders })
  findAll(@Payload() paginationDto: PaginationDto = {}) {
    return this.ordersService.findAll(paginationDto);
  }

  @MessagePattern({ cmd: ORDER_COMMANDS.findOneOrder })
  findOne(@Payload('id', ParseUUIDPipe) id: string) {
    return this.ordersService.findOne(id);
  }

  @MessagePattern({ cmd: ORDER_COMMANDS.changeOrderStatus })
  changeOrderStatus(@Payload() changeOrderStatusDto: ChangeOrderStatusDto) {
    return this.ordersService.changeStatus(changeOrderStatusDto);
  }
}
