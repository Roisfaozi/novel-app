import { Module } from "@nestjs/common";
import { AuthController } from "./auth/auth.controller";
import { AuthGuard } from "./auth/auth.guard";
import { RolesGuard } from "./auth/roles.guard";
import { HealthController } from "./health.controller";

@Module({
  controllers: [HealthController, AuthController],
  providers: [AuthGuard, RolesGuard],
})
export class AppModule {}
