import { Module } from '@nestjs/common';
import { CartService } from './cart.service';
import { CartController } from './cart.controller';
import { PrismaModule } from 'src/prisma/prisma.module';

@Module({
	controllers: [CartController],
	imports: [PrismaModule],
	providers: [CartService],
})
export class CartModule {}
