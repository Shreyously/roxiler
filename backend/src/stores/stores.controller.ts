import { Body, Controller, Get, Param, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { Roles } from '../common/decorators/roles.decorator';
import { Role } from '../common/enums/role.enum';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { RateStoreDto } from './dto/rate-store.dto';
import { StoreListQueryDto } from './dto/store-list-query.dto';
import { StoresService } from './stores.service';

@Controller('stores')
@UseGuards(JwtAuthGuard, RolesGuard)
export class StoresController {
  constructor(private readonly storesService: StoresService) {}

  @Get()
  @Roles(Role.NORMAL_USER)
  listStores(@CurrentUser('sub') userId: string, @Query() query: StoreListQueryDto) {
    return this.storesService.listStoresForUser(userId, query);
  }

  @Post(':storeId/ratings')
  @Roles(Role.NORMAL_USER)
  createRating(
    @CurrentUser('sub') userId: string,
    @Param('storeId') storeId: string,
    @Body() dto: RateStoreDto,
  ) {
    return this.storesService.submitRating(userId, storeId, dto);
  }

  @Patch(':storeId/ratings')
  @Roles(Role.NORMAL_USER)
  updateRating(
    @CurrentUser('sub') userId: string,
    @Param('storeId') storeId: string,
    @Body() dto: RateStoreDto,
  ) {
    return this.storesService.updateRating(userId, storeId, dto);
  }
}

