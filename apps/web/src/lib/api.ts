const API_BASE = '/api';

async function request<T>(
  endpoint: string,
  options?: RequestInit & { auth?: boolean }
): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };

  if (options?.auth) {
    const token = localStorage.getItem('token');
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
  }

  const response = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers: {
      ...headers,
      ...options?.headers,
    },
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(error.message || `API 请求失败: ${response.status}`);
  }

  return response.json();
}

export const api = {
  auth: {
    login: (email: string, password: string) =>
      request<{ access_token: string; user: any }>('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      }),
    getMe: () =>
      request<any>('/auth/me', { auth: true }),
  },

  campaigns: {
    list: () =>
      request<any[]>('/campaigns', { auth: true }),
    get: (id: string) =>
      request<any>(`/campaigns/${id}`, { auth: true }),
    getPublic: (id: string) =>
      request<any>(`/campaigns/public/${id}`),
    create: (data: any) =>
      request<any>('/campaigns', {
        method: 'POST',
        body: JSON.stringify(data),
        auth: true,
      }),
    publish: (id: string) =>
      request<any>(`/campaigns/${id}/publish`, {
        method: 'POST',
        auth: true,
      }),
    close: (id: string) =>
      request<any>(`/campaigns/${id}/close`, {
        method: 'POST',
        auth: true,
      }),
  },

  registrations: {
    list: (campaignId: string) =>
      request<any[]>(`/registrations/campaign/${campaignId}`, { auth: true }),
    register: (data: any) =>
      request<any>('/registrations/register', {
        method: 'POST',
        body: JSON.stringify(data),
      }),
  },

  checkin: {
    generateCode: (registrationId: string) =>
      request<any>(`/checkin/generate/${registrationId}`, {
        method: 'POST',
        auth: true,
      }),
    verifyCode: (code: string) =>
      request<any>('/checkin/verify', {
        method: 'POST',
        body: JSON.stringify({ code }),
      }),
  },

  leads: {
    list: () =>
      request<any[]>('/leads', { auth: true }),
    listByCampaign: (campaignId: string) =>
      request<any[]>(`/leads/campaign/${campaignId}`, { auth: true }),
    convert: (registrationId: string) =>
      request<any>(`/leads/convert/${registrationId}`, {
        method: 'POST',
        auth: true,
      }),
  },

  stats: {
    getCampaignStats: (campaignId: string) =>
      request<any>(`/stats/campaign/${campaignId}`, { auth: true }),
    getFunnel: (campaignId: string) =>
      request<any>(`/stats/funnel/${campaignId}`, { auth: true }),
  },
};
