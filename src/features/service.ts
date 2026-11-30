import type { AppData } from "@/types";
import type { DataStore } from "@/lib/store/types";
import { createRegistrationService } from "./registration/service";
import { createOrganizerService } from "./organizer/service";
import { createAdminService } from "./admin/service";
import { createSessionService } from "./session/service";

export function createAppService(
  store: DataStore,
  seed: AppData,
  now: () => Date = () => new Date(),
  id: () => string = () => crypto.randomUUID(),
) {
  const context = { store, seed, now, id };
  return {
    ...createRegistrationService(context),
    ...createOrganizerService(context),
    ...createAdminService(context),
    ...createSessionService(context),
  };
}

export type AppService = ReturnType<typeof createAppService>;
