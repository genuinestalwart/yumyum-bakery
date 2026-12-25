import {
	Controller,
	Get,
	Post,
	Body,
	Patch,
	Param,
	Query,
	ParseUUIDPipe,
} from '@nestjs/common';
import { OrdersService } from './services/orders.service.js';
import { StatusesService } from './services/statuses.service.js';
import { CreateOrderDto } from './dto/create-order.dto.js';
import { Requester } from 'src/common/decorators/requester.decorator.js';
import { ROLES, type RequestedBy } from 'src/common/types/roles.types.js';
import { OrderStatus } from 'prisma/generated/enums.js';
import {
	ApiGlobalErrors,
	ApiUpdateAndConflict,
} from 'src/common/decorators/swagger.decorators.js';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import {
	ApiCheckoutResource,
	ApiCreateOrderResource,
	ApiFindProtectedManyOrdersResource,
	ApiFindProtectedOneOrderResource,
} from './orders.decorators.js';
import { UpdateOrderStatusDto } from './dto/update-order-status.dto.js';
import { RequireRoles } from 'src/common/decorators/require-roles.decorator.js';
import { AssignRiderDto } from './dto/assign-rider.dto.js';
import { FinishOrderDto } from './dto/finish-order.dto.js';
import { FindProtectedManyOrdersDto } from './dto/find-protected-many-orders.dto.js';
import { PaymentService } from './services/payment.service.js';
import { OrderResponseDto } from './dto/order-response.dto.js';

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
	@ApiOperation({ summary: 'Create a checkout session of an order' })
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

	@ApiOperation({ summary: 'Mark an order as paid with cash' })
	@ApiUpdateAndConflict({ type: OrderResponseDto })
	@Patch(':id/pay-with-cash')
	@RequireRoles(ROLES.ADMIN, ROLES.MANAGER, ROLES.STAFF)
	async payWithCash(
		@Param('id', ParseUUIDPipe) id: string,
	): Promise<OrderResponseDto> {
		return this.paymentService.payWithCash(id);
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
