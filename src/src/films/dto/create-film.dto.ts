import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsArray, IsInt, IsOptional, IsString, Min } from 'class-validator';

export class CreateFilmDto {
  @IsString()
  @ApiProperty()
  title!: string;

  @IsOptional()
  @IsInt()
  @Min(1)
  @ApiPropertyOptional()
  episode_id?: number;

  @IsOptional()
  @IsString()
  @ApiPropertyOptional()
  opening_crawl?: string;

  @IsOptional()
  @IsString()
  @ApiPropertyOptional()
  director?: string;

  @IsOptional()
  @IsString()
  @ApiPropertyOptional()
  producer?: string;

  @IsOptional()
  @IsString()
  @ApiPropertyOptional({ example: '1977-05-25' })
  release_date?: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  @ApiPropertyOptional({ type: [String] })
  characters?: string[];

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  @ApiPropertyOptional({ type: [String] })
  planets?: string[];

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  @ApiPropertyOptional({ type: [String] })
  starships?: string[];

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  @ApiPropertyOptional({ type: [String] })
  vehicles?: string[];

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  @ApiPropertyOptional({ type: [String] })
  species?: string[];
}
