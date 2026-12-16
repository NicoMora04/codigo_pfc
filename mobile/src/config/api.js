const Base_URL = (
  process.env.EXPO_PUBLIC_API_URL || 'http://localhost:3000/api'
).replace(/\/+$/, '');

export const BACKEND_URL = Base_URL.replace(/\/api$/, '');

export const WEB_URL = (
  process.env.EXPO_PUBLIC_WEB_URL || 'http://localhost:5173'
).replace(/\/+$/, '');

export default Base_URL;
