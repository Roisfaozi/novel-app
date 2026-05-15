import { Module } from "@nestjs/common";
import { AuthController } from "@/auth/auth.controller";
import { AuthGuard } from "@/auth/auth.guard";
import { RolesGuard } from "@/auth/roles.guard";
import { HealthController } from "@/health.controller";
import { MediaController } from "@/media/media.controller";
import { MediaService } from "@/media/media.service";

@Module({
  controllers: [HealthController, AuthController, MediaController],
  providers: [AuthGuard, RolesGuard, MediaService],
})
export class AppModule {}
