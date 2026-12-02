import { IsEnum, IsUUID } from 'class-validator';
import { OrderStatus } from '../../generated/prisma/enums.js';
import { orderStatusList } from '../enum/order.enum.js';

export class ChangeOrderStatusDto {
  @IsUUID(4)
  id: string;
  @IsEnum(orderStatusList, {
    message: `Posible status values ${Object.values(OrderStatus).join(', ')}`,
  })
  status: OrderStatus;
}
