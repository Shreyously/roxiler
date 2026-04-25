import { BadRequestException, Injectable } from '@nestjs/common';
import { Prisma, Role } from '@prisma/client';
import * as bcrypt from 'bcrypt';
import { ListQueryDto } from '../common/dto/list-query.dto';
import { PrismaService } from '../prisma/prisma.service';
import { CreateStoreDto } from './dto/create-store.dto';
import { CreateUserDto } from './dto/create-user.dto';

const USER_SORTABLE = new Set(['name', 'email', 'address', 'role', 'createdAt']);
const STORE_SORTABLE = new Set(['name', 'email', 'address', 'createdAt']);

@Injectable()
export class AdminService {
  constructor(private readonly prisma: PrismaService) {}

  async createUser(dto: CreateUserDto) {
    const existing = await this.prisma.user.findUnique({ where: { email: dto.email } });
    if (existing) {
      throw new BadRequestException('Email already exists');
    }

    const passwordHash = await bcrypt.hash(dto.password, 10);
    const user = await this.prisma.user.create({
      data: {
        name: dto.name,
        email: dto.email,
        address: dto.address,
        role: dto.role as Role,
        passwordHash,
      },
      select: {
        id: true,
        name: true,
        email: true,
        address: true,
        role: true,
        createdAt: true,
      },
    });

    return user;
  }

  async createStore(dto: CreateStoreDto) {
    const owner = await this.prisma.user.findUnique({ where: { id: dto.ownerId } });
    if (!owner || owner.role !== Role.STORE_OWNER) {
      throw new BadRequestException('ownerId must belong to a STORE_OWNER user');
    }

    const alreadyOwnsStore = await this.prisma.store.findUnique({ where: { ownerId: owner.id } });
    if (alreadyOwnsStore) {
      throw new BadRequestException('This store owner is already linked to a store');
    }

    const emailExists = await this.prisma.store.findUnique({ where: { email: dto.email } });
    if (emailExists) {
      throw new BadRequestException('Store email already exists');
    }

    return this.prisma.store.create({
      data: {
        name: dto.name,
        email: dto.email,
        address: dto.address,
        ownerId: dto.ownerId,
      },
      include: {
        owner: { select: { id: true, name: true, email: true } },
      },
    });
  }

  async dashboardStats() {
    const [totalUsers, totalStores, totalRatings] = await Promise.all([
      this.prisma.user.count(),
      this.prisma.store.count(),
      this.prisma.rating.count(),
    ]);

    return { totalUsers, totalStores, totalRatings };
  }

  async listUsers(query: ListQueryDto) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 10;
    const skip = (page - 1) * limit;
    const sortBy = USER_SORTABLE.has(query.sortBy ?? '') ? (query.sortBy as keyof Prisma.UserOrderByWithRelationInput) : 'createdAt';
    const sortOrder = query.sortOrder ?? 'desc';

    const where: Prisma.UserWhereInput = {
      ...(query.name ? { name: { contains: query.name, mode: 'insensitive' } } : {}),
      ...(query.email ? { email: { contains: query.email, mode: 'insensitive' } } : {}),
      ...(query.address ? { address: { contains: query.address, mode: 'insensitive' } } : {}),
      ...(query.role
        ? { role: query.role as Role }
        : { role: { in: [Role.SYSTEM_ADMIN, Role.NORMAL_USER] } }),
    };

    const [items, total] = await Promise.all([
      this.prisma.user.findMany({
        where,
        skip,
        take: limit,
        orderBy: { [sortBy]: sortOrder },
        select: { id: true, name: true, email: true, address: true, role: true, createdAt: true },
      }),
      this.prisma.user.count({ where }),
    ]);

    return { items, total, page, limit };
  }

  async getUserDetail(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        name: true,
        email: true,
        address: true,
        role: true,
        storeOwned: {
          select: {
            id: true,
            name: true,
            ratings: { select: { value: true } },
          },
        },
      },
    });

    if (!user) {
      throw new BadRequestException('User not found');
    }

    let storeRating: number | null = null;
    if (user.storeOwned) {
      const count = user.storeOwned.ratings.length;
      const total = user.storeOwned.ratings.reduce((sum, r) => sum + r.value, 0);
      storeRating = count ? Number((total / count).toFixed(1)) : null;
    }

    return {
      ...user,
      storeRating,
    };
  }

  async listStores(query: ListQueryDto) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 10;
    const skip = (page - 1) * limit;
    const sortBy = STORE_SORTABLE.has(query.sortBy ?? '') ? (query.sortBy as keyof Prisma.StoreOrderByWithRelationInput) : 'createdAt';
    const sortOrder = query.sortOrder ?? 'desc';

    const where: Prisma.StoreWhereInput = {
      ...(query.name ? { name: { contains: query.name, mode: 'insensitive' } } : {}),
      ...(query.email ? { email: { contains: query.email, mode: 'insensitive' } } : {}),
      ...(query.address ? { address: { contains: query.address, mode: 'insensitive' } } : {}),
    };

    const [stores, total] = await Promise.all([
      this.prisma.store.findMany({
        where,
        skip,
        take: limit,
        orderBy: { [sortBy]: sortOrder },
        include: { ratings: { select: { value: true } } },
      }),
      this.prisma.store.count({ where }),
    ]);

    const items = stores.map((store) => {
      const count = store.ratings.length;
      const avg = count
        ? Number((store.ratings.reduce((sum, r) => sum + r.value, 0) / count).toFixed(1))
        : null;
      return {
        id: store.id,
        name: store.name,
        email: store.email,
        address: store.address,
        rating: avg,
      };
    });

    return { items, total, page, limit };
  }
}
