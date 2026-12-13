import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import request from 'supertest';
import { UsersController } from './users.controller.js';
import { UsersService } from './users.service.js';
import { BadRequestException } from '@nestjs/common';

describe('UsersController', () => {
  let app: INestApplication;
  const usersService = { register: vi.fn(), login: vi.fn() };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [UsersController],
      providers: [{ provide: UsersService, useValue: usersService }],
    }).compile();

    app = module.createNestApplication();
    app.useGlobalPipes(new ValidationPipe());
    await app.listen(0, '127.0.0.1');
    vi.clearAllMocks();
  });

  afterEach(async () => app.close());

  it('should be defined', () => {
    expect(app.get(UsersController)).toBeDefined();
  });

  it('responds with validation errors when registration credentials are invalid', async () => {
    const response = await request(app.getHttpServer())
      .post('/users/register')
      .send({ email: "conexa@email.com' OR 1=1 --", password: 'long-password' })
      .expect(400);

    expect(response.body.message).toBeInstanceOf(Array);
    expect(usersService.register).not.toHaveBeenCalled();
  });

  it('responds with validation errors when login credentials are invalid', async () => {
    const response = await request(app.getHttpServer())
      .post('/users/login')
      .send({ email: 'notanemailconexa', password: '' })
      .expect(400);

    expect(response.body.message).toBeInstanceOf(Array);
    expect(usersService.login).not.toHaveBeenCalled();
  });
});
