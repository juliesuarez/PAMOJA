export type AppEvent = { type: "store:changed" };

export class EventBus {
  private channel?: BroadcastChannel;
  private readonly listeners = new Set<(event: AppEvent) => void>();
  private readonly name: string;

  constructor(name = "pamoja:events") {
    this.name = name;
  }

  start(): void {
    if (this.channel) return;
    if (typeof window !== "undefined" && typeof BroadcastChannel !== "undefined") {
      this.channel = new BroadcastChannel(this.name);
      this.channel.onmessage = (message: MessageEvent<AppEvent>) =>
        this.listeners.forEach((listener) => listener(message.data));
    }
  }

  subscribe = (listener: (event: AppEvent) => void): (() => void) => {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  };

  publish(event: AppEvent): void {
    this.channel?.postMessage(event);
  }

  close(): void {
    this.channel?.close();
    this.channel = undefined;
  }
}
