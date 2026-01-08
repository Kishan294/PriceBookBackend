// src/price-book/price-book.controller.ts
import { Body, Controller, Get, Post, Query } from '@nestjs/common';
import { AuthService } from '../auth/auth.service';
import { HubspotService } from '../hubspot/hubspot.service';
import { DealPriceBookService } from './deal-price-book.service';
import { PriceBookEntryService } from './price-book-entry.service';
import { PriceBookService } from './price-book.service';

import { CreatePriceBookEntryDto } from './dto/create-price-book-entry.dto';
import { CreatePriceBookDto } from './dto/create-price-book.dto';
import { PreviewItem } from './dto/preview-item.dto';
import { PreviewPriceBookDto } from './dto/preview-price-book.dto';

@Controller('price-books')
export class PriceBookController {
  constructor(
    private readonly priceBookService: PriceBookService,
    private readonly entryService: PriceBookEntryService,
    private readonly dealPriceBookService: DealPriceBookService,
    private readonly authService: AuthService,
    private readonly hubspotService: HubspotService,
  ) {}

  private async getToken(portalId: string): Promise<string> {
    return await this.authService.getAccessToken(portalId);
  }

  @Get()
  async list(
    @Query('portalId') portalId: string,
    @Query('limit') limit: number = 100,
  ) {
    const accessToken = await this.getToken(portalId);
    return this.priceBookService.list(accessToken, limit);
  }

  @Post()
  async create(
    @Query('portalId') portalId: string,
    @Body() dto: CreatePriceBookDto,
  ) {
    const accessToken = await this.getToken(portalId);
    return this.priceBookService.create(accessToken, dto);
  }

  /**
   * GET /price-books/products
   * Returns list of all Standard Products (for dropdown)
   * FIXED: Clamps limit to max 50 to prevent Gateway Timeout
   */
  @Get('products')
  async listProducts(
    @Query('portalId') portalId: string,
    @Query('limit') limit: number = 20, // 1. Lower default limit
  ) {
    const accessToken = await this.getToken(portalId);
    const client = this.hubspotService.getClient(accessToken);

    // 2. Enforce a maximum limit to prevent slow API calls
    const maxLimit = 50;
    const safeLimit = limit > maxLimit ? maxLimit : limit;

    console.log(`Fetching ${safeLimit} products...`);

    const response = await client.crm.products.basicApi.getPage(safeLimit);

    console.log('Products fetched.');
    return response.results;
  }

  @Post('entries')
  async createEntry(
    @Query('portalId') portalId: string,
    @Body() dto: CreatePriceBookEntryDto,
  ) {
    const accessToken = await this.getToken(portalId);
    return this.entryService.create(accessToken, dto);
  }

  @Post('preview')
  async preview(
    @Query('portalId') portalId: string,
    @Body() dto: PreviewPriceBookDto,
  ): Promise<PreviewItem[]> {
    const accessToken = await this.getToken(portalId);
    return this.dealPriceBookService.preview(accessToken, dto);
  }

  @Post('apply-to-deal')
  async applyToDeal(
    @Query('portalId') portalId: string,
    @Body() dto: PreviewPriceBookDto,
  ) {
    const accessToken = await this.getToken(portalId);
    return this.dealPriceBookService.applyToDeal(accessToken, dto);
  }
}
