import {
  IsString,
  IsNotEmpty,
  IsEmail,
  MaxLength,
  MinLength,
  Matches,
  IsOptional,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

const roles = ['admin', 'user'] as const;

export class RegisterCredentialsDto {
  @IsString()
  @IsNotEmpty()
  @IsEmail({}, { message: 'Invalid email' })
  @MaxLength(64, { message: 'Email cannot be longer than 64 characters' })
  @MinLength(1, { message: 'Email cannot be empty' })
  @Matches(/^[\p{L}\p{N}_.@+-]+$/u, { message: 'Invalid email' })
  @ApiProperty()
  email: string;

  @IsString()
  @IsNotEmpty()
  @MinLength(8, {
    message: 'Password must be at least 8 characters long',
  })
  @MaxLength(128, {
    message: 'Password cannot be longer than 128 characters',
  })
  @ApiProperty()
  password: string;

  @IsOptional()
  @IsString()
  @ApiProperty({ enum: roles, required: false, example: 'user' })
  role?: string;
}
