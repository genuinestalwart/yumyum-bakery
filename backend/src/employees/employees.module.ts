import { Module } from '@nestjs/common';
import { EmployeesService } from './employees.service';
import { EmployeesController } from './employees.controller';
import { Auth0Module } from 'src/auth0/auth0.module';
import { ResendModule } from 'src/resend/resend.module';
import { UsersModule } from 'src/users/users.module';

@Module({
	controllers: [EmployeesController],
	imports: [Auth0Module, ResendModule, UsersModule],
	providers: [EmployeesService],
})
export class EmployeesModule {}
