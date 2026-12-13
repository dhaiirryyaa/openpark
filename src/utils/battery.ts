export interface BatteryManagerLike extends EventTarget {
  level: number;
  charging: boolean;
}

interface NavigatorWithBattery extends Navigator {
  getBattery?: () => Promise<BatteryManagerLike>;
}

export async function initBatteryWatcher(
  onPowerChange: (level: number, charging: boolean) => void
): Promise<BatteryManagerLike | null> {
  const nav = navigator as NavigatorWithBattery;
  if (typeof nav.getBattery === 'function') {
    try {
      const battery = await nav.getBattery();
      battery.addEventListener('levelchange', () => onPowerChange(battery.level, battery.charging));
      onPowerChange(battery.level, battery.charging);
      return battery;
    } catch {
      return null;
    }
  }
  return null;
}
