import { Module } from '@nestjs/common';
import { EmployeesService } from './employees.service.js';
import { EmployeesController } from './employees.controller.js';
import { Auth0Module } from 'src/auth0/auth0.module.js';
import { ResendModule } from 'src/resend/resend.module.js';
import { UsersModule } from 'src/users/users.module.js';

@Module({
	controllers: [EmployeesController],
	imports: [Auth0Module, ResendModule, UsersModule],
	providers: [EmployeesService],
})
export class EmployeesModule {}
