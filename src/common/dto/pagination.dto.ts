import { Type } from 'class-transformer';
import { IsEnum, IsOptional, IsPositive, Min } from 'class-validator';
import { OrderStatus } from '../../generated/prisma/enums.js';

export class PaginationDto {
  @IsPositive()
  @IsOptional()
  @Min(1)
  @Type(() => Number)
  page?: number = 1;
  @IsPositive()
  @IsOptional()
  @Min(1)
  @Type(() => Number)
  limit?: number = 10;

  @IsOptional()
  @IsEnum(OrderStatus, {
    message: `valid status are ${OrderStatus}`,
  })
  status?: OrderStatus;
}
