import "reflect-metadata";
import { NestFactory } from "@nestjs/core";
import { FastifyAdapter, NestFastifyApplication } from "@nestjs/platform-fastify";
import { SwaggerModule, DocumentBuilder } from "@nestjs/swagger";
import { AppModule } from "./modules/app.module";

async function bootstrap() {
  const app = await NestFactory.create<NestFastifyApplication>(AppModule, new FastifyAdapter({ logger: true }));
  app.enableShutdownHooks();
  app.setGlobalPrefix("api");
  const document = SwaggerModule.createDocument(app, new DocumentBuilder().setTitle("Buzzer Arena API").setDescription("Public API contract").setVersion("0.1.0").build());
  SwaggerModule.setup("api/docs", app, document);
  await app.listen(Number(process.env.API_PORT ?? 3000), "0.0.0.0");
}
void bootstrap();
