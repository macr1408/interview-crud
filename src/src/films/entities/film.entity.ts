import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

@Entity('films')
export class Film {
  @PrimaryGeneratedColumn()
  @ApiProperty({ example: 1 })
  id!: number;

  @Column({ type: 'varchar', nullable: true, unique: true })
  @ApiPropertyOptional({ example: '1', nullable: true })
  swapiId!: string | null;

  @Column()
  @ApiProperty({ example: 'A New Hope' })
  title!: string;

  @Column({ type: 'int', nullable: true })
  @ApiPropertyOptional({ example: 4, nullable: true })
  episode_id!: number | null;

  @Column({ type: 'text', nullable: true })
  @ApiPropertyOptional({ example: 'It is a period of civil war...', nullable: true })
  opening_crawl!: string | null;

  @Column({ type: 'varchar', nullable: true })
  @ApiPropertyOptional({ example: 'George Lucas', nullable: true })
  director!: string | null;

  @Column({ type: 'text', nullable: true })
  @ApiPropertyOptional({ example: 'Gary Kurtz, Rick McCallum', nullable: true })
  producer!: string | null;

  @Column({ type: 'date', nullable: true })
  @ApiPropertyOptional({ example: '1977-05-25', nullable: true })
  release_date!: string | null;

  @Column({ type: 'jsonb', default: '[]' })
  @ApiProperty({ type: [String], example: ['https://www.swapi.tech/api/people/1/'] })
  characters!: string[];

  @Column({ type: 'jsonb', default: '[]' })
  @ApiProperty({ type: [String], example: ['https://www.swapi.tech/api/planets/1/'] })
  planets!: string[];

  @Column({ type: 'jsonb', default: '[]' })
  @ApiProperty({ type: [String], example: ['https://www.swapi.tech/api/starships/2/'] })
  starships!: string[];

  @Column({ type: 'jsonb', default: '[]' })
  @ApiProperty({ type: [String], example: ['https://www.swapi.tech/api/vehicles/4/'] })
  vehicles!: string[];

  @Column({ type: 'jsonb', default: '[]' })
  @ApiProperty({ type: [String], example: ['https://www.swapi.tech/api/species/1/'] })
  species!: string[];
}
