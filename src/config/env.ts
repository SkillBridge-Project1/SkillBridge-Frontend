export const env = {
  APP_NAME: import.meta.env.VITE_APP_NAME || 'SkillBridge',
  API_BASE_URL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api/v1',
  SOCKET_URL: import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000',
} as const;
