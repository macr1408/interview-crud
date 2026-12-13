import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiBearerAuth,
  ApiCreatedResponse,
  ApiExtraModels,
  ApiForbiddenResponse,
  ApiInternalServerErrorResponse,
  ApiNoContentResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiProduces,
  ApiTags,
  ApiUnauthorizedResponse,
  getSchemaPath,
} from '@nestjs/swagger';
import { CreateFilmDto } from './dto/create-film.dto.js';
import { UpdateFilmDto } from './dto/update-film.dto.js';
import { FilmsService } from './films.service.js';
import { Film } from './entities/film.entity.js';
import { JwtAuthGuard } from '../users/auth/jwt-auth.guard.js';
import { RolesGuard } from '../users/auth/roles.guard.js';
import { Roles } from '../users/auth/roles.decorator.js';

@Controller('films')
@ApiTags('films')
@ApiProduces('application/json')
@ApiExtraModels(Film)
export class FilmsController {
  constructor(private readonly filmsService: FilmsService) {}

  @Get()
  @ApiOperation({ summary: 'List local films; sync from SWAPI if the database is empty' })
  @ApiOkResponse({
    description: 'Films stored locally',
    schema: {
      type: 'array',
      items: { $ref: getSchemaPath(Film) },
      example: [{
        id: 1,
        swapiId: '1',
        title: 'A New Hope',
        episode_id: 4,
        opening_crawl: 'It is a period of civil war...',
        director: 'George Lucas',
        producer: 'Gary Kurtz, Rick McCallum',
        release_date: '1977-05-25',
        characters: [], planets: [], starships: [], vehicles: [], species: [],
      }],
    },
  })
  @ApiInternalServerErrorResponse({ description: 'Database or SWAPI request failed', schema: { example: { statusCode: 500, message: 'Internal server error' } } })
  @ApiBearerAuth()
  @ApiUnauthorizedResponse({ description: 'A valid JWT is required', schema: { example: { statusCode: 401, message: 'Unauthorized' } } })
  @UseGuards(JwtAuthGuard)
  findAll() {
    return this.filmsService.findAll();
  }

  @Post()
  @ApiOperation({ summary: 'Create a film in the local database' })
  @ApiCreatedResponse({ description: 'Film created', schema: { $ref: getSchemaPath(Film) } })
  @ApiBadRequestResponse({ description: 'Request body failed validation', schema: { example: { statusCode: 400, message: ['title must be a string'], error: 'Bad Request' } } })
  @ApiBearerAuth()
  @ApiUnauthorizedResponse({ description: 'A valid JWT is required', schema: { example: { statusCode: 401, message: 'Unauthorized' } } })
  @ApiForbiddenResponse({ description: 'Only administrators can create films', schema: { example: { statusCode: 403, message: 'Insufficient permissions', error: 'Forbidden' } } })
  @ApiInternalServerErrorResponse({ description: 'Unexpected database error', schema: { example: { statusCode: 500, message: 'Internal server error' } } })
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  create(@Body() createFilmDto: CreateFilmDto) {
    return this.filmsService.create(createFilmDto);
  }

  @Post('sync')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Fetch films from SWAPI and upsert them into the local database' })
  @ApiOkResponse({ description: 'Number of synced films and the local records', schema: { example: { count: 1, films: [{ id: 1, swapiId: '1', title: 'A New Hope', episode_id: 4, opening_crawl: 'It is a period of civil war...', director: 'George Lucas', producer: 'Gary Kurtz, Rick McCallum', release_date: '1977-05-25', characters: [], planets: [], starships: [], vehicles: [], species: [] }] } } })
  @ApiBearerAuth()
  @ApiUnauthorizedResponse({ description: 'A valid JWT is required', schema: { example: { statusCode: 401, message: 'Unauthorized' } } })
  @ApiForbiddenResponse({ description: 'Only administrators can synchronize films', schema: { example: { statusCode: 403, message: 'Insufficient permissions', error: 'Forbidden' } } })
  @ApiInternalServerErrorResponse({ description: 'Unexpected server or database error', schema: { example: { statusCode: 500, message: 'Internal server error' } } })
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  syncFilms() {
    return this.filmsService.syncFilms();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get one local film by its database ID' })
  @ApiOkResponse({ description: 'Film found', schema: { $ref: getSchemaPath(Film) } })
  @ApiBadRequestResponse({ description: 'ID must be an integer', schema: { example: { statusCode: 400, message: 'Validation failed (numeric string is expected)', error: 'Bad Request' } } })
  @ApiNotFoundResponse({ description: 'Film does not exist', schema: { example: { statusCode: 404, message: 'Film 42 not found', error: 'Not Found' } } })
  @ApiBearerAuth()
  @ApiUnauthorizedResponse({ description: 'A valid JWT is required', schema: { example: { statusCode: 401, message: 'Unauthorized' } } })
  @ApiForbiddenResponse({ description: 'Only regular users can view film details', schema: { example: { statusCode: 403, message: 'Insufficient permissions', error: 'Forbidden' } } })
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('user')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.filmsService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Partially update a local film' })
  @ApiOkResponse({ description: 'Updated film', schema: { $ref: getSchemaPath(Film) } })
  @ApiBadRequestResponse({ description: 'ID or request body failed validation', schema: { example: { statusCode: 400, message: ['episode_id must not be less than 1'], error: 'Bad Request' } } })
  @ApiNotFoundResponse({ description: 'Film does not exist', schema: { example: { statusCode: 404, message: 'Film 42 not found', error: 'Not Found' } } })
  @ApiBearerAuth()
  @ApiUnauthorizedResponse({ description: 'A valid JWT is required', schema: { example: { statusCode: 401, message: 'Unauthorized' } } })
  @ApiForbiddenResponse({ description: 'Only administrators can update films', schema: { example: { statusCode: 403, message: 'Insufficient permissions', error: 'Forbidden' } } })
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateFilmDto: UpdateFilmDto,
  ) {
    return this.filmsService.update(id, updateFilmDto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete a local film' })
  @ApiNoContentResponse({ description: 'Film deleted; response has no body' })
  @ApiBadRequestResponse({ description: 'ID must be an integer', schema: { example: { statusCode: 400, message: 'Validation failed (numeric string is expected)', error: 'Bad Request' } } })
  @ApiNotFoundResponse({ description: 'Film does not exist', schema: { example: { statusCode: 404, message: 'Film 42 not found', error: 'Not Found' } } })
  @ApiBearerAuth()
  @ApiUnauthorizedResponse({ description: 'A valid JWT is required', schema: { example: { statusCode: 401, message: 'Unauthorized' } } })
  @ApiForbiddenResponse({ description: 'Only administrators can delete films', schema: { example: { statusCode: 403, message: 'Insufficient permissions', error: 'Forbidden' } } })
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.filmsService.remove(id);
  }
}
