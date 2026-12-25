import { Injectable } from '@nestjs/common';
import { Resend } from 'resend';
import { ENV } from 'src/config/env.js';

@Injectable()
export class ResendService {
	private readonly resend: Resend;

	constructor() {
		this.resend = new Resend(ENV.RESEND_API_KEY);
	}

	get emails() {
		return this.resend.emails;
	}
}
