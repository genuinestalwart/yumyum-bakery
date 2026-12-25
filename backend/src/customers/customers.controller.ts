import {
	Controller,
	Body,
	Patch,
	Param,
	Delete,
	Query,
	Get,
	Post,
} from '@nestjs/common';
import { CustomersService } from './customers.service.js';
import { UpdateCustomerEmailDto } from './dto/update-customer-email.dto.js';
import { RequireRoles } from 'src/common/decorators/require-roles.decorator.js';
import { ROLES, type RequestedBy } from 'src/common/types/roles.types.js';
import { Requester } from 'src/common/decorators/requester.decorator.js';
import { ProtectedUserResponseDto } from 'src/users/dto/protected-user-response.dto.js';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import {
	ApiDeleteAndConflict,
	ApiGlobalErrors,
	ApiPostActionResource,
	ApiProtectedManyResource,
	ApiUpdateResource,
} from 'src/common/decorators/swagger.decorators.js';
import { ReviewsService } from 'src/reviews/reviews.service.js';
import { FindPublicManyReviewsDto } from 'src/reviews/dto/find-public-many-reviews.dto.js';
import { ReviewOfCustomerResponseDto } from 'src/reviews/dto/review-response.dto.js';

@ApiGlobalErrors()
@ApiTags('Customers')
@Controller('customers')
export class CustomersController {
	constructor(
		private readonly customersService: CustomersService,
		private readonly reviewsService: ReviewsService,
	) {}

	@ApiPostActionResource({ description: 'Resent a verification email' })
	@ApiOperation({ summary: 'Resend a verification email to a CUSTOMER' })
	@Post('me/verification-email')
	@RequireRoles(ROLES.CUSTOMER)
	async resendVerificationEmail(
		@Requester() requester: RequestedBy,
	): Promise<void> {
		await this.customersService.resendVerificationEmail(requester.id);
	}

	@ApiProtectedManyResource({ type: [ReviewOfCustomerResponseDto] })
	@ApiOperation({ summary: 'Find many protected reviews of a CUSTOMER' })
	@Get('me/reviews')
	@RequireRoles(ROLES.CUSTOMER)
	async findProtectedManyReviews(
		@Query() query: FindPublicManyReviewsDto,
		@Requester() requester: RequestedBy,
	): Promise<ReviewOfCustomerResponseDto[]> {
		return this.reviewsService.findProtectedMany(query, requester.id);
	}

	@ApiOperation({ summary: "Update a CUSTOMER's email address" })
	@ApiUpdateResource({ type: ProtectedUserResponseDto })
	@Patch('me/email')
	@RequireRoles(ROLES.CUSTOMER)
	async updateEmail(
		@Body() body: UpdateCustomerEmailDto,
		@Requester() requester: RequestedBy,
	): Promise<ProtectedUserResponseDto> {
		return this.customersService.updateEmail(body, requester.id);
	}

	@ApiOperation({ summary: 'Ban a CUSTOMER' })
	@ApiUpdateResource({ type: ProtectedUserResponseDto })
	@Patch(':id/ban')
	@RequireRoles(ROLES.ADMIN, ROLES.MANAGER)
	async ban(@Param('id') id: string): Promise<ProtectedUserResponseDto> {
		return this.customersService.ban(id);
	}

	@ApiOperation({ summary: 'Unban a CUSTOMER' })
	@ApiUpdateResource({ type: ProtectedUserResponseDto })
	@Patch(':id/unban')
	@RequireRoles(ROLES.ADMIN, ROLES.MANAGER)
	async unban(@Param('id') id: string): Promise<ProtectedUserResponseDto> {
		return this.customersService.unban(id);
	}

	@ApiDeleteAndConflict()
	@ApiOperation({ summary: 'Delete a CUSTOMER' })
	@Delete('me')
	@RequireRoles(ROLES.CUSTOMER)
	async delete(@Requester() requester: RequestedBy): Promise<void> {
		await this.customersService.delete(requester.id);
	}
}
