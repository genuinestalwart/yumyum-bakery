import { Module } from '@nestjs/common';
import { CartService } from './cart.service.js';
import { CartController } from './cart.controller.js';
import { PrismaModule } from 'src/prisma/prisma.module.js';

@Module({
	controllers: [CartController],
	imports: [PrismaModule],
	providers: [CartService],
})
export class CartModule {}
