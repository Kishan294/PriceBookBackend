// src/price-book/interfaces/preview-item.interface.ts
export interface PreviewItem {
  productId: string;
  productName: string;
  standardPrice: number;
  bookPrice: number;
  currency: string;
  difference: number;
}
