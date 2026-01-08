// src/price-book/dto/create-price-book-entry.dto.ts
export class CreatePriceBookEntryDto {
  priceBookId: string; // HubSpot ID for price book object
  productId: string; // HubSpot product ID (hs_object_id or id)
  price: number;
  currencyCode: string;
  minQty?: number;
  maxQty?: number;
  validFrom?: string;
  validTo?: string;
}
