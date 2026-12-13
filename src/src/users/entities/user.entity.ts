import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity('users')
export class User {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ unique: true, length: 64 })
  email!: string;

  @Column({ select: false })
  passwordHash!: string;

  @Column({ enum: ['admin', 'user'] })
  role!: 'admin' | 'user';
}
