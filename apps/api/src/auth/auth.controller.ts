import type { CurrentUserContext } from "@app/auth";
import { Controller, Get, UseGuards } from "@nestjs/common";
import { AuthGuard } from "@/auth/auth.guard";
import { CurrentUser } from "@/auth/current-user.decorator";
import { Roles } from "@/auth/roles.decorator";
import { RolesGuard } from "@/auth/roles.guard";

@Controller("auth")
export class AuthController {
  @Get("me")
  @UseGuards(AuthGuard)
  getCurrentUser(@CurrentUser() currentUser: CurrentUserContext) {
    return {
      user: {
        id: currentUser.session.user.id,
        email: currentUser.session.user.email,
        emailVerified: currentUser.session.user.emailVerified,
        name: currentUser.session.user.name,
      },
      profile: {
        displayName: currentUser.profile.displayName,
        username: currentUser.profile.username,
        role: currentUser.profile.role,
        status: currentUser.profile.status,
      },
    };
  }

  @Get("author-only")
  @UseGuards(AuthGuard, RolesGuard)
  @Roles("author")
  getAuthorRoute(@CurrentUser() currentUser: CurrentUserContext) {
    return {
      ok: true,
      role: currentUser.profile.role,
      message: "Author-level route accessible.",
    };
  }

  @Get("admin-only")
  @UseGuards(AuthGuard, RolesGuard)
  @Roles("admin")
  getAdminRoute(@CurrentUser() currentUser: CurrentUserContext) {
    return {
      ok: true,
      role: currentUser.profile.role,
      message: "Admin-only route accessible.",
    };
  }
}
