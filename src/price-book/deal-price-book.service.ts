// src/price-book/deal-price-book.service.ts
import { Injectable } from '@nestjs/common';
import { Client } from '@hubspot/api-client';
import { AssociationSpecAssociationCategoryEnum } from '@hubspot/api-client/lib/codegen/crm/line_items';
import { ApplyPriceBookToDealDto } from './dto/apply-price-book-to-deal.dto';
import { PreviewPriceBookDto } from './dto/preview-price-book.dto';
import { PreviewItem } from './dto/preview-item.dto';


@Injectable()
export class DealPriceBookService {
  private getClient(accessToken: string): Client {
    return new Client({ accessToken });
  }

  async preview(
    accessToken: string,
    dto: PreviewPriceBookDto,
  ): Promise<PreviewItem[]> {
    const client = this.getClient(accessToken);

    // 1. Fetch all Entries associated to this Price Book
    // Note: 'price_book' and 'price_book_entry' should match your Object Type Names
    const entriesResponse = await client.crm.associations.v4.basicApi.getPage(
      'price_book',
      dto.priceBookId,
      'price_book_entry',
      undefined,
      500,
    );

    if (!entriesResponse.results || entriesResponse.results.length === 0) {
      return [];
    }

    // 2. Map each entry to calculate comparison
    const previewData = await Promise.all(
      entriesResponse.results.map(async (association) => {
        const entryId = association.toObjectId;

        // A. Fetch the Entry to get the Book Price and Product ID
        const entryResponse = await client.crm.objects.basicApi.getById(
          'price_book_entry',
          entryId,
        );

        const entryProperties = entryResponse.properties;
        const bookPrice = Number(entryProperties.price || 0);
        const productId = entryProperties.product_id; // This is our custom property storing ID

        if (!productId) {
          // Skip entries without a valid product_id
          return undefined;
        }

        // B. Fetch the Product to get Standard Price and Name
        const productResponse =
          await client.crm.products.basicApi.getById(productId);

        const productProperties = productResponse.properties;
        // HubSpot Products usually store price in 'price' or 'standard_price'
        const standardPrice = Number(productProperties.price || 0);
        const productName = productProperties.name || 'Unknown Product';

        // C. Calculate Difference
        const difference = standardPrice - bookPrice;

        return {
          productId: productResponse.id,
          productName: productName,
          standardPrice: standardPrice,
          bookPrice: bookPrice,
          currency: entryProperties.currency_code || 'USD',
          difference: difference,
        };
      }),
    );

    // Filter out undefined values with type predicate
    return previewData.filter(
      (item): item is PreviewItem => item !== undefined,
    );
  }

  async applyToDeal(accessToken: string, dto: ApplyPriceBookToDealDto) {
    const client = this.getClient(accessToken);

    // 1) Get entries for this price book
    const entries = await client.crm.associations.v4.basicApi.getPage(
      'price_book',
      dto.priceBookId,
      'price_book_entry',
      undefined,
      500,
    );

    if (!entries.results || entries.results.length === 0) {
      return { message: 'No entries found for this price book' };
    }

    // 2) For each entry, create a line item on the deal
    for (const association of entries.results) {
      const entryId = association.toObjectId;
      const entry = await client.crm.objects.basicApi.getById(
        'price_book_entry',
        entryId,
      );

      const productId = entry.properties.product_id;
      if (!productId) {
        // Skip entries without a valid product_id
        continue;
      }

      const price = Number(entry.properties.price || 0);
      const quantity = 1; // you can make this configurable

      // Optionally fetch product to confirm or pull other details
      const product = await client.crm.products.basicApi.getById(productId);

      // 3) Create line item
      await client.crm.lineItems.basicApi.create({
        properties: {
          hs_product_id: product.id,
          quantity: String(quantity),
          price: String(price),
          amount: String(price * quantity),
        },
        associations: [
          {
            to: { id: dto.dealId },
            types: [
              {
                associationCategory:
                  AssociationSpecAssociationCategoryEnum.HubspotDefined,
                associationTypeId: 20, // deal-to-lineitem association type ID
              },
            ],
          },
        ],
      });
    }

    return { message: 'Price book applied to deal successfully' };
  }
}
