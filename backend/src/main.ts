import 'dotenv/config';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';
import { ValidationPipe } from '@nestjs/common';
import {
	DocumentBuilder,
	type SwaggerDocumentOptions,
	SwaggerModule,
} from '@nestjs/swagger';
import { PrismaExceptionFilter } from './common/filters/prisma-exception.filter.js';
import { Auth0ExceptionFilter } from './common/filters/auth0-exception.filter.js';
import { ENV } from './config/env.js';

const bootstrap = async () => {
	const app = await NestFactory.create(AppModule, { rawBody: true });
	app.enableCors();
	app.useGlobalFilters(new Auth0ExceptionFilter(), new PrismaExceptionFilter());
	app.useGlobalPipes(new ValidationPipe({ transform: true, whitelist: true }));

	const config = new DocumentBuilder()
		.addBearerAuth()
		.setTitle('YumYum Bakery APIs')
		.setVersion('v0.10.0')
		.build();

	// .../ControllerName/MethodName
	const options: SwaggerDocumentOptions = {
		operationIdFactory: (controller: string, method: string) => method,
	};

	const document = () => SwaggerModule.createDocument(app, config, options);
	const isDev = ENV.NODE_ENV === 'development';

	SwaggerModule.setup('api', app, document, {
		raw: isDev,
		swaggerOptions: { tagsSorter: 'alpha' },
		ui: isDev,
	});

	await app.listen(ENV.PORT);
};

bootstrap();
