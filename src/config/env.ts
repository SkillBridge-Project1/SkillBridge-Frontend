const apiBaseUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api/v1';
const socketUrl = import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000';

if (
  import.meta.env.PROD &&
  typeof window !== 'undefined' &&
  window.location.hostname !== 'localhost' &&
  window.location.hostname !== '127.0.0.1' &&
  (!import.meta.env.VITE_API_BASE_URL || !import.meta.env.VITE_SOCKET_URL)
) {
  console.error(
    'SkillBridge production build missing VITE_API_BASE_URL or VITE_SOCKET_URL environment variables.'
  );
}

export const env = {
  APP_NAME: import.meta.env.VITE_APP_NAME || 'SkillBridge',
  API_BASE_URL: apiBaseUrl,
  SOCKET_URL: socketUrl,
  SITE_URL:
    import.meta.env.VITE_SITE_URL ||
    (typeof window !== 'undefined' ? window.location.origin : 'http://localhost:5173'),
} as const;
