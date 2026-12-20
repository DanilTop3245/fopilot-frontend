import { hc } from 'hono/client';

export const API_BASE_URL = import.meta.env.VITE_API_URL ?? '';

export const apiClient = hc(API_BASE_URL, {
  init: {
    credentials: 'include',
  },
});
