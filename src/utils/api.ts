/**
 * API Url resolution utility for Google Play Store / Mobile WebView / Capacitor publishing.
 * When packaged as an APK/AAB, relative fetch requests will fail or point to local device resources.
 * This helper dynamically points relative endpoints to the correct cloud production backend server.
 */

export function getApiUrl(path: string): string {
  // 1. Respect user configuration from .env if defined
  const envApiUrl = (import.meta as any).env?.VITE_API_URL;
  if (envApiUrl) {
    // Ensure no trailing slash combined with path leading slash
    const base = envApiUrl.endsWith('/') ? envApiUrl.slice(0, -1) : envApiUrl;
    const resolvedPath = path.startsWith('/') ? path : `/${path}`;
    return `${base}${resolvedPath}`;
  }

  // 2. Identify if running in a native mobile container (Capacitor WebView on Android/iOS)
  const isCapacitor = window.location.protocol.startsWith('capacitor:');
  const isHttpLocalhostNoPort = window.location.hostname === 'localhost' && !window.location.port;
  const isFileProtocol = window.location.protocol.startsWith('file:');

  if (isCapacitor || isHttpLocalhostNoPort || isFileProtocol) {
    // Connect back to the live Cloud deployment API
    const defaultHost = "https://ais-dev-etecn4wwb7fb3wvmmt7ouw-764047922036.us-east1.run.app";
    const resolvedPath = path.startsWith('/') ? path : `/${path}`;
    return `${defaultHost}${resolvedPath}`;
  }

  // 3. Fallback to standard relative web paths when running normal desktop preview/web server
  return path;
}
