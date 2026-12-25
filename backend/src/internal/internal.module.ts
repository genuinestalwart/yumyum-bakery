import { Module } from '@nestjs/common';
import { InternalController } from './internal.controller.js';
import { MenuItemsModule } from 'src/menu-items/menu-items.module.js';
import { UsersModule } from 'src/users/users.module.js';

@Module({
	controllers: [InternalController],
	imports: [MenuItemsModule, UsersModule],
})
export class InternalModule {}
