import { Module } from "@nestjs/common";
import { AdminController } from "@/admin/admin.controller";
import { AdminService } from "@/admin/admin.service";
import { AuthController } from "@/auth/auth.controller";
import { AuthGuard } from "@/auth/auth.guard";
import { RolesGuard } from "@/auth/roles.guard";
import { HealthController } from "@/health.controller";
import { MediaController } from "@/media/media.controller";
import { MediaService } from "@/media/media.service";
import { MonetizationController } from "@/monetization/monetization.controller";
import { MonetizationService } from "@/monetization/monetization.service";
import { StoryController } from "@/story/story.controller";
import { StoryService } from "@/story/story.service";

@Module({
  controllers: [
    AdminController,
    HealthController,
    AuthController,
    MediaController,
    MonetizationController,
    StoryController,
  ],
  providers: [AdminService, AuthGuard, RolesGuard, MediaService, MonetizationService, StoryService],
})
export class AppModule {}
