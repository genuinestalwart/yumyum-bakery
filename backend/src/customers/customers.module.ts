import { Module } from '@nestjs/common';
import { CustomersService } from './customers.service.js';
import { CustomersController } from './customers.controller.js';
import { Auth0Module } from 'src/auth0/auth0.module.js';
import { PrismaModule } from 'src/prisma/prisma.module.js';
import { ResendModule } from 'src/resend/resend.module.js';
import { ReviewsModule } from 'src/reviews/reviews.module.js';
import { UsersModule } from 'src/users/users.module.js';

@Module({
	controllers: [CustomersController],
	imports: [
		Auth0Module,
		PrismaModule,
		ResendModule,
		ReviewsModule,
		UsersModule,
	],
	providers: [CustomersService],
})
export class CustomersModule {}
