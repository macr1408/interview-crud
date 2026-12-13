import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { ValidationPipe } from '@nestjs/common';
import { existsSync } from 'node:fs';
import { loadEnvFile } from 'node:process';

// Node does not load .env automatically. Docker and local starts run from the
// application directory, so load its ignored .env file before Nest builds modules.
if (existsSync('.env')) loadEnvFile('.env');

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Documentation
  const config = new DocumentBuilder()
    .setTitle('Movie management API')
    .setDescription('The movie management API for Conexa')
    .setVersion('1.0')
    .addTag('movie')
    .build();
  const documentFactory = () => SwaggerModule.createDocument(app, config);

  // Validation
  app.useGlobalPipes(new ValidationPipe());

  SwaggerModule.setup('api', app, documentFactory);

  await app.listen(process.env.PORT ?? 3000);
}
await bootstrap();
