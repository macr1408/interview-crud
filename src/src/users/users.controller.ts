import { Body, Controller, HttpCode, HttpStatus, Post } from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiConflictResponse,
  ApiCreatedResponse,
  ApiInternalServerErrorResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { UsersService } from './users.service.js';
import { RegisterCredentialsDto } from './dto/register.credentials.dto.js';
import { LoginCredentialsDto } from './dto/login.credentials.dto.js';

@Controller('users')
@ApiTags('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Post('register')
  @ApiOperation({ summary: 'Register a user' })
  @ApiCreatedResponse({ description: 'User registered', schema: { example: { id: 12, email: 'luke@example.com' } } })
  @ApiBadRequestResponse({ description: 'Credentials failed validation', schema: { example: { statusCode: 400, message: ['email must be an email'], error: 'Bad Request' } } })
  @ApiConflictResponse({ description: 'Email is already registered', schema: { example: { statusCode: 409, message: 'User already exists', error: 'Conflict' } } })
  @ApiInternalServerErrorResponse({ description: 'Unexpected server error', schema: { example: { statusCode: 500, message: 'Internal server error' } } })
  register(@Body() body: RegisterCredentialsDto) {
    return this.usersService.register(body);
  }

  @Post('login')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Log in and receive a JWT access token' })
  @ApiOkResponse({ description: 'Login succeeded', schema: { example: { accessToken: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...', tokenType: 'Bearer', expiresIn: 3600 } } })
  @ApiBadRequestResponse({ description: 'Credentials failed validation', schema: { example: { statusCode: 400, message: ['password must be longer than or equal to 8 characters'], error: 'Bad Request' } } })
  @ApiUnauthorizedResponse({ description: 'Email or password is incorrect', schema: { example: { statusCode: 401, message: 'Email or password invalid.', error: 'Unauthorized' } } })
  @ApiInternalServerErrorResponse({ description: 'Unexpected server error', schema: { example: { statusCode: 500, message: 'Internal server error' } } })
  login(@Body() body: LoginCredentialsDto) {
    return this.usersService.login(body);
  }
}
