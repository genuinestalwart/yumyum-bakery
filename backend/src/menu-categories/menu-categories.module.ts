import { Module } from '@nestjs/common';
import { MenuCategoriesService } from './menu-categories.service.js';
import { MenuCategoriesController } from './menu-categories.controller.js';
import { PrismaModule } from 'src/prisma/prisma.module.js';

@Module({
	controllers: [MenuCategoriesController],
	imports: [PrismaModule],
	providers: [MenuCategoriesService],
})
export class MenuCategoriesModule {}
