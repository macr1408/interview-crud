import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { SwapiSdkService } from '../swapi/swapi-sdk.service.js';
import type { Film as SwapiFilm, SwapiResponse } from '../swapi/interfaces/film.interface.js';
import { CreateFilmDto } from './dto/create-film.dto.js';
import { UpdateFilmDto } from './dto/update-film.dto.js';
import { Film } from './entities/film.entity.js';

@Injectable()
export class FilmsService {
  constructor(
    @InjectRepository(Film) private readonly films: Repository<Film>,
    private readonly swapi: SwapiSdkService,
  ) {}

  async findAll() {
    let films = await this.films.find({ order: { id: 'ASC' } });
    if (films.length === 0) {
      await this.syncFilms();
      films = await this.films.find({ order: { id: 'ASC' } });
    }
    return films;
  }

  create(data: CreateFilmDto) {
    return this.films.save(this.films.create({ ...data, swapiId: null }));
  }

  async findOne(id: number) {
    const film = await this.films.findOneBy({ id });
    if (!film) throw new NotFoundException(`Film ${id} not found`);
    return film;
  }

  async update(id: number, data: UpdateFilmDto) {
    const film = await this.findOne(id);
    Object.assign(film, data);
    return this.films.save(film);
  }

  async remove(id: number) {
    const film = await this.findOne(id);
    await this.films.remove(film);
  }

  async syncFilms() {
    const response = await this.swapi.getFilms();
    const remoteFilms = this.extractFilms(response);
    const savedFilms: Film[] = [];

    for (const remoteFilm of remoteFilms) {
      const filmData = this.toFilm(remoteFilm);
      const existing = filmData.swapiId
        ? await this.films.findOneBy({ swapiId: filmData.swapiId })
        : null;
      const film = this.films.create({ ...existing, ...filmData });
      savedFilms.push(await this.films.save(film));
    }

    return { count: savedFilms.length, films: savedFilms };
  }

  private extractFilms(response: SwapiResponse<SwapiFilm[]>) {
    const root = response as Record<string, unknown>;
    let payload: unknown = root.result ?? root.results ?? root.data ?? response;
    if (payload && typeof payload === 'object' && !Array.isArray(payload)) {
      const object = payload as Record<string, unknown>;
      payload = object.results ?? object.films ?? object.items ?? object.result ?? payload;
    }
    if (Array.isArray(payload)) return payload as Record<string, unknown>[];
    if (payload && typeof payload === 'object') return [payload as Record<string, unknown>];
    return [];
  }

  private toFilm(remote: Record<string, unknown>): Partial<Film> & Pick<Film, 'title'> {
    const nestedProperties = remote.properties;
    const properties = nestedProperties && typeof nestedProperties === 'object'
      ? nestedProperties as Record<string, unknown>
      : remote;
    const swapiId = this.readRemoteId(remote, properties);
    const title = this.stringValue(properties.title ?? properties.name ?? remote.name)
      ?? (swapiId ? `Film ${swapiId}` : 'Untitled film');

    return {
      swapiId,
      title,
      episode_id: this.numberValue(properties.episode_id ?? properties.episodeId),
      opening_crawl: this.stringValue(properties.opening_crawl ?? properties.openingCrawl),
      director: this.stringValue(properties.director),
      producer: this.stringValue(properties.producer),
      release_date: this.stringValue(properties.release_date ?? properties.releaseDate),
      characters: this.stringArray(properties.characters),
      planets: this.stringArray(properties.planets),
      starships: this.stringArray(properties.starships),
      vehicles: this.stringArray(properties.vehicles),
      species: this.stringArray(properties.species),
    };
  }

  private readRemoteId(remote: Record<string, unknown>, properties: Record<string, unknown>) {
    const directId = remote.uid ?? remote.id ?? properties.uid ?? properties.id;
    if (directId !== undefined && directId !== null) return String(directId);
    const url = this.stringValue(properties.url ?? remote.url);
    return url?.match(/\/([^/?#]+)\/?(?:[?#].*)?$/)?.[1] ?? null;
  }

  private stringValue(value: unknown): string | null {
    return typeof value === 'string' ? value : null;
  }

  private numberValue(value: unknown): number | null {
    if (typeof value === 'number' && Number.isInteger(value)) return value;
    if (typeof value === 'string' && /^\d+$/.test(value)) return Number(value);
    return null;
  }

  private stringArray(value: unknown): string[] {
    return Array.isArray(value) ? value.filter((item): item is string => typeof item === 'string') : [];
  }
}
