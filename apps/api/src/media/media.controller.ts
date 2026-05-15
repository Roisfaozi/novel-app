import type { CurrentUserContext } from "@app/auth";
import {
  Controller,
  Param,
  ParseUUIDPipe,
  Post,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from "@nestjs/common";
import { FileInterceptor } from "@nestjs/platform-express";
import { AuthGuard } from "@/auth/auth.guard";
import { CurrentUser } from "@/auth/current-user.decorator";
import { Roles } from "@/auth/roles.decorator";
import { RolesGuard } from "@/auth/roles.guard";
// biome-ignore lint/style/useImportType: NestJS DI needs a runtime value for constructor metadata.
import { MediaService } from "@/media/media.service";

interface UploadedImageFile {
  buffer: Buffer;
  mimetype: string;
  originalname: string;
  size: number;
}

const MAX_TRANSPORT_FILE_BYTES = 10 * 1024 * 1024;

@Controller("author")
@UseGuards(AuthGuard, RolesGuard)
@Roles("author")
export class MediaController {
  constructor(private readonly mediaService: MediaService) {}

  @Post("profile/avatar")
  @UseInterceptors(
    FileInterceptor("file", {
      limits: {
        fileSize: MAX_TRANSPORT_FILE_BYTES,
      },
    }),
  )
  uploadAuthorAvatar(
    @CurrentUser() currentUser: CurrentUserContext,
    @UploadedFile() file?: UploadedImageFile,
  ) {
    return this.mediaService.uploadAuthorAvatar(currentUser, file);
  }

  @Post("stories/:storyId/cover")
  @UseInterceptors(
    FileInterceptor("file", {
      limits: {
        fileSize: MAX_TRANSPORT_FILE_BYTES,
      },
    }),
  )
  uploadStoryCover(
    @CurrentUser() currentUser: CurrentUserContext,
    @Param("storyId", new ParseUUIDPipe()) storyId: string,
    @UploadedFile() file?: UploadedImageFile,
  ) {
    return this.mediaService.uploadStoryCover(currentUser, storyId, file);
  }
}
