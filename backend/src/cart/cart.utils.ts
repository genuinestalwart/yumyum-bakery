import { Prisma } from 'prisma/generated/client.js';
import { CartResponseDto } from './dto/cart-response.dto.js';

const select = {
	archivedAt: true,
	image: true,
	inStock: true,
	isVisible: true,
	menuCategories: true,
	name: true,
	price: true,
} satisfies Prisma.MenuItemSelect;

export const include = {
	menuItem: { select },
} satisfies Prisma.CartItemInclude;

export const serializeProtectedCart = (
	cartItems: Prisma.CartItemGetPayload<{ include: typeof include }>[],
): CartResponseDto => {
	const serializedItems = cartItems
		.map(({ menuItem, ...rest }) => ({ ...rest, ...menuItem }))
		.filter(({ archivedAt, isVisible }) => archivedAt === null && isVisible)
		.map(({ archivedAt, customerId, isVisible, ...rest }) => rest);

	return {
		cartItems: serializedItems.map(({ menuCategories, price, ...rest }) => {
			return { ...rest, categories: menuCategories, price: price.toFixed(2) };
		}),
		hiddenItemsCount: cartItems.filter(
			({ menuItem }) => menuItem.archivedAt !== null || !menuItem.isVisible,
		).length,
	};
};
