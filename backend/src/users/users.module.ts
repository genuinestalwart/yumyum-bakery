import { Module } from '@nestjs/common';
import { UsersService } from './users.service.js';
import { UsersController } from './users.controller.js';
import { Auth0Module } from 'src/auth0/auth0.module.js';

@Module({
	controllers: [UsersController],
	exports: [UsersService],
	imports: [Auth0Module],
	providers: [UsersService],
})
export class UsersModule {}
