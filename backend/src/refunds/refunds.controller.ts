import {
	Controller,
	Get,
	Post,
	Body,
	Param,
	Query,
	ParseUUIDPipe,
	Patch,
} from '@nestjs/common';
import { RefundsService } from './refunds.service';
import { CreateRefundDto } from './dto/create-refund.dto';
import { RefundResponseDto } from './dto/refund-response.dto';
import { FindProtectedManyRefundsDto } from './dto/find-protected-many-refunds.dto';
import { RequireRoles } from 'src/common/decorators/require-roles.decorator';
import { ROLES } from 'src/common/types/roles.types';
import {
	ApiGlobalErrors,
	ApiProtectedManyResource,
	ApiProtectedOneResource,
	ApiUpdateResource,
} from 'src/common/decorators/swagger.decorators';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { ApiCreateRefundResource } from './refunds.decorators';
import { UpdateRefundStatusDto } from './dto/update-refund-status.dto';

@ApiGlobalErrors()
@ApiTags('Refunds')
@Controller('refunds')
@RequireRoles(ROLES.ADMIN, ROLES.MANAGER, ROLES.STAFF)
export class RefundsController {
	constructor(private readonly refundsService: RefundsService) {}

	@ApiCreateRefundResource()
	@ApiOperation({ summary: 'Create a new refund' })
	@Post()
	async create(@Body() body: CreateRefundDto): Promise<RefundResponseDto> {
		return this.refundsService.create(body);
	}

	@ApiProtectedManyResource({ type: [RefundResponseDto] })
	@ApiOperation({ summary: 'Find many protected refunds' })
	@Get()
	async findProtectedMany(
		@Query() query: FindProtectedManyRefundsDto,
	): Promise<RefundResponseDto[]> {
		return this.refundsService.findProtectedMany(query);
	}

	@ApiProtectedOneResource({ type: RefundResponseDto })
	@ApiOperation({ summary: 'Find a protected refund' })
	@Get(':id')
	async findProtectedOne(
		@Param('id', ParseUUIDPipe) id: string,
	): Promise<RefundResponseDto> {
		return this.refundsService.findProtectedOne(id);
	}

	@ApiUpdateResource({ type: RefundResponseDto })
	@ApiOperation({ summary: 'Update the status of a refund' })
	@Patch(':id/status')
	async updateStatus(
		@Body() body: UpdateRefundStatusDto,
		@Param('id', ParseUUIDPipe) id: string,
	): Promise<RefundResponseDto> {
		return this.refundsService.updateStatus(body, id);
	}
}
