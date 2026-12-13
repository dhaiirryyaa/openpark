/** Timing Wrappers */
export function debounce<TArgs extends unknown[]>(
  fn: (...args: TArgs) => void,
  delayMs = 250
): (...args: TArgs) => void {
  let timer: ReturnType<typeof setTimeout> | undefined;
  return function (this: unknown, ...args: TArgs): void {
    if (timer !== undefined) clearTimeout(timer);
    timer = setTimeout(() => fn.apply(this, args), delayMs);
  };
}

export function throttle<TArgs extends unknown[]>(
  fn: (...args: TArgs) => void,
  limitMs = 150
): (...args: TArgs) => void {
  let inThrottle = false;
  return function (this: unknown, ...args: TArgs): void {
    if (!inThrottle) {
      fn.apply(this, args);
      inThrottle = true;
      setTimeout(() => {
        inThrottle = false;
      }, limitMs);
    }
  };
}
