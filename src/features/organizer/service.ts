import { z } from "zod";
import type { AppData, Broadcast, Incident, Result, Session } from "@/types";
import { fail, ok } from "@/types";
import { makeCsv, maskPhone, normalizeTicket } from "@/lib/privacy";
import {
  actorIs,
  applyFilters,
  auditEntry,
  auditReason,
  visibleRegistrations,
  type Filters,
  type MaskedRegistration,
  type ServiceContext,
} from "../context";

type BroadcastInput = {
  audience: { stadiumId?: string; matchId?: string; countries?: string[] };
  body: string;
  language: "en" | "sw";
  templateId?: string;
};
type ExportOptions = { includeFullPhone?: boolean; reason?: string };

const broadcastInputSchema = z.object({
  audience: z.object({
    stadiumId: z.string().min(1).optional(),
    matchId: z.string().min(1).optional(),
    countries: z.array(z.string().min(2)).optional(),
  }),
  body: z.string().trim().min(1).max(320),
  language: z.enum(["en", "sw"]),
  templateId: z.string().optional(),
});
const incidentInputSchema = z.object({
  stadiumId: z.string().min(1),
  matchId: z.string().min(1).optional(),
  kind: z.enum(["help_request", "lost_child", "medical", "fixture_change", "other"]),
  note: z.string().trim().min(1).max(500),
});

function masked(row: AppData["registrations"][number]): MaskedRegistration {
  return { ...row, phone: maskPhone(row.phone, row.dialCode) };
}
function canUseStadium(data: AppData, actor: Session, stadiumId: string): boolean {
  return (
    actorIs(data, actor, "org") &&
    Boolean(
      data.orgScopes.find((scope) => scope.orgId === actor.orgId)?.stadiumIds.includes(stadiumId),
    )
  );
}

function createReadService(ctx: ServiceContext) {
  return {
    listVisible(actor: Session, filters: Filters = {}): MaskedRegistration[] {
      return applyFilters(visibleRegistrations(ctx.store.getSnapshot(), actor), filters).map(
        masked,
      );
    },

    search(actor: Session, query: string, filters: Filters = {}): Result<MaskedRegistration[]> {
      const data = ctx.store.getSnapshot();
      if (!actorIs(data, actor, "org") && !actorIs(data, actor, "admin")) return fail("forbidden");
      const term = query.trim();
      if (!term) return ok(applyFilters(visibleRegistrations(data, actor), filters).map(masked));
      const digits = term.replace(/\D/g, "");
      const ticketTerm = normalizeTicket(term);
      if (term.length < 3) return fail("invalid_query");
      const phoneQuery = /^\+?[\d\s()-]+$/.test(term);
      if (phoneQuery && digits.length < 3) return fail("invalid_query");
      const results = applyFilters(visibleRegistrations(data, actor), filters).filter((row) =>
        phoneQuery
          ? row.phone.replace(/\D/g, "").endsWith(digits)
          : row.ticketCode.includes(ticketTerm),
      );
      const kind = phoneQuery ? "phone" : "ticket";
      ctx.store.update((state) => ({
        ...state,
        audit: [
          ...state.audit,
          auditEntry(ctx, actor, "search.run", "registration", "search", { kind }),
        ],
      }));
      return ok(results.map(masked));
    },

    revealPhone(actor: Session, id: string, reason = ""): Result<string> {
      const data = ctx.store.getSnapshot();
      const row = visibleRegistrations(data, actor).find((entry) => entry.id === id);
      if (!row) return fail("forbidden");
      ctx.store.update((state) => ({
        ...state,
        audit: [
          ...state.audit,
          auditEntry(
            ctx,
            actor,
            "phone.reveal",
            "registration",
            id,
            reason.trim() ? { reason: auditReason(reason) } : {},
          ),
        ],
      }));
      return ok(row.phone);
    },
  };
}

function createExportService(ctx: ServiceContext) {
  return {
    exportCsv(actor: Session, filters: Filters = {}, options: ExportOptions = {}): Result<string> {
      const data = ctx.store.getSnapshot();
      if (!actorIs(data, actor, "org") && !actorIs(data, actor, "admin")) return fail("forbidden");
      if (options.includeFullPhone && !options.reason?.trim()) return fail("reason_required");
      const rows = applyFilters(visibleRegistrations(data, actor), filters);
      const csv = makeCsv([
        [
          "ticket_code",
          "stadium",
          "host_country",
          "match_date",
          "fan_country",
          "phone",
          "consent",
          "registered_at_utc",
        ],
        ...rows.map((row) => {
          const stadium = data.stadiums.find((entry) => entry.id === row.stadiumId);
          const match = data.matches.find((entry) => entry.id === row.matchId);
          return [
            row.ticketCode,
            stadium?.name ?? row.otherMatch?.venue ?? "Other match",
            stadium?.countryCode ?? "",
            match?.kickoffAt.slice(0, 10) ?? row.otherMatch?.date ?? "",
            row.country,
            options.includeFullPhone ? row.phone : maskPhone(row.phone, row.dialCode),
            "yes",
            row.createdAt,
          ];
        }),
      ]);
      ctx.store.update((state) => ({
        ...state,
        audit: [
          ...state.audit,
          auditEntry(ctx, actor, "export.create", "registration", "filtered", {
            count: rows.length,
            fullPhone: Boolean(options.includeFullPhone),
            ...(options.includeFullPhone ? { reason: auditReason(options.reason!) } : {}),
          }),
        ],
      }));
      return ok(csv);
    },
  };
}

function createBroadcastService(ctx: ServiceContext) {
  return {
    sendBroadcast(actor: Session, input: BroadcastInput): Result<Broadcast> {
      const parsed = broadcastInputSchema.safeParse(input);
      if (!parsed.success) return fail("invalid_input");
      const data = ctx.store.getSnapshot();
      if (!actorIs(data, actor, "org") || !actor.orgId) return fail("forbidden");
      const audience = parsed.data.audience;
      const match = audience.matchId
        ? data.matches.find((entry) => entry.id === audience.matchId)
        : undefined;
      const stadiumId = audience.stadiumId ?? match?.stadiumId;
      if (audience.matchId && !match) return fail("match_not_found");
      if (
        !stadiumId ||
        !canUseStadium(data, actor, stadiumId) ||
        (match && audience.stadiumId && audience.stadiumId !== match.stadiumId)
      )
        return fail("forbidden");
      const recipients = visibleRegistrations(data, actor).filter(
        (row) =>
          row.stadiumId === stadiumId &&
          (!audience.matchId || row.matchId === audience.matchId) &&
          (!audience.countries?.length || audience.countries.includes(row.country)),
      );
      const now = ctx.now().toISOString();
      const broadcast: Broadcast = {
        id: ctx.id(),
        orgId: actor.orgId,
        authorId: actor.userId,
        audience: { ...audience, stadiumId },
        body: parsed.data.body,
        language: parsed.data.language,
        templateId: parsed.data.templateId,
        createdAt: now,
        status: "queued",
        recipientCount: recipients.length,
      };
      ctx.store.update((state) => ({
        ...state,
        broadcasts: [...state.broadcasts, broadcast],
        deliveries: [
          ...state.deliveries,
          ...recipients.map((row) => ({
            broadcastId: broadcast.id,
            registrationId: row.id,
            state: "queued" as const,
            at: now,
          })),
        ],
        audit: [
          ...state.audit,
          auditEntry(ctx, actor, "broadcast.send", "broadcast", broadcast.id, {
            count: recipients.length,
          }),
        ],
      }));
      return ok(broadcast);
    },

    advanceBroadcast(actor: Session, id: string): Result<Broadcast> {
      const data = ctx.store.getSnapshot();
      const current = data.broadcasts.find((entry) => entry.id === id);
      if (!current) return fail("broadcast_not_found");
      if (!actorIs(data, actor, "org") || current.orgId !== actor.orgId) return fail("forbidden");
      if (current.status === "delivered" || current.status === "done_with_failures")
        return ok(current);
      const deliveries = data.deliveries.filter((entry) => entry.broadcastId === id);
      const nextState =
        current.status === "queued"
          ? "sent"
          : deliveries.some((_, index) => index % 11 === 10)
            ? "done_with_failures"
            : "delivered";
      const broadcast: Broadcast = { ...current, status: nextState };
      ctx.store.update((state) => ({
        ...state,
        broadcasts: state.broadcasts.map((entry) => (entry.id === id ? broadcast : entry)),
        deliveries: state.deliveries.map((entry) =>
          entry.broadcastId !== id
            ? entry
            : {
                ...entry,
                state:
                  current.status === "queued"
                    ? "sent"
                    : deliveries.findIndex((item) => item.registrationId === entry.registrationId) %
                          11 ===
                        10
                      ? "failed"
                      : "delivered",
                at: ctx.now().toISOString(),
              },
        ),
        audit: [
          ...state.audit,
          auditEntry(ctx, actor, "broadcast.advance", "broadcast", id, { status: nextState }),
        ],
      }));
      return ok(broadcast);
    },

    listBroadcasts(actor: Session): Broadcast[] {
      const data = ctx.store.getSnapshot();
      return actorIs(data, actor, "org")
        ? data.broadcasts
            .filter((entry) => entry.orgId === actor.orgId)
            .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
        : [];
    },

    listMessages(ownerKey: string) {
      const data = ctx.store.getSnapshot();
      const mine = new Set(
        data.registrations.filter((entry) => entry.ownerKey === ownerKey).map((entry) => entry.id),
      );
      return data.deliveries
        .filter((entry) => mine.has(entry.registrationId))
        .map((delivery) => ({
          ...delivery,
          broadcast: data.broadcasts.find((entry) => entry.id === delivery.broadcastId)!,
        }))
        .filter((entry) => entry.broadcast)
        .sort((a, b) => b.broadcast.createdAt.localeCompare(a.broadcast.createdAt));
    },
  };
}

function createIncidentService(ctx: ServiceContext) {
  function listIncidents(actor: Session): Incident[] {
    const data = ctx.store.getSnapshot();
    if (actorIs(data, actor, "admin")) return data.incidents;
    if (!actorIs(data, actor, "org")) return [];
    const allowed = new Set(
      data.orgScopes.find((scope) => scope.orgId === actor.orgId)?.stadiumIds ?? [],
    );
    return data.incidents.filter((entry) => !entry.stadiumId || allowed.has(entry.stadiumId));
  }
  return {
    createIncident(
      actor: Session,
      input: { stadiumId: string; matchId?: string; kind: Incident["kind"]; note: string },
    ): Result<Incident> {
      const parsed = incidentInputSchema.safeParse(input);
      if (!parsed.success) return fail("invalid_input");
      const data = ctx.store.getSnapshot();
      if (!canUseStadium(data, actor, parsed.data.stadiumId)) return fail("forbidden");
      if (
        parsed.data.matchId &&
        !data.matches.some(
          (match) => match.id === parsed.data.matchId && match.stadiumId === parsed.data.stadiumId,
        )
      )
        return fail("match_not_found");
      const incident: Incident = {
        id: ctx.id(),
        ...parsed.data,
        status: "open",
        createdAt: ctx.now().toISOString(),
        createdBy: actor.userId,
      };
      ctx.store.update((state) => ({
        ...state,
        incidents: [...state.incidents, incident],
        audit: [...state.audit, auditEntry(ctx, actor, "incident.create", "incident", incident.id)],
      }));
      return ok(incident);
    },

    listIncidents,

    updateIncident(
      actor: Session,
      id: string,
      status: Incident["status"],
      note?: string,
    ): Result<Incident> {
      const incident = listIncidents(actor).find((entry) => entry.id === id);
      if (!incident || !actorIs(ctx.store.getSnapshot(), actor, "org")) return fail("forbidden");
      if (note && note.length > 500) return fail("invalid_note");
      const updated = { ...incident, status, note: note?.trim() ?? incident.note };
      ctx.store.update((state) => ({
        ...state,
        incidents: state.incidents.map((entry) => (entry.id === id ? updated : entry)),
        audit: [
          ...state.audit,
          auditEntry(ctx, actor, "incident.update", "incident", id, { status }),
        ],
      }));
      return ok(updated);
    },
  };
}

export function createOrganizerService(ctx: ServiceContext) {
  return {
    ...createReadService(ctx),
    ...createExportService(ctx),
    ...createBroadcastService(ctx),
    ...createIncidentService(ctx),
  };
}
