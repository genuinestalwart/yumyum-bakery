import { Injectable } from '@nestjs/common';
import { ManagementClient } from 'auth0';
import { ENV } from 'src/config/env';

@Injectable()
export class Auth0Service {
	private readonly management: ManagementClient;

	constructor() {
		this.management = new ManagementClient({
			clientId: ENV.AUTH0_CLIENT_ID,
			clientSecret: ENV.AUTH0_CLIENT_SECRET,
			domain: ENV.AUTH0_DOMAIN,
		});
	}

	get roles() {
		return this.management.roles;
	}

	get tickets() {
		return this.management.tickets;
	}

	get users() {
		return this.management.users;
	}
}
