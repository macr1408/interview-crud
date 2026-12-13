import {
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import {
  randomBytes,
  scrypt as scryptCallback,
  timingSafeEqual,
} from 'node:crypto';
import { promisify } from 'node:util';
import { Repository } from 'typeorm';
import { User } from './entities/user.entity.js';
import { signAccessToken } from './auth-token.js';
import { RegisterCredentialsDto } from './dto/register.credentials.dto.js';
import { LoginCredentialsDto } from './dto/login.credentials.dto.js';

const scrypt = promisify(scryptCallback);

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User) private readonly users: Repository<User>,
  ) {}

  async register(credentials: RegisterCredentialsDto) {
    const email = credentials.email
      .trim()
      .normalize('NFKC')
      .toLocaleLowerCase('en-US');

    if (await this.users.findOneBy({ email })) {
      throw new ConflictException('User already exists');
    }

    const salt = randomBytes(16);
    const derived = (await scrypt(credentials.password, salt, 64)) as Buffer;
    const user = this.users.create({
      email,
      passwordHash: `${salt.toString('hex')}:${derived.toString('hex')}`,
      role: credentials.role === 'admin' ? 'admin' : 'user',
    });

    try {
      const saved = await this.users.save(user);
      return { id: saved.id, email: saved.email };
    } catch (error) {
      if ((error as { code?: string })?.code === '23505')
        throw new ConflictException('User already exists');
      throw error;
    }
  }

  async login(credentials: LoginCredentialsDto) {
    const email = credentials.email
      .trim()
      .normalize('NFKC')
      .toLocaleLowerCase('en-US');
    const user = await this.users.findOne({
      where: { email },
      select: { id: true, email: true, passwordHash: true, role: true },
    });

    if (
      !user ||
      !(await this.verifyPassword(credentials.password, user.passwordHash))
    ) {
      throw new UnauthorizedException('Email or password invalid.');
    }

    return {
      accessToken: signAccessToken(user),
      tokenType: 'Bearer',
      expiresIn: 3600,
    };
  }

  private async verifyPassword(password: string, encoded: string) {
    const [saltHex, hashHex] = encoded.split(':');
    if (!saltHex || !hashHex) return false;

    const expected = Buffer.from(hashHex, 'hex');
    const actual = (await scrypt(
      password,
      Buffer.from(saltHex, 'hex'),
      expected.length,
    )) as Buffer;

    return (
      expected.length === actual.length && timingSafeEqual(expected, actual)
    );
  }
}
