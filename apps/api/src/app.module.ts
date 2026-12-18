import { Module } from '@nestjs/common';
import { HealthController } from './health.controller';
import { DatabaseService } from './database.service';
import { AuthService } from './auth/auth.service';
import { AuthController } from './auth/auth.controller';
import { UsersController } from './auth/users.controller';

@Module({ controllers: [HealthController, AuthController, UsersController], providers: [DatabaseService, AuthService] })
export class AppModule {}
