import type { Result, Session } from "@/types";
import { fail, ok } from "@/types";
import { auditEntry, type ServiceContext } from "../context";

export function createSessionService(ctx: ServiceContext) {
  return {
    recordAuth(actor: Session, action: "login" | "logout"): Result<void> {
      const user = ctx.store
        .getSnapshot()
        .users.find(
          (entry) => entry.id === actor.userId && entry.active && entry.role === actor.role,
        );
      if (!user) return fail("user_not_found");
      ctx.store.update((data) => ({
        ...data,
        audit: [...data.audit, auditEntry(ctx, actor, `auth.${action}`, "user", actor.userId)],
      }));
      return ok(undefined);
    },
  };
}
