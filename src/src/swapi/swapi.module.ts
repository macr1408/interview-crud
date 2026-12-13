import { Module } from '@nestjs/common';
import { HttpClientModule } from '@nestjs/http-client';
import { SwapiSdkService } from './swapi-sdk.service.js';

@Module({
  imports: [
    HttpClientModule.register({
      baseUrl: 'https://www.swapi.tech/api/v2',
      timeout: '5s',
    }),
  ],
  providers: [SwapiSdkService],
  exports: [SwapiSdkService],
})
export class SwapiModule {}
