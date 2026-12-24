const REQUIRED_KEYS = [
	'AUTH0_CLIENT_ID',
	'AUTH0_CLIENT_SECRET',
	'AUTH0_CONNECTION',
	'AUTH0_DOMAIN',
	'AUTH0_IDENTIFIER',
	'AUTH0_ROLE_ADMIN',
	'AUTH0_ROLE_CUSTOMER',
	'AUTH0_ROLE_MANAGER',
	'AUTH0_ROLE_STAFF',
	'DATABASE_URL',
	'RESEND_API_KEY',
	'STRIPE_REDIRECT_URL',
	'STRIPE_SECRET_KEY',
	'STRIPE_WEBHOOK_SECRET',
] as const;

const loadEnv = () => {
	const missingKeys = REQUIRED_KEYS.filter((key) => !process.env[key]);
	const values = {} as Record<(typeof REQUIRED_KEYS)[number], string>;
	const port = Number(process.env.PORT ?? 5000);

	if (missingKeys.length > 0) {
		throw new Error(`Missing environment variables: ${missingKeys.join(', ')}`);
	}

	for (const key of REQUIRED_KEYS) {
		values[key] = process.env[key]!;
	}

	if (!Number.isInteger(port) || port <= 0) {
		throw new Error('Invalid [PORT] environment variable provided');
	}

	return {
		...values,
		NODE_ENV: process.env.NODE_ENV ?? 'development',
		PORT: port,
		SCHEDULE_ORDERS: process.env.SCHEDULE_ORDERS === 'true' ? true : false,
		TIMEZONE: process.env.TIMEZONE ?? 'Asia/Dhaka',
	};
};

export const ENV = loadEnv();
