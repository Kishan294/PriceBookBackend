// src/price-book/dto/apply-price-book-to-deal.dto.ts
export class ApplyPriceBookToDealDto {
  dealId: string;
  priceBookId: string;
  productIds?: string[]; // if empty, you can default to "all applicable entries"
  replaceLineItems?: boolean; // whether to remove/replace existing line items
}
