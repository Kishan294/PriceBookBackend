// src/price-book/price-book.module.ts
import { Module } from '@nestjs/common';
import { PriceBookController } from './price-book.controller';
import { PriceBookService } from './price-book.service';
import { PriceBookEntryService } from './price-book-entry.service';
import { DealPriceBookService } from './deal-price-book.service';
import { AuthModule } from '../auth/auth.module';
import { HubspotModule } from '../hubspot/hubspot.module';

@Module({
  imports: [
    AuthModule, // Import to USE AuthService
    HubspotModule, // Import to USE HubspotService
  ],
  controllers: [PriceBookController],
  providers: [PriceBookService, PriceBookEntryService, DealPriceBookService],
  exports: [
    // Only export YOUR OWN providers (not imported ones)
    PriceBookService,
    PriceBookEntryService,
    DealPriceBookService,
  ],
})
export class PriceBookModule {}
