import { BadRequestException, Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { RateStoreDto } from './dto/rate-store.dto';
import { StoreListQueryDto } from './dto/store-list-query.dto';

const SORTABLE = new Set(['name', 'address', 'createdAt']);

@Injectable()
export class StoresService {
  constructor(private readonly prisma: PrismaService) {}

  async listStoresForUser(userId: string, query: StoreListQueryDto) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 10;
    const skip = (page - 1) * limit;
    const sortBy = SORTABLE.has(query.sortBy ?? '') ? query.sortBy! : 'createdAt';
    const sortOrder = query.sortOrder ?? 'desc';

    const mode = Prisma.QueryMode.insensitive;

    const searchFilter: Prisma.StoreWhereInput =
      query.search && query.search.trim()
        ? {
            OR: [
              { name: { contains: query.search, mode } },
              { address: { contains: query.search, mode } },
            ],
          }
        : {};

    const where: Prisma.StoreWhereInput = {
      ...(query.name ? { name: { contains: query.name, mode } } : {}),
      ...(query.address ? { address: { contains: query.address, mode } } : {}),
      ...searchFilter,
    };

    const [stores, total] = await Promise.all([
      this.prisma.store.findMany({
        where,
        skip,
        take: limit,
        orderBy: { [sortBy]: sortOrder },
        include: {
          ratings: {
            select: { value: true, userId: true },
          },
        },
      }),
      this.prisma.store.count({ where }),
    ]);

    const items = stores.map((store) => {
      const totalRatings = store.ratings.length;
      const overallRating = totalRatings
        ? Number((store.ratings.reduce((sum, rating) => sum + rating.value, 0) / totalRatings).toFixed(1))
        : null;
      const submitted = store.ratings.find((r) => r.userId === userId);
      return {
        id: store.id,
        name: store.name,
        address: store.address,
        overallRating,
        submittedRating: submitted?.value ?? null,
      };
    });

    return { items, total, page, limit };
  }

  async submitRating(userId: string, storeId: string, dto: RateStoreDto) {
    const exists = await this.prisma.rating.findUnique({ where: { userId_storeId: { userId, storeId } } });
    if (exists) {
      throw new BadRequestException('Rating already exists. Use update endpoint.');
    }

    await this.ensureStoreExists(storeId);
    return this.prisma.rating.create({
      data: { userId, storeId, value: dto.value },
    });
  }

  async updateRating(userId: string, storeId: string, dto: RateStoreDto) {
    const exists = await this.prisma.rating.findUnique({ where: { userId_storeId: { userId, storeId } } });
    if (!exists) {
      throw new BadRequestException('Rating does not exist. Use create endpoint.');
    }

    return this.prisma.rating.update({
      where: { userId_storeId: { userId, storeId } },
      data: { value: dto.value },
    });
  }

  private async ensureStoreExists(storeId: string) {
    const store = await this.prisma.store.findUnique({ where: { id: storeId }, select: { id: true } });
    if (!store) {
      throw new BadRequestException('Store not found');
    }
  }
}

