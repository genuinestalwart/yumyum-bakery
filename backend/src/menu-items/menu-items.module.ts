import { Module } from '@nestjs/common';
import { MenuItemsService } from './menu-items.service.js';
import { MenuItemsController } from './menu-items.controller.js';
import { PrismaModule } from 'src/prisma/prisma.module.js';
import { ReviewsModule } from 'src/reviews/reviews.module.js';

@Module({
	controllers: [MenuItemsController],
	exports: [MenuItemsService],
	imports: [PrismaModule, ReviewsModule],
	providers: [MenuItemsService],
})
export class MenuItemsModule {}
