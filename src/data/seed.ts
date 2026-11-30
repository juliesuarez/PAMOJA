import type { AppData, Registration } from "@/types";

const countries = ["UG", "KE", "TZ", "NG", "RW", "GH", "SN", "ZA"];
const dialCodes: Record<string, string> = {
  UG: "256",
  KE: "254",
  TZ: "255",
  NG: "234",
  RW: "250",
  GH: "233",
  SN: "221",
  ZA: "27",
};
const stadiums: AppData["stadiums"] = [
  {
    id: "kasarani",
    name: "Moi International Sports Centre, Kasarani",
    city: "Nairobi",
    countryCode: "KE",
    isPlaceholder: true,
  },
  {
    id: "nyayo",
    name: "Nyayo National Stadium",
    city: "Nairobi",
    countryCode: "KE",
    isPlaceholder: true,
  },
  {
    id: "mkapa",
    name: "Benjamin Mkapa Stadium",
    city: "Dar es Salaam",
    countryCode: "TZ",
    isPlaceholder: true,
  },
  { id: "amaan", name: "Amaan Stadium", city: "Zanzibar", countryCode: "TZ", isPlaceholder: true },
  {
    id: "nambole",
    name: "Mandela National Stadium, Namboole",
    city: "Kampala",
    countryCode: "UG",
    isPlaceholder: true,
  },
  {
    id: "hoima",
    name: "Hoima City Stadium",
    city: "Hoima",
    countryCode: "UG",
    isPlaceholder: true,
  },
];
const matches: AppData["matches"] = [
  ["m01", "kasarani", "Opening match", "2027-06-19T16:00:00.000Z"],
  ["m02", "nambole", "Group match A", "2027-06-20T16:00:00.000Z"],
  ["m03", "mkapa", "Group match B", "2027-06-21T16:00:00.000Z"],
  ["m04", "nyayo", "Group match C", "2027-06-23T16:00:00.000Z"],
  ["m05", "amaan", "Group match D", "2027-06-25T16:00:00.000Z"],
  ["m06", "hoima", "Group match E", "2027-06-27T16:00:00.000Z"],
  ["m07", "kasarani", "Quarter-final A", "2027-07-10T16:00:00.000Z"],
  ["m08", "nambole", "Quarter-final B", "2027-07-11T16:00:00.000Z"],
].map(([id, stadiumId, label, kickoffAt]) => ({
  id,
  stadiumId,
  label,
  kickoffAt,
  status: "scheduled" as const,
}));

function seedRegistrations(): Registration[] {
  const registrations: Registration[] = Array.from({ length: 60 }, (_, index) => {
    const number = index + 1;
    const country = countries[index % countries.length];
    const dialCode = dialCodes[country];
    const match = matches[index % matches.length];
    const createdAt = new Date(
      Date.UTC(2026, 10, 20 + (index % 10), 8 + (index % 8)),
    ).toISOString();
    return {
      id: `reg_${String(number).padStart(3, "0")}`,
      ticketCode: `DEMO-${String(number).padStart(5, "0")}`,
      matchId: match.id,
      stadiumId: match.stadiumId,
      country,
      dialCode,
      phone: `+${dialCode}700000${String(number).padStart(3, "0")}`,
      phoneVerifiedAt: createdAt,
      consentAt: createdAt,
      consentVersion: "demo-1",
      locale: index % 3 === 0 ? "sw" : "en",
      status: "active",
      ownerKey: index < 2 ? "fan" : `seed-device-${number}`,
      createdAt,
      updatedAt: createdAt,
    };
  });
  registrations.push({
    id: "reg_other",
    ticketCode: "DEMO-OTHER",
    otherMatch: { venue: "Demo venue", date: "2027-06-30" },
    country: "UG",
    dialCode: "256",
    phone: "+256700000999",
    phoneVerifiedAt: "2026-11-30T10:00:00.000Z",
    consentAt: "2026-11-30T10:00:00.000Z",
    consentVersion: "demo-1",
    locale: "en",
    status: "active",
    ownerKey: "seed-device-other",
    createdAt: "2026-11-30T10:00:00.000Z",
    updatedAt: "2026-11-30T10:00:00.000Z",
  });
  return registrations;
}

export function createSeed(): AppData {
  const registrations = seedRegistrations();
  const demoRecipients = registrations.filter(
    (row) => row.stadiumId === "nambole" && row.matchId === "m02",
  );
  return {
    users: [
      { id: "fan", name: "Fan demo", role: "fan", active: true },
      { id: "org-ke", name: "Kenya organizer", role: "org", orgId: "org-ke", active: true },
      { id: "org-tz", name: "Tanzania organizer", role: "org", orgId: "org-tz", active: true },
      { id: "org-ug", name: "Uganda organizer", role: "org", orgId: "org-ug", active: true },
      { id: "admin", name: "Tournament admin", role: "admin", active: true },
    ],
    organizations: [
      { id: "org-ke", name: "Kenya stadium operations", countryCode: "KE" },
      { id: "org-tz", name: "Tanzania stadium operations", countryCode: "TZ" },
      { id: "org-ug", name: "Uganda stadium operations", countryCode: "UG" },
    ],
    orgScopes: [
      { orgId: "org-ke", stadiumIds: ["kasarani", "nyayo"] },
      { orgId: "org-tz", stadiumIds: ["mkapa", "amaan"] },
      { orgId: "org-ug", stadiumIds: ["nambole", "hoima"] },
    ],
    stadiums,
    matches,
    registrations,
    broadcasts: [
      {
        id: "broadcast_demo",
        orgId: "org-ug",
        authorId: "org-ug",
        audience: { stadiumId: "nambole", matchId: "m02" },
        templateId: "gate",
        body: "Gate C is closed. Please use Gate D.",
        language: "en",
        createdAt: "2026-11-30T10:15:00.000Z",
        status: "delivered",
        recipientCount: demoRecipients.length,
      },
    ],
    deliveries: demoRecipients.map((row) => ({
      broadcastId: "broadcast_demo",
      registrationId: row.id,
      state: "delivered" as const,
      at: "2026-11-30T10:15:02.000Z",
    })),
    incidents: [
      {
        id: "incident_demo",
        stadiumId: "nambole",
        matchId: "m02",
        kind: "medical",
        note: "Demo first-aid response near the north stand.",
        status: "open",
        createdAt: "2026-11-30T10:20:00.000Z",
        createdBy: "org-ug",
      },
    ],
    audit: [
      {
        id: "audit_demo_1",
        at: "2026-11-30T10:15:00.000Z",
        actorId: "org-ug",
        actorRole: "org",
        action: "broadcast.send",
        targetType: "broadcast",
        targetId: "broadcast_demo",
        meta: { count: demoRecipients.length },
      },
      {
        id: "audit_demo_2",
        at: "2026-11-30T10:20:00.000Z",
        actorId: "org-ug",
        actorRole: "org",
        action: "incident.create",
        targetType: "incident",
        targetId: "incident_demo",
        meta: {},
      },
    ],
    meta: {
      seedVersion: 1,
      tournamentEndDate: "2027-07-17",
      lastResetAt: "2026-11-30T10:00:00.000Z",
    },
  };
}
