import { INestApplication, NotFoundException, ValidationPipe } from '@nestjs/common';
import { PassportModule } from '@nestjs/passport';
import { Test, TestingModule } from '@nestjs/testing';
import request from 'supertest';
import { JwtAuthGuard } from '../users/auth/jwt-auth.guard.js';
import { RolesGuard } from '../users/auth/roles.guard.js';
import { signAccessToken } from '../users/auth-token.js';
import { JwtStrategy } from '../users/jwt.strategy.js';
import { Film } from './entities/film.entity.js';
import { FilmsController } from './films.controller.js';
import { FilmsService } from './films.service.js';

const previousSecret = process.env.JWT_SECRET;

function authHeader(role: 'admin' | 'user') {
  const accessToken = signAccessToken({ id: 1, email: `${role}@example.com`, role });
  return { Authorization: `Bearer ${accessToken}` };
}

describe('FilmsController', () => {
  let app: INestApplication;
  const film: Film = {
    id: 1,
    swapiId: '1',
    title: 'A New Hope',
    episode_id: 4,
    opening_crawl: 'It is a period of civil war...',
    director: 'George Lucas',
    producer: 'Gary Kurtz, Rick McCallum',
    release_date: '1977-05-25',
    characters: [],
    planets: [],
    starships: [],
    vehicles: [],
    species: [],
  };
  const filmsService = {
    findAll: vi.fn(),
    create: vi.fn(),
    findOne: vi.fn(),
    update: vi.fn(),
    remove: vi.fn(),
    syncFilms: vi.fn(),
  };

  beforeEach(async () => {
    process.env.JWT_SECRET = 'films-controller-test-secret';
    const module: TestingModule = await Test.createTestingModule({
      imports: [PassportModule.register({ defaultStrategy: 'jwt' })],
      controllers: [FilmsController],
      providers: [
        { provide: FilmsService, useValue: filmsService },
        JwtStrategy,
        JwtAuthGuard,
        RolesGuard,
      ],
    }).compile();

    app = module.createNestApplication();
    app.useGlobalPipes(new ValidationPipe());
    await app.listen(0, '127.0.0.1');

    vi.clearAllMocks();
    filmsService.findAll.mockResolvedValue([film]);
    filmsService.create.mockResolvedValue(film);
    filmsService.findOne.mockResolvedValue(film);
    filmsService.update.mockResolvedValue({ ...film, director: 'George Lucas Jr.' });
    filmsService.remove.mockResolvedValue(undefined);
    filmsService.syncFilms.mockResolvedValue({ count: 1, films: [film] });
  });

  afterEach(async () => app.close());

  afterAll(() => {
    if (previousSecret === undefined) delete process.env.JWT_SECRET;
    else process.env.JWT_SECRET = previousSecret;
  });

  it('is defined', () => {
    expect(app.get(FilmsController)).toBeDefined();
  });

  it('GET /films requires a JWT', async () => {
    await request(app.getHttpServer()).get('/films').expect(401);
    const response = await request(app.getHttpServer()).get('/films').set(authHeader('user')).expect(200);

    expect(response.body).toEqual([film]);
    expect(filmsService.findAll).toHaveBeenCalledOnce();
  });

  it('GET /films/:id allows regular users', async () => {
    const response = await request(app.getHttpServer()).get('/films/1').set(authHeader('user')).expect(200);

    expect(response.body).toEqual(film);
    expect(filmsService.findOne).toHaveBeenCalledWith(1);
  });

  it('GET /films/:id requires a JWT and rejects admins', async () => {
    await request(app.getHttpServer()).get('/films/1').expect(401);
    await request(app.getHttpServer()).get('/films/1').set(authHeader('admin')).expect(403);
    expect(filmsService.findOne).not.toHaveBeenCalled();
  });

  it('GET /films/:id responds with validation when the ID is not numeric', async () => {
    const response = await request(app.getHttpServer()).get('/films/nope').set(authHeader('user')).expect(400);

    expect(response.body.message).toContain('Validation failed (numeric string is expected)');
    expect(filmsService.findOne).not.toHaveBeenCalled();
  });

  it('GET /films/:id responds with 404 when the film does not exist', async () => {
    filmsService.findOne.mockRejectedValueOnce(new NotFoundException('Film 99 not found'));

    await request(app.getHttpServer()).get('/films/99').set(authHeader('user')).expect(404);
  });

  it('POST /films creates a film for an admin', async () => {
    const input = { title: 'A New Hope', episode_id: 4 };
    const response = await request(app.getHttpServer()).post('/films').set(authHeader('admin')).send(input).expect(201);

    expect(response.body).toEqual(film);
    expect(filmsService.create).toHaveBeenCalledWith(input);
  });

  it('POST /films responds with validation errors for an invalid body', async () => {
    const response = await request(app.getHttpServer())
      .post('/films')
      .set(authHeader('admin'))
      .send({ title: 42, episode_id: 'not-a-number' })
      .expect(400);

    expect(response.body.message).toBeInstanceOf(Array);
    expect(filmsService.create).not.toHaveBeenCalled();
  });

  it('PATCH /films/:id applies a partial update for an admin', async () => {
    const patch = { director: 'George Lucas Jr.' };
    const response = await request(app.getHttpServer()).patch('/films/1').set(authHeader('admin')).send(patch).expect(200);

    expect(response.body.director).toBe(patch.director);
    expect(filmsService.update).toHaveBeenCalledWith(1, patch);
  });

  it('PATCH /films/:id returns 404 when the film does not exist', async () => {
    filmsService.update.mockRejectedValueOnce(new NotFoundException('Film 99 not found'));

    await request(app.getHttpServer()).patch('/films/99').set(authHeader('admin')).send({ director: 'Nobody' }).expect(404);
  });

  it('DELETE /films/:id returns 204 for an admin', async () => {
    await request(app.getHttpServer()).delete('/films/1').set(authHeader('admin')).expect(204);

    expect(filmsService.remove).toHaveBeenCalledWith(1);
  });

  it('DELETE /films/:id returns 404 when the film does not exist', async () => {
    filmsService.remove.mockRejectedValueOnce(new NotFoundException('Film 99 not found'));

    await request(app.getHttpServer()).delete('/films/99').set(authHeader('admin')).expect(404);
  });

  it('POST /films/sync returns synchronized records for an admin', async () => {
    const response = await request(app.getHttpServer()).post('/films/sync').set(authHeader('admin')).expect(200);

    expect(response.body).toEqual({ count: 1, films: [film] });
    expect(filmsService.syncFilms).toHaveBeenCalledOnce();
  });

  it('requires authentication on every admin film operation', async () => {
    await request(app.getHttpServer()).get('/films').expect(401);
    await request(app.getHttpServer()).post('/films').send({ title: 'No token' }).expect(401);
    await request(app.getHttpServer()).patch('/films/1').send({ director: 'No token' }).expect(401);
    await request(app.getHttpServer()).delete('/films/1').expect(401);
    await request(app.getHttpServer()).post('/films/sync').expect(401);

    expect(filmsService.create).not.toHaveBeenCalled();
    expect(filmsService.update).not.toHaveBeenCalled();
    expect(filmsService.remove).not.toHaveBeenCalled();
    expect(filmsService.syncFilms).not.toHaveBeenCalled();
  });

  it('forbids regular users from admin film operations', async () => {
    await request(app.getHttpServer()).post('/films').set(authHeader('user')).send({ title: 'Nope' }).expect(403);
    await request(app.getHttpServer()).patch('/films/1').set(authHeader('user')).send({ director: 'Nope' }).expect(403);
    await request(app.getHttpServer()).delete('/films/1').set(authHeader('user')).expect(403);
    await request(app.getHttpServer()).post('/films/sync').set(authHeader('user')).expect(403);

    expect(filmsService.create).not.toHaveBeenCalled();
    expect(filmsService.update).not.toHaveBeenCalled();
    expect(filmsService.remove).not.toHaveBeenCalled();
    expect(filmsService.syncFilms).not.toHaveBeenCalled();
  });
});
