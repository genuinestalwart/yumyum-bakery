import {
	ConflictException,
	Injectable,
	NotFoundException,
} from '@nestjs/common';
import { UpdateCustomerEmailDto } from './dto/update-customer-email.dto.js';
import { Auth0Service } from 'src/auth0/auth0.service.js';
import { PrismaService } from 'src/prisma/prisma.service.js';
import { UsersService } from 'src/users/users.service.js';
import { ROLES } from 'src/common/types/roles.types.js';
import { ERROR_MESSAGES } from 'src/common/constants/errors.constants.js';
import { Prisma } from 'prisma/generated/client.js';
import { serializeProtectedUser } from 'src/users/users.utils.js';
import { ProtectedUserResponseDto } from 'src/users/dto/protected-user-response.dto.js';
import { createLogger } from 'src/common/utils/logger.util.js';
import { activeStatuses } from './customers.utils.js';
import { ResendService } from 'src/resend/resend.service.js';

@Injectable()
export class CustomersService {
	private readonly logger = createLogger(CustomersService.name);

	constructor(
		private readonly auth0Service: Auth0Service,
		private readonly prismaService: PrismaService,
		private readonly resendService: ResendService,
		private readonly usersService: UsersService,
	) {}

	async resendVerificationEmail(user_id: string): Promise<void> {
		const customer = await this.usersService.findProtectedOne(user_id);
		this.usersService.ensureNotBlocked(customer.blocked, customer.role);

		if (customer.emailVerified) {
			throw new ConflictException(ERROR_MESSAGES.CONFLICT_STATE);
		}

		await this.auth0Service.jobs.verificationEmail.create({ user_id });
	}

	async updateEmail(
		dto: UpdateCustomerEmailDto,
		id: string,
	): Promise<ProtectedUserResponseDto> {
		const customer = await this.usersService.findProtectedOne(id);
		this.usersService.ensureNotBlocked(customer.blocked, customer.role);

		if (dto.email === customer.email) {
			return customer;
		}

		const updatedCustomer = await this.auth0Service.users.update(id, {
			email: dto.email,
			email_verified: false,
			verify_email: true,
		});

		// await this.resendService.emails.send({});
		this.logger.log(`CUSTOMER's email updated successfully | ID: ${id}`);
		return serializeProtectedUser(updatedCustomer);
	}

	async ban(id: string): Promise<ProtectedUserResponseDto> {
		return this.setBlockStatus(true, id);
	}

	async unban(id: string): Promise<ProtectedUserResponseDto> {
		return this.setBlockStatus(false, id);
	}

	async delete(id: string): Promise<void> {
		const { blocked } = await this.usersService.findProtectedOne(id);
		this.usersService.ensureNotBlocked(blocked, ROLES.CUSTOMER);

		const ongoingOrders = await this.prismaService.order.count({
			where: { customerId: id, orderStatus: activeStatuses },
		});

		if (ongoingOrders > 0) {
			this.logger.warn(`CUSTOMER has unfinished orders | ID: ${id}`);
			throw new ConflictException(ERROR_MESSAGES.CONFLICT_STATE);
		}

		await this.prismaService.$transaction(async (tx) => {
			await this.purgeAccountData(id, tx);

			await tx.order.updateMany({
				data: { customerId: null },
				where: { customerId: id },
			});

			await this.auth0Service.users.delete(id);
		});

		// await this.resendService.emails.send({});
		this.logger.log(`CUSTOMER deleted successfully | ID: ${id}`);
	}

	private async purgeAccountData(
		customerId: string,
		tx: Prisma.TransactionClient,
	): Promise<void> {
		await tx.cartItem.deleteMany({ where: { customerId } });
		await tx.review.deleteMany({ where: { customerId } });
		await tx.subscription.deleteMany({ where: { customerId } });
	}

	private async setBlockStatus(
		blocked: boolean,
		id: string,
	): Promise<ProtectedUserResponseDto> {
		const user = await this.usersService.findProtectedOne(id);

		if (user.role !== ROLES.CUSTOMER) {
			throw new NotFoundException(ERROR_MESSAGES.NOT_FOUND);
		}

		if (user.blocked === blocked) {
			return user;
		}

		if (blocked) {
			const customer = await this.prismaService.$transaction(async (tx) => {
				await this.purgeAccountData(id, tx);

				await tx.order.updateMany({
					data: { orderStatus: 'CANCELLED' },
					where: { customerId: id, orderStatus: activeStatuses },
				});

				return await this.auth0Service.users.update(id, { blocked });
			});

			// await this.resendService.emails.send({});
			this.logger.log(`CUSTOMER banned successfully | ID: ${id}`);
			return serializeProtectedUser(customer);
		} else {
			const customer = await this.auth0Service.users.update(id, { blocked });
			this.logger.log(`CUSTOMER unbanned successfully | ID: ${id}`);
			return serializeProtectedUser(customer);
		}
	}
}
