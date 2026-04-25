import { UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { Role } from '../common/enums/role.enum';
import { AuthService } from './auth.service';

describe('AuthService', () => {
  const prisma: any = {
    user: {
      findUnique: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
    },
  };
  const jwt: Partial<JwtService> = { sign: jest.fn(() => 'token') };

  let service: AuthService;

  beforeEach(() => {
    jest.clearAllMocks();
    service = new AuthService(prisma, jwt as JwtService);
  });

  it('logs in valid user', async () => {
    const passwordHash = await bcrypt.hash('User@1234!', 10);
    prisma.user.findUnique.mockResolvedValue({
      id: '1',
      email: 'u@test.com',
      name: 'Normal User Account Number One',
      address: 'Some address',
      role: Role.NORMAL_USER,
      passwordHash,
    });

    const result = await service.login({ email: 'u@test.com', password: 'User@1234!' });
    expect(result.accessToken).toBe('token');
    expect(result.user.email).toBe('u@test.com');
  });

  it('throws unauthorized for invalid password', async () => {
    const passwordHash = await bcrypt.hash('User@1234!', 10);
    prisma.user.findUnique.mockResolvedValue({
      id: '1',
      email: 'u@test.com',
      name: 'Normal User Account Number One',
      address: 'Some address',
      role: Role.NORMAL_USER,
      passwordHash,
    });

    await expect(service.login({ email: 'u@test.com', password: 'bad' })).rejects.toBeInstanceOf(
      UnauthorizedException,
    );
  });
});

