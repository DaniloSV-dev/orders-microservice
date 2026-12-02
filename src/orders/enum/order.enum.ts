import { OrderStatus } from '../../generated/prisma/enums.js';

export const orderStatusList = [
  OrderStatus.PENDING,
  OrderStatus.DELIVERED,
  OrderStatus.CANCELLED,
];
