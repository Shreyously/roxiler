import { INestApplication } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Test, TestingModule } from '@nestjs/testing';
import * as bcrypt from 'bcrypt';
import request from 'supertest';
import { AppModule } from '../src/app.module';
import { PrismaService } from '../src/prisma/prisma.service';

describe('App e2e', () => {
  let app: INestApplication;
  let jwt: JwtService;

  const mockPrisma = {
    user: {
      findUnique: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      findMany: jest.fn(),
      count: jest.fn(),
    },
    store: {
      findUnique: jest.fn(),
      findMany: jest.fn(),
      count: jest.fn(),
      create: jest.fn(),
    },
    rating: {
      findUnique: jest.fn(),
      findMany: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      count: jest.fn(),
    },
  };

  const tokenFor = (role: 'SYSTEM_ADMIN' | 'NORMAL_USER' | 'STORE_OWNER', sub: string) =>
    jwt.sign({ sub, role, email: `${sub}@test.com` });

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    })
      .overrideProvider(PrismaService)
      .useValue(mockPrisma)
      .compile();

    app = moduleFixture.createNestApplication();
    await app.init();
    jwt = moduleFixture.get(JwtService);
  });

  beforeEach(() => {
    jest.clearAllMocks();

    mockPrisma.user.count.mockResolvedValue(3);
    mockPrisma.store.count.mockResolvedValue(1);
    mockPrisma.rating.count.mockResolvedValue(2);
    mockPrisma.user.findMany.mockResolvedValue([]);
    mockPrisma.store.findMany.mockResolvedValue([]);
    mockPrisma.user.findUnique.mockResolvedValue(null);
    mockPrisma.store.findUnique.mockResolvedValue(null);
    mockPrisma.rating.findUnique.mockResolvedValue(null);
  });

  afterAll(async () => {
    await app.close();
  });

  it('rejects protected route without token', async () => {
    await request(app.getHttpServer()).get('/admin/dashboard').expect(401);
  });

  it('allows login and role-guarded access for admin', async () => {
    const hash = await bcrypt.hash('Admin@123!', 10);
    mockPrisma.user.findUnique.mockImplementation(({ where }: any) => {
      if (where.email === 'admin@platform.com') {
        return Promise.resolve({
          id: 'admin-1',
          email: 'admin@platform.com',
          name: 'System Administrator Primary',
          address: 'Admin Address',
          role: 'SYSTEM_ADMIN',
          passwordHash: hash,
        });
      }
      return Promise.resolve(null);
    });

    const loginResponse = await request(app.getHttpServer())
      .post('/auth/login')
      .send({ email: 'admin@platform.com', password: 'Admin@123!' })
      .expect(201);

    expect(loginResponse.body.user.role).toBe('SYSTEM_ADMIN');
    const adminToken = loginResponse.body.accessToken;
    await request(app.getHttpServer())
      .get('/admin/dashboard')
      .set('Authorization', `Bearer ${adminToken}`)
      .expect(200);

    const normalToken = tokenFor('NORMAL_USER', 'user-1');
    await request(app.getHttpServer())
      .get('/admin/dashboard')
      .set('Authorization', `Bearer ${normalToken}`)
      .expect(403);
  });

  it('supports normal user rating create and update flow', async () => {
    const userToken = tokenFor('NORMAL_USER', 'user-1');

    mockPrisma.store.findUnique.mockResolvedValue({ id: 'store-1' });
    mockPrisma.rating.findUnique
      .mockResolvedValueOnce(null)
      .mockResolvedValueOnce({ id: 'rating-1', userId: 'user-1', storeId: 'store-1', value: 4 });
    mockPrisma.rating.create.mockResolvedValue({
      id: 'rating-1',
      userId: 'user-1',
      storeId: 'store-1',
      value: 4,
    });
    mockPrisma.rating.update.mockResolvedValue({
      id: 'rating-1',
      userId: 'user-1',
      storeId: 'store-1',
      value: 5,
    });

    const createResponse = await request(app.getHttpServer())
      .post('/stores/store-1/ratings')
      .set('Authorization', `Bearer ${userToken}`)
      .send({ value: 4 })
      .expect(201);
    expect(createResponse.body.value).toBe(4);

    const updateResponse = await request(app.getHttpServer())
      .patch('/stores/store-1/ratings')
      .set('Authorization', `Bearer ${userToken}`)
      .send({ value: 5 })
      .expect(200);
    expect(updateResponse.body.value).toBe(5);
  });

  it('supports admin list filter and sorting behavior', async () => {
    const adminToken = tokenFor('SYSTEM_ADMIN', 'admin-1');
    mockPrisma.user.findMany.mockResolvedValue([]);
    mockPrisma.user.count.mockResolvedValue(0);

    await request(app.getHttpServer())
      .get('/admin/users?name=alpha&sortBy=role&sortOrder=asc')
      .set('Authorization', `Bearer ${adminToken}`)
      .expect(200);

    expect(mockPrisma.user.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        orderBy: { role: 'asc' },
        where: expect.objectContaining({
          name: expect.objectContaining({ contains: 'alpha' }),
        }),
      }),
    );
  });

  it('restricts owner dashboard access and scopes data to owner id', async () => {
    const ownerToken = tokenFor('STORE_OWNER', 'owner-1');
    const normalToken = tokenFor('NORMAL_USER', 'user-1');

    mockPrisma.store.findUnique.mockResolvedValue({
      id: 'store-1',
      name: 'Demo Store',
      ratings: [{ value: 4 }, { value: 5 }],
    });

    const response = await request(app.getHttpServer())
      .get('/owner/dashboard')
      .set('Authorization', `Bearer ${ownerToken}`)
      .expect(200);

    expect(response.body.averageRating).toBe(4.5);
    expect(mockPrisma.store.findUnique).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { ownerId: 'owner-1' },
      }),
    );

    await request(app.getHttpServer())
      .get('/owner/dashboard')
      .set('Authorization', `Bearer ${normalToken}`)
      .expect(403);
  });
});

