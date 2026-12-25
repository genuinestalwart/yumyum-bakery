import { ApiCreateAndConflict } from 'src/common/decorators/swagger.decorators.js';
import { MenuCategoryResponseDto } from './dto/menu-category-response.dto.js';
import { ROLES } from 'src/common/types/roles.types.js';

export const ApiCreateMenuCategoryResource = () =>
	ApiCreateAndConflict({
		description: `must be a ${ROLES.ADMIN.toUpperCase()} or ${ROLES.MANAGER.toUpperCase()}`,
		type: MenuCategoryResponseDto,
	});
