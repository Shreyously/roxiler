import { BadRequestException, Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class OwnerService {
  constructor(private readonly prisma: PrismaService) {}

  async dashboard(userId: string) {
    const store = await this.prisma.store.findUnique({
      where: { ownerId: userId },
      include: { ratings: { select: { value: true } } },
    });
    if (!store) {
      throw new BadRequestException('No store mapped for this owner');
    }

    const count = store.ratings.length;
    const averageRating = count
      ? Number((store.ratings.reduce((sum, rating) => sum + rating.value, 0) / count).toFixed(1))
      : null;

    return {
      storeId: store.id,
      storeName: store.name,
      averageRating,
      totalRatings: count,
    };
  }

  async ratingsByUsers(userId: string) {
    const store = await this.prisma.store.findUnique({
      where: { ownerId: userId },
      select: { id: true },
    });
    if (!store) {
      throw new BadRequestException('No store mapped for this owner');
    }

    return this.prisma.rating.findMany({
      where: { storeId: store.id },
      orderBy: { createdAt: 'desc' },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            address: true,
          },
        },
      },
    });
  }
}

