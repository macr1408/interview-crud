import { Body, Controller, Post } from '@nestjs/common';
import { UsersService } from './users.service.js';
import { RegisterCredentialsDto } from './dto/register.credentials.dto.js';
import { LoginCredentialsDto } from './dto/login.credentials.dto.js';

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Post('register')
  register(@Body() body: RegisterCredentialsDto) {
    return this.usersService.register(body);
  }

  @Post('login')
  login(@Body() body: LoginCredentialsDto) {
    return this.usersService.login(body);
  }
}
