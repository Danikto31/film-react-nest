import { NestFactory } from '@nestjs/core';
import { AppConfig, CONFIG } from './app.config.provider';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const config = app.get<AppConfig>(CONFIG);
  app.setGlobalPrefix('api/afisha');
  app.enableCors();
  app.enableShutdownHooks();
  await app.listen(config.port);
}
bootstrap();
