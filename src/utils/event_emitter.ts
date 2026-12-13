/** Pub/Sub Event Bus */
export type EventListener<TPayload = unknown> = (data: TPayload) => void;

export class EventEmitter<TEvents extends Record<string, unknown> = Record<string, unknown>> {
  private events: { [K in keyof TEvents]?: EventListener<TEvents[K]>[] } = {};

  on<K extends keyof TEvents>(event: K, listener: EventListener<TEvents[K]>): () => void {
    const existing = this.events[event] ?? [];
    existing.push(listener);
    this.events[event] = existing;
    return () => this.off(event, listener);
  }

  off<K extends keyof TEvents>(event: K, listener: EventListener<TEvents[K]>): void {
    const existing = this.events[event];
    if (!existing) return;
    this.events[event] = existing.filter((l) => l !== listener);
  }

  emit<K extends keyof TEvents>(event: K, data: TEvents[K]): void {
    const existing = this.events[event];
    if (!existing) return;
    existing.forEach((l) => l(data));
  }
}
