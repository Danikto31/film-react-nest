import { Test, TestingModule } from '@nestjs/testing';
import { OrderController } from './order.controller';
import { OrderService } from './order.service';

describe('OrderController', () => {
  let controller: OrderController;
  const service = { createOrder: jest.fn() };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [OrderController],
      providers: [{ provide: OrderService, useValue: service }],
    }).compile();

    controller = module.get<OrderController>(OrderController);
  });

  it('передаёт заказ в сервис', async () => {
    const order = { email: 'test@test.ru', phone: '+70000000000', tickets: [] };
    const result = { total: 0, items: [] };
    service.createOrder.mockResolvedValue(result);

    await expect(controller.createOrder(order)).resolves.toBe(result);
    expect(service.createOrder).toHaveBeenCalledWith(order);
  });
});
