import type { CurrentUserContext } from "@app/auth";
import type { Request } from "express";

export interface AuthenticatedRequest extends Request {
  currentUser?: CurrentUserContext;
  requestId?: string;
}
