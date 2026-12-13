export class ScreenWakeLockManager {
  private sentinel: WakeLockSentinel | null = null;

  async request(): Promise<void> {
    if ('wakeLock' in navigator) {
      try {
        this.sentinel = await navigator.wakeLock.request('screen');
      } catch {
        // Ignore wake lock errors when unsupported or tab inactive
      }
    }
  }

  release(): void {
    if (this.sentinel) {
      void this.sentinel.release();
      this.sentinel = null;
    }
  }
}
