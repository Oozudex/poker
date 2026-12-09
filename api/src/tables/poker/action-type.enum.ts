export enum ActionType {
  FOLD = 'fold',
  CHECK = 'check',
  CALL = 'call',
  RAISE = 'raise',
  ALL_IN = 'allin',
}

export interface PlayerAction {
  action: ActionType;
  /** Montant total de la mise pour une relance */
  amount?: number;
}
