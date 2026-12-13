import { Injectable } from '@nestjs/common';
import { HttpClient } from '@nestjs/http-client';
import type { Film, SwapiResponse } from './interfaces/film.interface.js';

@Injectable()
export class SwapiSdkService {
  constructor(private readonly http: HttpClient) {}

  async getFilms(): Promise<SwapiResponse<Film[]>> {
    const { data } = await this.http.get<SwapiResponse<Film[]>>('/films');
    return data;
  }
}
