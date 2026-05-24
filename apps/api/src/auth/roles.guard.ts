import { hasRequiredRole } from "@app/auth";
import type { UserRole } from "@app/contracts";
import {
  type CanActivate,
  type ExecutionContext,
  ForbiddenException,
  Inject,
  Injectable,
} from "@nestjs/common";

import { Reflector } from "@nestjs/core";
import type { AuthenticatedRequest } from "@/auth/request-context";
import { ROLES_KEY } from "@/auth/roles.decorator";

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(@Inject(Reflector) private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredRoles = this.reflector.getAllAndOverride<UserRole[]>(ROLES_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (!requiredRoles?.length) {
      return true;
    }

    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const role = request.currentUser?.profile.role;

    if (!role || !hasRequiredRole(role as UserRole, requiredRoles)) {
      throw new ForbiddenException("You do not have permission to access this resource");
    }

    return true;
  }
}
