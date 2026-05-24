import { getCurrentUserFromHeaders } from "@app/auth";
import {
  type CanActivate,
  type ExecutionContext,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from "@nestjs/common";
import type { AuthenticatedRequest } from "@/auth/request-context";

@Injectable()
export class AuthGuard implements CanActivate {
  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();

    const currentUser = await getCurrentUserFromHeaders(request.headers);

    if (!currentUser) {
      throw new UnauthorizedException("Authentication required");
    }

    if (currentUser.profile.status !== "active") {
      throw new ForbiddenException("This account is disabled");
    }

    request.currentUser = currentUser;
    return true;
  }
}
