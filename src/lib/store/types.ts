import type { AppData } from "@/types";

export interface DataStore {
  getSnapshot(): AppData;
  getServerSnapshot(): AppData;
  subscribe(listener: () => void): () => void;
  update(mutator: (current: AppData) => AppData): void;
  reset(seed: AppData): void;
}
