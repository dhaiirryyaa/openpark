export function sanitizeUrlParams(paramsObj: Record<string, unknown>): Record<string, string> {
  const clean: Record<string, string> = {};
  for (const [k, v] of Object.entries(paramsObj)) {
    if (v !== undefined && v !== null && v !== '') {
      clean[encodeURIComponent(k)] = encodeURIComponent(String(v));
    }
  }
  return clean;
}
