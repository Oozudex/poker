import { ApiHideProperty } from '@nestjs/swagger';
import { Exclude } from 'class-transformer';
import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

export const STARTING_MONEY = 1000;

@Entity()
export class User {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ unique: true })
  username: string;

  /** Jamais lu par défaut : seul UsersService.findCredentials() le récupère */
  @ApiHideProperty()
  @Exclude()
  @Column({ select: false })
  passwordHash: string;

  /** Solde du joueur (sa cave) */
  @Column({ default: STARTING_MONEY })
  money: number;
}
