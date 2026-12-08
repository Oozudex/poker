import { IsString, Length, MaxLength, MinLength } from 'class-validator';

export class SignUpDto {
  /** @example "mateo" */
  @IsString()
  @Length(3, 20)
  username: string;

  /** @example "motdepasse123" */
  @IsString()
  @MinLength(12)
  @MaxLength(128)
  password: string;
}

export class SignInDto {
  /** @example "mateo" */
  @IsString()
  username: string;

  /** @example "motdepasse123" */
  @IsString()
  password: string;
}

export class AccessTokenDto {
  /** Jeton JWT à envoyer dans le header Authorization: Bearer <jeton> */
  accessToken: string;

  /** Durée de validité du jeton, en secondes */
  expiresIn: number;
}
