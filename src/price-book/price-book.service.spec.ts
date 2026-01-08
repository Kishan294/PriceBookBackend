import { Test, TestingModule } from '@nestjs/testing';
import { PriceBookService } from './price-book.service';

describe('PriceBookService', () => {
  let service: PriceBookService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [PriceBookService],
    }).compile();

    service = module.get<PriceBookService>(PriceBookService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
