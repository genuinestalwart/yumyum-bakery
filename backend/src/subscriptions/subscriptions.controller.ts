import {
	Controller,
	Get,
	Post,
	Body,
	Patch,
	Param,
	Delete,
	ParseUUIDPipe,
	Query,
} from '@nestjs/common';
import { SubscriptionsService } from './services/subscriptions.service.js';
import { CreateSubscriptionDto } from './dto/create-subscription.dto.js';
import { Requester } from 'src/common/decorators/requester.decorator.js';
import { type RequestedBy, ROLES } from 'src/common/types/roles.types.js';
import { RequireRoles } from 'src/common/decorators/require-roles.decorator.js';
import { SubscriptionResponseDto } from './dto/subscription-response.dto.js';
import { FindProtectedManySubscriptionsDto } from './dto/find-protected-many-subscriptions.dto.js';
import {
	ApiPurgeResource,
	ApiDeleteResource,
	ApiGlobalErrors,
	ApiUpdateResource,
} from 'src/common/decorators/swagger.decorators.js';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import {
	ApiCreateSubscriptionResource,
	ApiFindProtectedManySubscriptionsResource,
	ApiFindProtectedOneSubscriptionResource,
} from './subscriptions.decorators.js';
import { UpdateSubscriptionDto } from './dto/update-subscription.dto.js';

@ApiGlobalErrors()
@ApiTags('Subscriptions')
@Controller('subscriptions')
export class SubscriptionsController {
	constructor(private readonly subscriptionsService: SubscriptionsService) {}

	@ApiCreateSubscriptionResource()
	@ApiOperation({ summary: 'Create a new subscription' })
	@Post()
	@RequireRoles(ROLES.CUSTOMER)
	async create(
		@Body() body: CreateSubscriptionDto,
		@Requester() requester: RequestedBy,
	): Promise<SubscriptionResponseDto> {
		return this.subscriptionsService.create(requester.id, body);
	}

	@ApiFindProtectedManySubscriptionsResource()
	@ApiOperation({ summary: 'Find many protected subscriptions' })
	@Get()
	@RequireRoles(ROLES.ADMIN, ROLES.CUSTOMER, ROLES.MANAGER, ROLES.STAFF)
	async findProtectedMany(
		@Query() query: FindProtectedManySubscriptionsDto,
		@Requester() requester: RequestedBy,
	): Promise<SubscriptionResponseDto[]> {
		const customerId =
			requester.role === ROLES.CUSTOMER ? requester.id : undefined;
		return this.subscriptionsService.findProtectedMany(customerId, query);
	}

	@ApiFindProtectedOneSubscriptionResource()
	@ApiOperation({ summary: 'Find a protected subscription' })
	@Get(':id')
	@RequireRoles(ROLES.ADMIN, ROLES.CUSTOMER, ROLES.MANAGER, ROLES.STAFF)
	async findProtectedOne(
		@Param('id', ParseUUIDPipe) id: string,
		@Requester() requester: RequestedBy,
	): Promise<SubscriptionResponseDto> {
		const customerId =
			requester.role === ROLES.CUSTOMER ? requester.id : undefined;
		return this.subscriptionsService.findProtectedOne(id, customerId);
	}

	@ApiOperation({ summary: 'Update a subscription' })
	@ApiUpdateResource({ type: SubscriptionResponseDto })
	@Patch(':id')
	@RequireRoles(ROLES.CUSTOMER)
	async update(
		@Body() body: UpdateSubscriptionDto,
		@Param('id', ParseUUIDPipe) id: string,
		@Requester() requester: RequestedBy,
	): Promise<SubscriptionResponseDto> {
		return this.subscriptionsService.update(requester.id, body, id);
	}

	@ApiOperation({ summary: 'Toggle approval of a subscription' })
	@ApiUpdateResource({ type: SubscriptionResponseDto })
	@Patch(':id/approval')
	@RequireRoles(ROLES.ADMIN, ROLES.MANAGER, ROLES.STAFF)
	async toggleApproval(
		@Param('id', ParseUUIDPipe) id: string,
	): Promise<SubscriptionResponseDto> {
		return this.subscriptionsService.toggleApproval(id);
	}

	@ApiOperation({ summary: 'Toggle status of a subscription' })
	@ApiUpdateResource({ type: SubscriptionResponseDto })
	@Patch(':id/status')
	@RequireRoles(ROLES.CUSTOMER)
	async toggleStatus(
		@Param('id', ParseUUIDPipe) id: string,
		@Requester() requester: RequestedBy,
	): Promise<SubscriptionResponseDto> {
		return this.subscriptionsService.toggleStatus(requester.id, id);
	}

	@ApiPurgeResource()
	@ApiOperation({ summary: 'Purge all subscriptions' })
	@Delete()
	@RequireRoles(ROLES.CUSTOMER)
	async purge(@Requester() requester: RequestedBy): Promise<void> {
		await this.subscriptionsService.purge(requester.id);
	}

	@ApiDeleteResource()
	@ApiOperation({ summary: 'Delete a subscription' })
	@Delete(':id')
	@RequireRoles(ROLES.CUSTOMER)
	async delete(
		@Param('id', ParseUUIDPipe) id: string,
		@Requester() requester: RequestedBy,
	): Promise<void> {
		await this.subscriptionsService.delete(requester.id, id);
	}

	@ApiPurgeResource()
	@ApiOperation({ summary: 'Prune hidden items of a subscription' })
	@Delete(':id/prune')
	@RequireRoles(ROLES.CUSTOMER)
	async prune(
		@Param('id', ParseUUIDPipe) id: string,
		@Requester() requester: RequestedBy,
	): Promise<void> {
		await this.subscriptionsService.prune(requester.id, id);
	}
}
