import { Module } from '@nestjs/common';
import { ReviewsService } from './reviews.service.js';
import { ReviewsController } from './reviews.controller.js';
import { PrismaModule } from 'src/prisma/prisma.module.js';

@Module({
	controllers: [ReviewsController],
	exports: [ReviewsService],
	imports: [PrismaModule],
	providers: [ReviewsService],
})
export class ReviewsModule {}
