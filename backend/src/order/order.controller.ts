import { Body, Controller, HttpCode, HttpStatus, Post } from '@nestjs/common';
import { ListDto } from '../common/dto/list.dto';
import { CreateOrderDto, OrderedTicketDto } from './dto/order.dto';
import { OrderService } from './order.service';

@Controller('order')
export class OrderController {
  constructor(private readonly orderService: OrderService) {}

  @Post()
  @HttpCode(HttpStatus.OK)
  createOrder(
    @Body() order: CreateOrderDto,
  ): Promise<ListDto<OrderedTicketDto>> {
    return this.orderService.createOrder(order);
  }
}
