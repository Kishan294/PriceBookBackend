// src/price-book/price-book-entry.service.ts
import { Injectable } from '@nestjs/common';
import { Client } from '@hubspot/api-client';
import { AssociationSpecAssociationCategoryEnum } from '@hubspot/api-client/lib/codegen/crm/associations/v4';
import { CreatePriceBookEntryDto } from './dto/create-price-book-entry.dto';

@Injectable()
export class PriceBookEntryService {
  private getClient(accessToken: string): Client {
    return new Client({ accessToken });
  }

  async create(accessToken: string, dto: CreatePriceBookEntryDto) {
    const client = this.getClient(accessToken);
    const objectTypeId = 'price_book_entry';

    const properties = {
      price: String(dto.price),
      currency_code: dto.currencyCode,
      min_qty: dto.minQty ? String(dto.minQty) : '',
      max_qty: dto.maxQty ? String(dto.maxQty) : '',
      valid_from: dto.validFrom || '',
      valid_to: dto.validTo || '',
      product_id: dto.productId, // store HubSpot product ID here
    };

    const result = await client.crm.objects.basicApi.create(objectTypeId, {
      properties,
    });

    // Associate entry to price book via associations API
    // (using your association definition)
    await client.crm.associations.v4.basicApi.create(
      objectTypeId,
      result.id,
      'price_book',
      dto.priceBookId,
      [
        {
          associationCategory:
            AssociationSpecAssociationCategoryEnum.UserDefined,
          associationTypeId: 39,
        },
      ],
    );

    return result;
  }

  async listForPriceBook(accessToken: string, priceBookId: string) {
    const client = this.getClient(accessToken);
    const result = await client.crm.associations.v4.basicApi.getPage(
      'price_book',
      priceBookId,
      'price_book_entry',
      undefined,
      500,
    );

    return result.results;
  }
}
