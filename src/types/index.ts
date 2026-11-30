import { z } from "zod";

const isoDate = z.string().datetime({ offset: true });
const id = z.string().min(1);

export const userSchema = z.object({
  id,
  name: z.string().min(1),
  role: z.enum(["fan", "org", "admin"]),
  orgId: id.optional(),
  active: z.boolean(),
});
export const organizationSchema = z.object({
  id,
  name: z.string().min(1),
  countryCode: z.string().length(2),
});
export const orgScopeSchema = z.object({ orgId: id, stadiumIds: z.array(id) });
export const stadiumSchema = z.object({
  id,
  name: z.string().min(1),
  city: z.string().min(1),
  countryCode: z.string().length(2),
  isPlaceholder: z.boolean(),
});
export const matchSchema = z.object({
  id,
  stadiumId: id,
  label: z.string().min(1),
  kickoffAt: isoDate,
  status: z.enum(["scheduled", "live", "finished", "changed"]),
});
const registrationSchema = z.object({
  id,
  ticketCode: z.string().min(6).max(24),
  matchId: id.optional(),
  stadiumId: id.optional(),
  otherMatch: z.object({ venue: z.string().min(1), date: z.string().date() }).optional(),
  country: z.string().min(2),
  dialCode: z.string().regex(/^\d{1,4}$/),
  phone: z.string().regex(/^\+[1-9]\d{6,14}$/),
  phoneVerifiedAt: isoDate.optional(),
  consentAt: isoDate,
  consentVersion: z.string().min(1),
  locale: z.enum(["en", "sw"]),
  status: z.enum(["pending_code", "active"]),
  checkIn: z.object({ state: z.enum(["safe", "help"]), at: isoDate }).optional(),
  ownerKey: id,
  createdAt: isoDate,
  updatedAt: isoDate,
});
const broadcastSchema = z.object({
  id,
  orgId: id,
  authorId: id,
  audience: z.object({
    stadiumId: id.optional(),
    matchId: id.optional(),
    countries: z.array(z.string()).optional(),
  }),
  templateId: id.optional(),
  body: z.string().min(1).max(320),
  language: z.enum(["en", "sw"]),
  createdAt: isoDate,
  status: z.enum(["queued", "sent", "delivered", "done_with_failures"]),
  recipientCount: z.number().int().nonnegative(),
});
const deliverySchema = z.object({
  broadcastId: id,
  registrationId: id,
  state: z.enum(["queued", "sent", "delivered", "failed"]),
  at: isoDate,
});
const incidentSchema = z.object({
  id,
  stadiumId: id.optional(),
  matchId: id.optional(),
  registrationId: id.optional(),
  kind: z.enum(["help_request", "lost_child", "medical", "fixture_change", "other"]),
  note: z.string().max(500),
  status: z.enum(["open", "acknowledged", "closed"]),
  createdAt: isoDate,
  createdBy: id,
});
const auditEntrySchema = z.object({
  id,
  at: isoDate,
  actorId: id,
  actorRole: z.enum(["fan", "org", "admin"]),
  action: z.string().min(1),
  targetType: z.string().min(1),
  targetId: id,
  meta: z.record(z.string(), z.union([z.string(), z.number(), z.boolean()])).default({}),
});
export const appDataSchema = z.object({
  users: z.array(userSchema),
  organizations: z.array(organizationSchema),
  orgScopes: z.array(orgScopeSchema),
  stadiums: z.array(stadiumSchema),
  matches: z.array(matchSchema),
  registrations: z.array(registrationSchema),
  broadcasts: z.array(broadcastSchema),
  deliveries: z.array(deliverySchema),
  incidents: z.array(incidentSchema),
  audit: z.array(auditEntrySchema),
  meta: z.object({
    seedVersion: z.number().int().positive(),
    tournamentEndDate: z.string().date(),
    lastResetAt: isoDate,
  }),
});

export type User = z.infer<typeof userSchema>;
export type Organization = z.infer<typeof organizationSchema>;
export type Stadium = z.infer<typeof stadiumSchema>;
export type Match = z.infer<typeof matchSchema>;
export type Registration = z.infer<typeof registrationSchema>;
export type Broadcast = z.infer<typeof broadcastSchema>;
export type Incident = z.infer<typeof incidentSchema>;
export type AuditEntry = z.infer<typeof auditEntrySchema>;
export type AppData = z.infer<typeof appDataSchema>;
type Role = User["role"];
export type Session = { userId: string; role: Role; orgId?: string };
export type Result<T> = { ok: true; value: T } | { ok: false; error: string };
export const ok = <T>(value: T): Result<T> => ({ ok: true, value });
export const fail = <T = never>(error: string): Result<T> => ({ ok: false, error });
