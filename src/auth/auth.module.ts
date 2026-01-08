// src/auth/auth.module.ts
import { Module } from '@nestjs/common';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { HubspotModule } from 'src/hubspot/hubspot.module';
import { MongooseModule } from '@nestjs/mongoose';
import { HubspotToken } from 'src/database/schemas/hubspot-token.schema';
import { DatabaseModule } from 'src/database/database.module';
// ... other imports

@Module({
  imports: [
    HubspotModule,
    MongooseModule,
    HubspotToken,
    DatabaseModule,
    // ... your imports (MongooseModule, etc.)
  ],
  controllers: [AuthController],
  providers: [AuthService],
  exports: [AuthService], // <-- Make sure AuthService is exported
})
export class AuthModule {}
