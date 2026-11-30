import type { AppData, Result, Session, User } from "@/types";
import { fail, ok } from "@/types";

const KEY = "pamoja:session";

export function readSession(data: AppData): Session | null {
  if (typeof window === "undefined") return null;
  let userId: string | null = null;
  try {
    userId = window.localStorage.getItem(KEY);
  } catch {
    return null;
  }
  const user = data.users.find((entry) => entry.id === userId && entry.active);
  return user ? { userId: user.id, role: user.role, orgId: user.orgId } : null;
}

export function signIn(data: AppData, userId: string): Result<Session> {
  const user: User | undefined = data.users.find((entry) => entry.id === userId && entry.active);
  if (!user) return fail("user_not_found");
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(KEY, user.id);
    } catch {
      /* session remains in this view */
    }
  }
  return ok({ userId: user.id, role: user.role, orgId: user.orgId });
}

export function signOut(): void {
  if (typeof window !== "undefined") {
    try {
      window.localStorage.removeItem(KEY);
    } catch {
      /* session is cleared in memory */
    }
  }
}
