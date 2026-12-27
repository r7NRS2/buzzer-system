import { Module, Controller, Get } from "@nestjs/common";
import { ApiTags } from "@nestjs/swagger";
import { HealthController } from "./health.controller";

@Module({ controllers: [HealthController] })
export class AppModule {}

@ApiTags("root")
@Controller()
export class RootController {
  @Get()
  root() { return { service: "buzzer-api", status: "scaffold" }; }
}
