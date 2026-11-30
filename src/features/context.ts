import type { AppData, AuditEntry, Registration, Session } from "@/types";
import type { DataStore } from "@/lib/store/types";

export type ServiceContext = {
  store: DataStore;
  seed: AppData;
  now: () => Date;
  id: () => string;
};

export type Filters = { stadiumId?: string; matchId?: string; country?: string; query?: string };
export type MaskedRegistration = Omit<Registration, "phone"> & { phone: string };

export function actorIs(data: AppData, actor: Session, role: "org" | "admin"): boolean {
  const user = data.users.find((entry) => entry.id === actor.userId && entry.active);
  return Boolean(user && user.role === role && (role === "admin" || user.orgId === actor.orgId));
}

export function visibleRegistrations(data: AppData, actor: Session): Registration[] {
  if (actorIs(data, actor, "admin"))
    return data.registrations.filter((entry) => entry.status === "active");
  if (!actorIs(data, actor, "org") || !actor.orgId) return [];
  const allowed = new Set(
    data.orgScopes.find((entry) => entry.orgId === actor.orgId)?.stadiumIds ?? [],
  );
  return data.registrations.filter(
    (entry) => entry.status === "active" && (!entry.stadiumId || allowed.has(entry.stadiumId)),
  );
}

export function applyFilters(rows: Registration[], filters: Filters = {}): Registration[] {
  const term = filters.query?.trim() ?? "";
  const digits = term.replace(/\D/g, "");
  const phoneQuery = /^\+?[\d\s()-]+$/.test(term);
  return rows.filter(
    (row) =>
      (!filters.stadiumId ||
        row.stadiumId === filters.stadiumId ||
        (filters.stadiumId === "unassigned" && !row.stadiumId)) &&
      (!filters.matchId || row.matchId === filters.matchId) &&
      (!filters.country || row.country === filters.country) &&
      (!term ||
        (phoneQuery
          ? digits.length >= 3 && row.phone.replace(/\D/g, "").endsWith(digits)
          : row.ticketCode.includes(
              term
                .toUpperCase()
                .replace(/[\s_]+/g, "")
                .replace(/[^A-Z0-9-]/g, ""),
            ))),
  );
}

export function auditEntry(
  ctx: ServiceContext,
  actor: Session,
  action: string,
  ...target: [string, string, AuditEntry["meta"]?]
): AuditEntry {
  const [targetType, targetId, meta = {}] = target;
  return {
    id: ctx.id(),
    at: ctx.now().toISOString(),
    actorId: actor.userId,
    actorRole: actor.role,
    action,
    targetType,
    targetId,
    meta,
  };
}

export function auditReason(reason: string): string {
  return reason
    .trim()
    .slice(0, 120)
    .replace(/\+?\d[\d\s()-]{5,}\d/g, "[redacted]")
    .replace(/\b[A-Z]{2,}-[A-Z0-9-]{4,}\b/gi, "[redacted]");
}
