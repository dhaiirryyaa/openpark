/** Network Status Observer */
export function initNetworkObserver(onStatusChange: (isOnline: boolean) => void): boolean {
  window.addEventListener('online', () => onStatusChange(true));
  window.addEventListener('offline', () => onStatusChange(false));
  return navigator.onLine;
}
