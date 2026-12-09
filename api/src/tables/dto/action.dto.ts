import { IsEnum, IsInt, IsOptional, Min } from 'class-validator';
import { ActionType } from '../poker/action-type.enum';

export class ActionDto {
  /** Action du joueur */
  @IsEnum(ActionType)
  action: ActionType;

  /**
   * Montant total de la mise, obligatoire pour une relance (raise)
   * @example 40
   */
  @IsOptional()
  @IsInt()
  @Min(1)
  amount?: number;
}
