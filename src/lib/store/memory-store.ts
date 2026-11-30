import { appDataSchema, type AppData } from "@/types";
import type { DataStore } from "./types";

export class MemoryStore implements DataStore {
  private snapshot: AppData;
  private listeners = new Set<() => void>();
  private readonly seed: AppData;

  constructor(seed: AppData) {
    this.seed = appDataSchema.parse(seed);
    this.snapshot = structuredClone(this.seed);
  }
  getSnapshot = (): AppData => this.snapshot;
  getServerSnapshot = (): AppData => this.seed;
  subscribe = (listener: () => void): (() => void) => {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  };
  update = (mutator: (current: AppData) => AppData): void => {
    this.snapshot = appDataSchema.parse(mutator(this.snapshot));
    this.listeners.forEach((listener) => listener());
  };
  reset = (seed: AppData): void => this.update(() => structuredClone(seed));
}
