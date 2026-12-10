import {
	Controller,
	Get,
	Post,
	Body,
	Patch,
	Param,
	Query,
	ParseUUIDPipe,
	Headers,
	BadRequestException,
	RawBody,
} from '@nestjs/common';
import { OrdersService } from './services/orders.service';
import { StatusesService } from './services/statuses.service';
import { CreateOrderDto } from './dto/create-order.dto';
import { Requester } from 'src/common/decorators/requester.decorator';
import { ROLES, type RequestedBy } from 'src/common/types/roles.types';
import { OrderStatus } from 'prisma/generated/enums';
import {
	ApiGlobalErrors,
	ApiUpdateAndConflict,
} from 'src/common/decorators/swagger.decorators';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import {
	ApiCheckoutResource,
	ApiCreateOrderResource,
	ApiFindProtectedManyOrdersResource,
	ApiFindProtectedOneOrderResource,
	ApiHandleStripeWebhookResource,
} from './orders.decorators';
import { UpdateOrderStatusDto } from './dto/update-order-status.dto';
import { RequireRoles } from 'src/common/decorators/require-roles.decorator';
import { AssignRiderDto } from './dto/assign-rider.dto';
import { FinishOrderDto } from './dto/finish-order.dto';
import { FindProtectedManyOrdersDto } from './dto/find-protected-many-orders.dto';
import { PaymentService } from './services/payment.service';
import { ERROR_MESSAGES } from 'src/common/constants/errors.constants';
import { OrderResponseDto } from './dto/order-response.dto';

@ApiGlobalErrors()
@ApiTags('Orders')
@Controller('orders')
export class OrdersController {
	constructor(
		private readonly ordersService: OrdersService,
		private readonly paymentService: PaymentService,
		private readonly statusesService: StatusesService,
	) {}

	@ApiCreateOrderResource()
	@ApiOperation({ summary: 'Create a new order' })
	@Post()
	@RequireRoles(ROLES.ADMIN, ROLES.CUSTOMER, ROLES.MANAGER, ROLES.STAFF)
	async create(
		@Body() body: CreateOrderDto,
		@Requester() requester: RequestedBy,
	): Promise<OrderResponseDto> {
		const isCustomer = requester.role === ROLES.CUSTOMER;
		const customerId = isCustomer ? requester.id : undefined;
		return this.ordersService.create(body, customerId);
	}

	@ApiFindProtectedManyOrdersResource()
	@ApiOperation({ summary: 'Find many protected orders' })
	@Get()
	@RequireRoles(ROLES.ADMIN, ROLES.CUSTOMER, ROLES.MANAGER, ROLES.STAFF)
	async findProtectedMany(
		@Query() query: FindProtectedManyOrdersDto,
		@Requester() requester: RequestedBy,
	): Promise<OrderResponseDto[]> {
		const { id, role } = requester;
		const isCustomer = role === ROLES.CUSTOMER;
		return this.ordersService.findProtectedMany(id, query, isCustomer);
	}

	@ApiHandleStripeWebhookResource()
	@ApiOperation({ summary: 'Stripe webhook to receive event notifications' })
	@Post('stripe-webhook')
	async handleWebhook(
		@RawBody() rawBody?: Buffer,
		@Headers('stripe-signature') signature?: string,
	): Promise<void> {
		if (!rawBody || !signature) {
			throw new BadRequestException(ERROR_MESSAGES.BAD_REQUEST);
		}

		return this.paymentService.handleWebhook(rawBody, signature);
	}

	@ApiFindProtectedOneOrderResource()
	@ApiOperation({ summary: 'Find a protected order' })
	@Get(':id')
	@RequireRoles(ROLES.ADMIN, ROLES.CUSTOMER, ROLES.MANAGER, ROLES.STAFF)
	async findProtectedOne(
		@Param('id', ParseUUIDPipe) id: string,
		@Requester() requester: RequestedBy,
	): Promise<OrderResponseDto> {
		const isCustomer = requester.role === ROLES.CUSTOMER;
		return this.ordersService.findProtectedOne(requester.id, id, isCustomer);
	}

	@ApiCheckoutResource()
	@ApiOperation({ summary: 'Set up a checkout of an order' })
	@Post(':id/checkout')
	@RequireRoles(ROLES.ADMIN, ROLES.CUSTOMER, ROLES.MANAGER, ROLES.STAFF)
	async checkout(
		@Param('id', ParseUUIDPipe) id: string,
		@Requester() requester: RequestedBy,
	): Promise<OrderResponseDto> {
		const isCustomer = requester.role === ROLES.CUSTOMER;
		return this.paymentService.checkout(id, isCustomer);
	}

	@ApiOperation({ summary: 'Update the status of an order' })
	@ApiUpdateAndConflict({ type: OrderResponseDto })
	@Patch(':id/status')
	@RequireRoles(ROLES.ADMIN, ROLES.MANAGER, ROLES.STAFF)
	async updateStatus(
		@Body() body: UpdateOrderStatusDto,
		@Param('id', ParseUUIDPipe) id: string,
	): Promise<OrderResponseDto> {
		return this.statusesService.updateStatus(id, body.orderStatus);
	}

	@ApiOperation({ summary: 'Accept an order' })
	@ApiUpdateAndConflict({ type: OrderResponseDto })
	@Patch(':id/accept')
	@RequireRoles(ROLES.ADMIN, ROLES.MANAGER, ROLES.STAFF)
	async accept(
		@Param('id', ParseUUIDPipe) id: string,
	): Promise<OrderResponseDto> {
		return this.statusesService.updateStatus(id, OrderStatus.ACCEPTED);
	}

	@ApiOperation({ summary: 'Reject an order' })
	@ApiUpdateAndConflict({ type: OrderResponseDto })
	@Patch(':id/reject')
	@RequireRoles(ROLES.ADMIN, ROLES.MANAGER, ROLES.STAFF)
	async reject(
		@Param('id', ParseUUIDPipe) id: string,
	): Promise<OrderResponseDto> {
		return this.statusesService.updateStatus(id, OrderStatus.REJECTED);
	}

	@ApiOperation({ summary: 'Mark an order as failed' })
	@ApiUpdateAndConflict({ type: OrderResponseDto })
	@Patch(':id/fail')
	@RequireRoles(ROLES.ADMIN, ROLES.MANAGER)
	async fail(
		@Param('id', ParseUUIDPipe) id: string,
	): Promise<OrderResponseDto> {
		return this.statusesService.updateStatus(id, OrderStatus.FAILED);
	}

	@ApiOperation({ summary: 'Mark an order as finished' })
	@ApiUpdateAndConflict({ type: OrderResponseDto })
	@Patch(':id/finish')
	@RequireRoles(ROLES.ADMIN, ROLES.MANAGER, ROLES.STAFF)
	async finish(
		@Body() body: FinishOrderDto,
		@Param('id', ParseUUIDPipe) id: string,
	): Promise<OrderResponseDto> {
		return this.statusesService.finish(id, body.verificationCode);
	}

	@ApiOperation({ summary: 'Cancel an order' })
	@ApiUpdateAndConflict({ type: OrderResponseDto })
	@Patch(':id/cancel')
	@RequireRoles(ROLES.ADMIN, ROLES.CUSTOMER, ROLES.MANAGER, ROLES.STAFF)
	async cancel(
		@Param('id', ParseUUIDPipe) id: string,
		@Requester() requester: RequestedBy,
	): Promise<OrderResponseDto> {
		const isCustomer = requester.role === ROLES.CUSTOMER;
		const customerId = isCustomer ? requester.id : undefined;
		return this.statusesService.cancel(customerId, id);
	}

	@ApiOperation({ summary: 'Reject an order' })
	@ApiUpdateAndConflict({ type: OrderResponseDto })
	@Patch(':id/mark-as-paid')
	@RequireRoles(ROLES.ADMIN, ROLES.MANAGER, ROLES.STAFF)
	async markAsPaid(
		@Param('id', ParseUUIDPipe) id: string,
	): Promise<OrderResponseDto> {
		return this.paymentService.markAsPaid(id);
	}

	@ApiOperation({ summary: 'Assign rider to an order' })
	@ApiUpdateAndConflict({ type: OrderResponseDto })
	@Patch(':id/rider')
	@RequireRoles(ROLES.ADMIN, ROLES.MANAGER, ROLES.STAFF)
	async assignRider(
		@Body() body: AssignRiderDto,
		@Param('id', ParseUUIDPipe) id: string,
	): Promise<OrderResponseDto> {
		return this.ordersService.assignRider(id, body.riderId);
	}
}
