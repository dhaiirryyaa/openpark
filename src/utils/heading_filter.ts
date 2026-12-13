export class CompassHeadingSmoother {
  private readonly alpha: number;
  private prev: number | null;

  constructor(alpha = 0.25) {
    this.alpha = alpha;
    this.prev = null;
  }

  smooth(current: number): number {
    if (this.prev === null) {
      this.prev = current;
      return current;
    }
    const diff = ((current - this.prev + 180) % 360) - 180;
    this.prev = (this.prev + this.alpha * diff + 360) % 360;
    return this.prev;
  }
}
