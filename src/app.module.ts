// backend/src/app.module.ts
import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { HubspotModule } from './hubspot/hubspot.module';
import { AuthController } from './auth/auth.controller';
import { AuthService } from './auth/auth.service';
import { PriceBookModule } from './price-book/price-book.module';
import { DatabaseModule } from './database/database.module';
import { AuthModule } from './auth/auth.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    HubspotModule,
    PriceBookModule,
    DatabaseModule,
    AuthModule, // Add this
  ],
  controllers: [AuthController],
  providers: [AuthService],
})
export class AppModule {}
