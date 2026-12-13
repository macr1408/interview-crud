import { ConflictException, UnauthorizedException } from '@nestjs/common';
import { UsersService } from './users.service.js';
import { User } from './entities/user.entity.js';

describe('UsersService authentication', () => {
  const repository = {
    findOneBy: vi.fn(),
    findOne: vi.fn(),
    create: vi.fn((input) => input as User),
    save: vi.fn(),
  };
  let service: UsersService;
  const previousSecret = process.env.JWT_SECRET;

  beforeEach(() => {
    vi.clearAllMocks();
    process.env.JWT_SECRET = 'test-secret-with-sufficient-entropy';
    service = new UsersService(repository as never);
  });

  afterAll(() => {
    if (previousSecret === undefined) delete process.env.JWT_SECRET;
    else process.env.JWT_SECRET = previousSecret;
  });

  it('registers a normalized email and never returns the password hash', async () => {
    repository.findOneBy.mockResolvedValue(null);
    repository.save.mockImplementation(async (user) => ({ ...user, id: 7 }));

    const result = await service.register({
      email: ' conexa@test.com ',
      password: 'long-password',
    });

    expect(result).toEqual({ id: 7, email: 'conexa@test.com' });
    expect(repository.create).toHaveBeenCalledWith(
      expect.objectContaining({ email: 'conexa@test.com', role: 'user' }),
    );

    const created = repository.create.mock.calls[0][0] as User;
    expect(created.passwordHash).not.toContain('long-password');
    expect(created.passwordHash).toMatch(/^[a-f0-9]{32}:[a-f0-9]{128}$/);
  });

  it('persists admin when the registration role is admin', async () => {
    repository.findOneBy.mockResolvedValue(null);
    repository.save.mockImplementation(async (user) => ({ ...user, id: 7 }));

    await service.register({ email: 'admin@test.com', password: 'long-password', role: 'admin' });

    expect(repository.save).toHaveBeenCalledWith(expect.objectContaining({ role: 'admin' }));
  });

  it('persists user when the registration role is user', async () => {
    repository.findOneBy.mockResolvedValue(null);
    repository.save.mockImplementation(async (user) => ({ ...user, id: 7 }));

    await service.register({ email: 'user@test.com', password: 'long-password', role: 'user' });

    expect(repository.save).toHaveBeenCalledWith(expect.objectContaining({ role: 'user' }));
  });

  it('defaults to user when no registration role is provided', async () => {
    repository.findOneBy.mockResolvedValue(null);
    repository.save.mockImplementation(async (user) => ({ ...user, id: 7 }));

    await service.register({ email: 'default@test.com', password: 'long-password' });

    expect(repository.save).toHaveBeenCalledWith(expect.objectContaining({ role: 'user' }));
  });

  it('defaults to user when an invalid registration role is provided', async () => {
    repository.findOneBy.mockResolvedValue(null);
    repository.save.mockImplementation(async (user) => ({ ...user, id: 7 }));

    await service.register({ email: 'invalid@test.com', password: 'long-password', role: 'owner' });

    expect(repository.save).toHaveBeenCalledWith(expect.objectContaining({ role: 'user' }));
  });

  it('rejects duplicate emails', async () => {
    repository.findOneBy.mockResolvedValue({ id: 1 });
    await expect(
      service.register({ email: 'conexa@test.com', password: 'long-password' }),
    ).rejects.toBeInstanceOf(ConflictException);
    expect(repository.save).not.toHaveBeenCalled();
  });

  it('issues a bearer JWT for valid credentials', async () => {
    repository.findOneBy.mockResolvedValue(null);
    repository.save.mockImplementation(async (user) => ({ ...user, id: 7 }));
    await service.register({
      email: 'conexa@test.com',
      password: 'long-password',
    });

    const created = repository.create.mock.results[0].value as User;
    repository.findOne.mockResolvedValue({
      id: 7,
      email: 'conexa@test.com',
      passwordHash: created.passwordHash,
      role: 'user',
    });

    const result = await service.login({
      email: 'conexa@test.com',
      password: 'long-password',
    });

    const [header, payload, signature] = result.accessToken.split('.');

    expect(result).toMatchObject({ tokenType: 'Bearer', expiresIn: 3600 });
    expect(JSON.parse(Buffer.from(header, 'base64url').toString())).toEqual({
      alg: 'HS256',
      typ: 'JWT',
    });
    expect(
      JSON.parse(Buffer.from(payload, 'base64url').toString()),
    ).toMatchObject({ sub: 7, email: 'conexa@test.com' });
    expect(JSON.parse(Buffer.from(payload, 'base64url').toString()).role).toBe('user');
    expect(repository.findOne).toHaveBeenCalledWith(expect.objectContaining({
      select: expect.objectContaining({ role: true }),
    }));
    expect(signature).toBeTruthy();
  });

  it('includes the admin role in the JWT after admin login', async () => {
    repository.findOneBy.mockResolvedValue(null);
    repository.save.mockImplementation(async (user) => ({ ...user, id: 9 }));
    await service.register({ email: 'admin@test.com', password: 'long-password', role: 'admin' });
    const created = repository.create.mock.results[0].value as User;
    repository.findOne.mockResolvedValue({ ...created, id: 9 });

    const result = await service.login({ email: 'admin@test.com', password: 'long-password' });
    const payload = JSON.parse(Buffer.from(result.accessToken.split('.')[1], 'base64url').toString());

    expect(payload).toMatchObject({ sub: 9, email: 'admin@test.com', role: 'admin' });
  });

  it('rejects an unknown user or a wrong password with the same error', async () => {
    repository.findOne.mockResolvedValue(null);
    await expect(
      service.login({ email: 'nobody', password: 'long-password' }),
    ).rejects.toBeInstanceOf(UnauthorizedException);
  });

  it('rejects credentials that do not match the stored hash', async () => {
    repository.findOneBy.mockResolvedValue(null);
    repository.save.mockImplementation(async (user) => ({ ...user, id: 7 }));

    await service.register({
      email: 'conexa@test.com',
      password: 'long-password',
    });

    const created = repository.create.mock.results[0].value as User;

    repository.findOne.mockResolvedValue({
      id: 7,
      email: 'conexa@test.com',
      passwordHash: created.passwordHash,
      role: 'user',
    });

    await expect(
      service.login({ email: 'conexa@test.com', password: 'wrong-password' }),
    ).rejects.toBeInstanceOf(UnauthorizedException);
  });
});
