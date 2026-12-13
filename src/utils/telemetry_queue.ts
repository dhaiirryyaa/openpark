export interface TelemetryEvent {
  type?: string;
  payload?: unknown;
  [key: string]: unknown;
}

export type TimestampedTelemetryEvent<TEvent extends TelemetryEvent = TelemetryEvent> = TEvent & {
  timestamp: number;
};

export class TelemetryEventQueue<TEvent extends TelemetryEvent = TelemetryEvent> {
  private readonly batchSize: number;
  private queue: TimestampedTelemetryEvent<TEvent>[] = [];

  constructor(batchSize = 10, _flushIntervalMs = 5000) {
    this.batchSize = batchSize;
  }

  push(event: TEvent, onFlush?: (batch: TimestampedTelemetryEvent<TEvent>[]) => void): void {
    this.queue.push({ ...event, timestamp: Date.now() });
    if (this.queue.length >= this.batchSize) {
      this.flush(onFlush);
    }
  }

  flush(onFlush?: (batch: TimestampedTelemetryEvent<TEvent>[]) => void): void {
    if (this.queue.length === 0) return;
    const batch = [...this.queue];
    this.queue = [];
    if (onFlush) onFlush(batch);
  }
}
