import { ApiCreateResource } from 'src/common/decorators/swagger.decorators.js';
import { ROLES } from 'src/common/types/roles.types.js';
import { ProtectedMenuItemResponseDto } from './dto/protected-menu-item-response.dto.js';

export const ApiCreateMenuItemResource = () =>
	ApiCreateResource({
		description: `must be a ${ROLES.ADMIN.toUpperCase()} or ${ROLES.MANAGER.toUpperCase()}`,
		type: ProtectedMenuItemResponseDto,
	});
