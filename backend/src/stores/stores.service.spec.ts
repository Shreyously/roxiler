import { BadRequestException } from '@nestjs/common';
import { StoresService } from './stores.service';

describe('StoresService', () => {
  const prisma: any = {
    store: { findUnique: jest.fn(), findMany: jest.fn(), count: jest.fn() },
    rating: { findUnique: jest.fn(), create: jest.fn(), update: jest.fn() },
  };

  let service: StoresService;

  beforeEach(() => {
    jest.clearAllMocks();
    service = new StoresService(prisma);
  });

  it('blocks duplicate rating create', async () => {
    prisma.rating.findUnique.mockResolvedValue({ id: 'existing' });
    await expect(service.submitRating('u1', 's1', { value: 5 })).rejects.toBeInstanceOf(BadRequestException);
  });

  it('updates existing rating', async () => {
    prisma.rating.findUnique.mockResolvedValue({ id: 'r1' });
    prisma.rating.update.mockResolvedValue({ id: 'r1', value: 3 });

    const res = await service.updateRating('u1', 's1', { value: 3 });
    expect(res.value).toBe(3);
  });
});
