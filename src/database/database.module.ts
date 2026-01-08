import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { ConfigModule, ConfigService } from '@nestjs/config';
import {
  HubspotToken,
  HubspotTokenSchema,
} from './schemas/hubspot-token.schema';

@Module({
  imports: [
    MongooseModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: async (configService: ConfigService) => ({
        uri: configService.get<string>('MONGODB_URI'),
      }),
      inject: [ConfigService],
    }),
    MongooseModule.forFeature([
      { name: 'HubspotToken', schema: HubspotTokenSchema },
    ]),
  ],
  exports: [MongooseModule], // Export so other modules can inject models
})
export class DatabaseModule {}
