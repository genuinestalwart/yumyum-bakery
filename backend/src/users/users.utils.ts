import { Management as Auth0 } from 'auth0';
import { ROLE_PREFIX, type Role } from 'src/common/types/roles.types.js';
import {
	ProtectedUserIdentityDto,
	ProtectedUserResponseDto,
} from './dto/protected-user-response.dto.js';
import { PublicUserResponseDto } from './dto/public-user-response.dto.js';

const extractRoleFromAppMetadata = (user: Auth0.UserResponseSchema): Role => {
	const roleInAppMetadata = (user.app_metadata?.role || '') as string;
	return roleInAppMetadata.slice(ROLE_PREFIX.length) as Role;
};

const serializeIdentities = (
	identities: Auth0.UserIdentity[],
): ProtectedUserIdentityDto[] => {
	return identities.map((identity) => ({
		id: identity.user_id as string,
		isSocial: identity.isSocial!,
		provider: identity.provider,
	}));
};

export const serializeProtectedUser = (
	user: Auth0.UserResponseSchema,
): ProtectedUserResponseDto => {
	return {
		blocked: user.blocked!,
		createdAt: user.created_at!,
		email: user.email!,
		emailVerified: user.email_verified!,
		id: user.user_id!,
		identities: serializeIdentities(user.identities as Auth0.UserIdentity[]),
		name: user.name!,
		picture: user.picture!,
		role: extractRoleFromAppMetadata(user),
		updatedAt: user.updated_at!,
	};
};

export const serializePublicUser = (
	user: Auth0.UserResponseSchema,
): PublicUserResponseDto => {
	const { user_id, name, picture } = user;
	const role = extractRoleFromAppMetadata(user);
	return { id: user_id!, name: name!, picture: picture!, role };
};
