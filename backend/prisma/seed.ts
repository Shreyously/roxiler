import { PrismaClient, Role } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function hash(password: string): Promise<string> {
  return bcrypt.hash(password, 10);
}

async function main() {
  await prisma.rating.deleteMany();
  await prisma.store.deleteMany();
  await prisma.user.deleteMany();

  const admin = await prisma.user.create({
    data: {
      name: 'System Administrator Primary',
      email: 'admin@platform.com',
      address: '100 Admin Plaza, Central Business District, Admin City',
      role: Role.SYSTEM_ADMIN,
      passwordHash: await hash('Admin@123!'),
    },
  });

  const owner = await prisma.user.create({
    data: {
      name: 'Store Owner Account Holder',
      email: 'owner@platform.com',
      address: '44 Market Road, Retail Quarter, Commerce Town',
      role: Role.STORE_OWNER,
      passwordHash: await hash('Owner@123!'),
    },
  });

  const userOne = await prisma.user.create({
    data: {
      name: 'Normal User Account Number One',
      email: 'userone@platform.com',
      address: '23 River Street, North Block, Example City',
      role: Role.NORMAL_USER,
      passwordHash: await hash('UserOne@123!'),
    },
  });

  const userTwo = await prisma.user.create({
    data: {
      name: 'Normal User Account Number Two',
      email: 'usertwo@platform.com',
      address: '87 Garden Avenue, South Block, Example City',
      role: Role.NORMAL_USER,
      passwordHash: await hash('UserTwo@123!'),
    },
  });

  const store = await prisma.store.create({
    data: {
      name: 'Neighborhood Grocery Mega Store',
      email: 'store@platform.com',
      address: '9 Commerce Lane, Main Market, Example City',
      ownerId: owner.id,
    },
  });

  await prisma.rating.createMany({
    data: [
      { userId: userOne.id, storeId: store.id, value: 4 },
      { userId: userTwo.id, storeId: store.id, value: 5 },
    ],
  });

  console.log({ admin: admin.email, owner: owner.email, users: [userOne.email, userTwo.email] });
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => prisma.$disconnect());

