import { Module } from '@nestjs/common';
import { AuthenticationModule } from '@nestjs/authentication';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import './auth/auth-types';
import { AuthModule } from './auth/auth.module';
import { GamesModule } from './games/games.module';
import { TablesModule } from './tables/tables.module';
import { UsersModule } from './users/users.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRoot({
      type: 'sqlite',
      database: process.env.DATABASE ?? 'db.sqlite',
      autoLoadEntities: true,
      synchronize: true,
    }),
    AuthenticationModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        accessToken: {
          key: config.getOrThrow<string>('JWT_SECRET'),
          issuer: 'poker-api',
          audience: 'poker-front',
          ttl: '2h',
        },
        // Pas de refresh token : le front se reconnecte quand le jeton expire.
        refreshToken: false,
      }),
    }),
    UsersModule,
    AuthModule,
    GamesModule,
    TablesModule,
  ],
})
export class AppModule {}
