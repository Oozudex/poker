import { BadRequestException } from '@nestjs/common';
import { ActionType } from './action-type.enum';
import { Player } from './player';
import { Phase, Table } from './table';

describe('Table', () => {
  let table: Table;
  let alice: Player;
  let bob: Player;

  beforeEach(() => {
    table = new Table(1, 'Test', 10, 20);
    alice = new Player(1, 'alice', 1000);
    bob = new Player(2, 'bob', 1000);
    table.addPlayer(alice);
    table.addPlayer(bob);
    table.startHand();
  });

  it('distribue 2 cartes à chaque joueur et pose les blinds', () => {
    // alice est donneur, bob petite blind, alice grosse blind
    expect(alice.hand).toHaveLength(2);
    expect(bob.hand).toHaveLength(2);
    expect(bob.bet).toBe(10);
    expect(alice.bet).toBe(20);
    expect(table.totalPot).toBe(30);
    expect(table.phase).toBe(Phase.PREFLOP);
  });

  it('refuse une action hors de son tour', () => {
    expect(() => table.act(alice, ActionType.CALL)).toThrow(
      BadRequestException,
    );
  });

  it('refuse une relance inférieure au double de la mise', () => {
    expect(() => table.act(bob, ActionType.RAISE, 30)).toThrow(
      'La relance minimum est de 40',
    );
  });

  it("refuse de checker s'il faut suivre une mise", () => {
    expect(() => table.act(bob, ActionType.CHECK)).toThrow(BadRequestException);
  });

  it('passe au flop quand les mises sont égales', () => {
    table.act(bob, ActionType.CALL);
    table.act(alice, ActionType.CHECK);
    expect(table.phase).toBe(Phase.FLOP);
    expect(table.communityCards).toHaveLength(3);
    expect(table.pot).toBe(40);
  });

  it('redonne la parole aux autres joueurs après une relance', () => {
    table.act(bob, ActionType.RAISE, 60);
    expect(table.currentPlayer).toBe(alice);
    table.act(alice, ActionType.CALL);
    expect(table.phase).toBe(Phase.FLOP);
    expect(table.pot).toBe(120);
  });

  it('donne le pot au dernier joueur quand les autres se couchent', () => {
    table.act(bob, ActionType.FOLD);
    expect(table.phase).toBe(Phase.FINISHED);
    expect(table.winners).toEqual([alice]);
    expect(alice.chips).toBe(1010);
    expect(bob.chips).toBe(990);
  });

  it('distribue les 5 cartes et désigne un gagnant en cas de tapis', () => {
    table.act(bob, ActionType.ALL_IN);
    table.act(alice, ActionType.CALL);
    expect(table.phase).toBe(Phase.FINISHED);
    expect(table.communityCards).toHaveLength(5);
    expect(alice.chips + bob.chips).toBe(2000);
  });
});
