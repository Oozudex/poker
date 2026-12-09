import { AbstractPlayer } from './abstract-player';

/** Joueur humain, relié à un utilisateur en base de données */
export class Player extends AbstractPlayer {
  constructor(
    public readonly userId: number,
    name: string,
    chips: number,
  ) {
    super(name, chips);
  }
}
