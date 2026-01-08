// src/price-book/price-book.service.ts
import { Injectable } from '@nestjs/common';
import { Client } from '@hubspot/api-client';
import { CreatePriceBookDto } from './dto/create-price-book.dto';

@Injectable()
export class PriceBookService {
  constructor() {}

  private getClient(accessToken: string): Client {
    return new Client({ accessToken });
  }

  async create(accessToken: string, dto: CreatePriceBookDto) {
    const client = this.getClient(accessToken);
    const objectTypeId = 'price_book'; // or FQN for app object

    const properties = {
      name: dto.name,
      description: dto.description || '',
      marketplace: dto.marketplace || '',
      currency: dto.currency,
      status: dto.status || 'draft',
      valid_from: dto.validFrom || '',
      valid_to: dto.validTo || '',
    };

    const result = await client.crm.objects.basicApi.create(objectTypeId, {
      properties,
    });
    return result;
  }

  async list(accessToken: string, limit = 100) {
    const client = this.getClient(accessToken);
    const result = await client.crm.objects.basicApi.getPage(
      'price_book',
      limit,
    );
    return result.results;
  }

  async getById(accessToken: string, id: string) {
    const client = this.getClient(accessToken);
    const result = await client.crm.objects.basicApi.getById('price_book', id);
    return result;
  }

  // update, archive similarly...
}
