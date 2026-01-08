// backend/src/hubspot/hubspot.service.ts
import { Injectable } from '@nestjs/common';
import { Client } from '@hubspot/api-client';

@Injectable()
export class HubspotService {
  // Helper to get a client instance for a specific portal (using accessToken)
  getClient(accessToken: string): Client {
    return new Client({ accessToken });
  }

  // Example Method: Get all Price Books
  async getPriceBooks(accessToken: string) {
    const client = this.getClient(accessToken);
    try {
      const response = await client.crm.objects.basicApi.getPage(
        'pricebook',
        100,
      );
      return response.results;
    } catch (error) {
      console.error('Error fetching price books:', error);
      throw error;
    }
  }

  // Example Method: Create a Price Book Entry
  async createPriceBookEntry(accessToken: string, properties: any) {
    const client = this.getClient(accessToken);
    try {
      // Note: 'pricebook_entry' is the object type we defined in Step 3
      const response = await client.crm.objects.basicApi.create(
        'pricebook_entry',
        { properties },
      );
      return response;
    } catch (error) {
      console.error('Error creating entry:', error);
      throw error;
    }
  }
}
