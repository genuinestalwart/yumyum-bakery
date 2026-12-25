import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from 'prisma/generated/client.js';
import { Injectable, OnModuleInit } from '@nestjs/common';
import { ENV } from 'src/config/env.js';

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit {
	constructor() {
		super({ adapter: new PrismaPg({ connectionString: ENV.DATABASE_URL }) });
	}

	async onModuleInit() {
		await this.$connect();
	}
}
