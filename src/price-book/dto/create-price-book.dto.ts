// src/price-book/dto/create-price-book.dto.ts
export class CreatePriceBookDto {
  name: string;
  description?: string;
  marketplace?: string;
  currency: string; // e.g. "USD"
  status?: 'active' | 'draft' | 'archived';
  validFrom?: string; // ISO date
  validTo?: string;
}
