import { Module } from "@nestjs/common";
import { AuthController } from "@/auth/auth.controller";
import { AuthGuard } from "@/auth/auth.guard";
import { RolesGuard } from "@/auth/roles.guard";
import { HealthController } from "@/health.controller";
import { MediaController } from "@/media/media.controller";
import { MediaService } from "@/media/media.service";
import { StoryController } from "@/story/story.controller";
import { StoryService } from "@/story/story.service";

@Module({
  controllers: [HealthController, AuthController, MediaController, StoryController],
  providers: [AuthGuard, RolesGuard, MediaService, StoryService],
})
export class AppModule {}
