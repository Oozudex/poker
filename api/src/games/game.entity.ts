import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
} from 'typeorm';

/** Statistiques d'une partie terminée */
@Entity()
export class Game {
  @PrimaryGeneratedColumn()
  id: number;

  /** Identifiant de l'utilisateur victorieux (null si l'IA a gagné) */
  @Column({ type: 'integer', nullable: true })
  winnerId: number | null;

  @Column()
  winnerName: string;

  @Column()
  tableName: string;

  /** Durée de la partie en secondes */
  @Column()
  duration: number;

  @CreateDateColumn()
  playedAt: Date;
}
