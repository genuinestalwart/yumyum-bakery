import { ApiCreateAndConflict } from 'src/common/decorators/swagger.decorators.js';
import { ROLES } from 'src/common/types/roles.types.js';
import { ProtectedUserResponseDto } from 'src/users/dto/protected-user-response.dto.js';

export const ApiCreateEmployeeResource = () =>
	ApiCreateAndConflict({
		description: `must be a ${ROLES.ADMIN.toUpperCase()} or ${ROLES.MANAGER.toUpperCase()}`,
		type: ProtectedUserResponseDto,
	});
