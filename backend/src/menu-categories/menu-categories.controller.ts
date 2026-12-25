import {
	Controller,
	Get,
	Post,
	Body,
	Patch,
	Param,
	Delete,
	ParseUUIDPipe,
} from '@nestjs/common';
import { MenuCategoriesService } from './menu-categories.service.js';
import { MenuCategoryDto } from './dto/menu-category.dto.js';
import { RequireRoles } from 'src/common/decorators/require-roles.decorator.js';
import { ROLES } from 'src/common/types/roles.types.js';
import { MenuCategoryResponseDto } from './dto/menu-category-response.dto.js';
import {
	ApiDeleteAndConflict,
	ApiGlobalErrors,
	ApiUpdateResource,
} from 'src/common/decorators/swagger.decorators.js';
import { ApiCreateMenuCategoryResource } from './menu-categories.decorators.js';
import { ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';

@ApiGlobalErrors()
@ApiTags('Menu Categories')
@Controller('menu/categories')
export class MenuCategoriesController {
	constructor(private readonly menuCategoriesService: MenuCategoriesService) {}

	@ApiCreateMenuCategoryResource()
	@ApiOperation({ summary: 'Create a new menu category' })
	@Post()
	@RequireRoles(ROLES.ADMIN, ROLES.MANAGER)
	async create(
		@Body() body: MenuCategoryDto,
	): Promise<MenuCategoryResponseDto> {
		return this.menuCategoriesService.create(body);
	}

	@ApiOkResponse({ type: [MenuCategoryResponseDto] })
	@ApiOperation({ summary: 'Find many public menu categories' })
	@Get()
	async findPublicMany(): Promise<MenuCategoryResponseDto[]> {
		return this.menuCategoriesService.findPublicMany();
	}

	@ApiOperation({ summary: 'Update a menu category' })
	@ApiUpdateResource({ type: MenuCategoryResponseDto })
	@Patch(':id')
	@RequireRoles(ROLES.ADMIN, ROLES.MANAGER)
	async update(
		@Body() body: MenuCategoryDto,
		@Param('id', ParseUUIDPipe) id: string,
	): Promise<MenuCategoryResponseDto> {
		return this.menuCategoriesService.update(body, id);
	}

	@ApiDeleteAndConflict()
	@ApiOperation({ summary: 'Delete a menu category' })
	@Delete(':id')
	@RequireRoles(ROLES.ADMIN, ROLES.MANAGER)
	async delete(@Param('id', ParseUUIDPipe) id: string): Promise<void> {
		await this.menuCategoriesService.delete(id);
	}
}
