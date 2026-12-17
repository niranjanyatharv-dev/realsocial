/**
 * Unified API Client & Base URL Configuration.
 * 
 * In development: defaults to 'http://localhost:5002' if not configured.
 * In production:
 *   - If NEXT_PUBLIC_API_URL is set (e.g. 'https://api.yourdomain.com'), it uses that.
 *   - In browser environments, if NEXT_PUBLIC_API_URL is omitted, it falls back to window.location.origin
 *     or relative path (allowing Nginx reverse proxy to route /api/ directly to the backend).
 */

export const getApiBaseUrl = (): string => {
  if (process.env.NEXT_PUBLIC_API_URL) {
    return process.env.NEXT_PUBLIC_API_URL.replace(/\/+$/, '');
  }

  if (typeof window !== 'undefined') {
    const { hostname, origin } = window.location;
    // If accessed via remote static IP or remote domain in browser
    if (hostname !== 'localhost' && hostname !== '127.0.0.1') {
      // If client is accessing via http://<STATIC_IP>:3000 directly without reverse proxy:
      // Calls route to http://<STATIC_IP>:3000/api/v1 (which Next.js proxy rewrites to :5002)
      // Or if using Nginx reverse proxy on port 80, origin is http://<STATIC_IP>
      return origin;
    }
  }

  return 'http://localhost:5002';
};

// Export as getter function to guarantee correct resolution during client-side execution
export const API_BASE_URL = typeof window !== 'undefined' ? getApiBaseUrl() : (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5002');

