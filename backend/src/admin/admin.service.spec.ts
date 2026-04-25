import { AdminService } from './admin.service';

describe('AdminService', () => {
  const prisma: any = {
    user: { count: jest.fn() },
    store: { count: jest.fn() },
    rating: { count: jest.fn() },
  };

  let service: AdminService;

  beforeEach(() => {
    jest.clearAllMocks();
    service = new AdminService(prisma);
  });

  it('returns dashboard stats', async () => {
    prisma.user.count.mockResolvedValue(5);
    prisma.store.count.mockResolvedValue(3);
    prisma.rating.count.mockResolvedValue(9);

    const stats = await service.dashboardStats();
    expect(stats).toEqual({ totalUsers: 5, totalStores: 3, totalRatings: 9 });
  });
});
