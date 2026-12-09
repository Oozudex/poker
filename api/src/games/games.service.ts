import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Game } from './game.entity';

@Injectable()
export class GamesService {
  constructor(@InjectRepository(Game) private repo: Repository<Game>) {}

  create(game: Omit<Game, 'id' | 'playedAt'>) {
    return this.repo.save(this.repo.create(game));
  }

  findAll() {
    return this.repo.find({ order: { id: 'DESC' } });
  }
}
