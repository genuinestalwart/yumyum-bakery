import { Test, TestingModule } from '@nestjs/testing';
import { SubscriptionsController } from './subscriptions.controller.js';
import { SubscriptionsService } from './services/subscriptions.service.js';

describe('SubscriptionsController', () => {
	let controller: SubscriptionsController;

	beforeEach(async () => {
		const module: TestingModule = await Test.createTestingModule({
			controllers: [SubscriptionsController],
			providers: [SubscriptionsService],
		}).compile();

		controller = module.get<SubscriptionsController>(SubscriptionsController);
	});

	it('should be defined', () => {
		expect(controller).toBeDefined();
	});
});
