// backend/src/hubspot/hubspot.module.ts
import { Module } from '@nestjs/common';
import { HubspotService } from './hubspot.service';

@Module({
  providers: [HubspotService],
  exports: [HubspotService], // Export so other modules can use it
})
export class HubspotModule {}
