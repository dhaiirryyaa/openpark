export interface NetworkProfile {
  type: string;
  downlink: number;
  rtt: number;
  isMetered: boolean;
}

interface NetworkInformationLike {
  effectiveType?: string;
  downlink?: number;
  rtt?: number;
  saveData?: boolean;
}

interface NavigatorWithConnection extends Navigator {
  connection?: NetworkInformationLike;
  mozConnection?: NetworkInformationLike;
  webkitConnection?: NetworkInformationLike;
}

export function getNetworkProfile(): NetworkProfile {
  const nav = navigator as NavigatorWithConnection;
  const conn = nav.connection ?? nav.mozConnection ?? nav.webkitConnection;
  if (!conn) return { type: 'unknown', downlink: 10, rtt: 50, isMetered: false };
  return {
    type: conn.effectiveType || '4g',
    downlink: conn.downlink || 10,
    rtt: conn.rtt || 50,
    isMetered: conn.saveData || false,
  };
}
