
import AsyncStorage from '@react-native-async-storage/async-storage';

const BASE = 'http://10.53.188.52:3001/api';

const TOKEN_KEY = 'zdrs_token';

export const setToken  = (t: string) => AsyncStorage.setItem(TOKEN_KEY, t);
export const clearToken = ()   => AsyncStorage.removeItem(TOKEN_KEY);
export const getToken  = ()  => AsyncStorage.getItem(TOKEN_KEY);

async function req(path: string, opts: RequestInit = {}, timeoutMs = 25000): Promise<any> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  const token = await getToken();
  try {
    const res = await fetch(`${BASE}${path}`, {
      ...opts,
      signal: controller.signal,
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(opts.headers as object || {}),
      },
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || `Request failed (${res.status})`);
    return data;
  } catch (e: any) {
    if (e.name === 'AbortError') throw new Error('Request timed out — check your connection');
    throw e;
  } finally {
    clearTimeout(timer);
  }
}

const post = (path: string, body: object) =>
  req(path, { method: 'POST', body: JSON.stringify(body) });

const patch = (path: string, body: object) =>
  req(path, { method: 'PATCH', body: JSON.stringify(body) });

export const api = {
  setToken,
  clearToken,

  auth: {
    login: (creds: object) => post('/auth/login', creds),
    register: (form: object)  => post('/auth/register', form),
    me:  ()  => req('/auth/me'),
  },

  reports: {
    list:   ()  => req('/reports'),
    create: (data: object) => post('/reports', data),
  },

  devices: {
    list:  ()   => req('/devices'),
    register:   (data: object)   => post('/devices', data),
    markStatus: (id: string, status: string) =>
      patch(`/devices/${id}/status`, { status }),
  },

  recovered: {
    list:   ()  => req('/recovered'),
    create: (data: object) => post('/recovered', data),
  },

  matches: {
    list:   ()  => req('/matches'),
    confirm: (id: string) => post(`/matches/${id}/confirm`, {}),
    reject:  (id: string) => post(`/matches/${id}/reject`, {}),
    notify:   (id: string) => post(`/matches/${id}/notify`, {}),
    notifications: ()   => req('/matches/notifications/all'),
  },

  stations: {
    list: () => req('/stations'),
  },

  analytics: {
    summary:  () => req('/analytics'),
    auditLog: (limit = 50, offset = 0) => req(`/analytics/audit?limit=${limit}&offset=${offset}`),
  },
};
