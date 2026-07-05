import axios from 'axios';

const apiClient = axios.create({
  baseURL: '',
  headers: {
    'Content-Type': 'application/json',
  },
});

apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export const api = {
  auth: {
    login: async (email: string, password: string) => {
      const formData = new URLSearchParams();
      formData.append('username', email);
      formData.append('password', password);
      const { data } = await apiClient.post('/api/auth/login', formData, {
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      });
      return data;
    },
    register: async (userData: { email: string; password: string; full_name: string; organization: string }) => {
      const { data } = await apiClient.post('/api/auth/register', userData);
      return data;
    },
    getMe: async () => {
      const { data } = await apiClient.get('/api/auth/me');
      return data;
    },
  },
  dashboard: {
    getStats: async () => {
      const { data } = await apiClient.get('/api/dashboard/stats');
      return data;
    },
    getCharts: async () => {
      const { data } = await apiClient.get('/api/dashboard/charts');
      return data;
    },
    getTimeline: async () => {
      const { data } = await apiClient.get('/api/dashboard/timeline');
      return data;
    },
  },
  regulations: {
    list: async (params?: { skip?: number; limit?: number; category?: string; status?: string; search?: string }) => {
      const { data } = await apiClient.get('/api/regulations', { params });
      return data;
    },
    getById: async (id: number) => {
      const { data } = await apiClient.get(`/api/regulations/${id}`);
      return data;
    },
    upload: async (formData: FormData) => {
      const token = localStorage.getItem('token');
      const headers: any = {};
      if (token) headers['Authorization'] = `Bearer ${token}`;
      
      const { data } = await axios.post('/api/regulations/upload', formData, { headers });
      return data;
    },
    parse: async (id: number) => {
      const { data } = await apiClient.post(`/api/regulations/${id}/parse`);
      return data;
    },
    compare: async (id1: number, id2: number) => {
      const { data } = await apiClient.get(`/api/regulations/compare/${id1}/${id2}`);
      return data;
    },
    findSimilar: async (id: number) => {
      const { data } = await apiClient.get(`/api/regulations/${id}/similar`);
      return data;
    },
  },
  compliance: {
    getTasks: async (params?: { status?: string; priority?: string; company_id?: number; search?: string }) => {
      const { data } = await apiClient.get('/api/compliance/tasks', { params });
      return data;
    },
    createTask: async (taskData: Record<string, unknown>) => {
      const { data } = await apiClient.post('/api/compliance/tasks', taskData);
      return data;
    },
    updateTask: async (id: number, updates: Record<string, unknown>) => {
      const { data } = await apiClient.put(`/api/compliance/tasks/${id}`, updates);
      return data;
    },
    getKanban: async () => {
      const { data } = await apiClient.get('/api/compliance/kanban');
      return data;
    },
    getCalendar: async () => {
      const { data } = await apiClient.get('/api/compliance/calendar');
      return data;
    },
    getTimeline: async () => {
      const { data } = await apiClient.get('/api/compliance/timeline');
      return data;
    },
  },
  companies: {
    list: async () => {
      const { data } = await apiClient.get('/api/companies');
      return data;
    },
    getById: async (id: number) => {
      const { data } = await apiClient.get(`/api/companies/${id}`);
      return data;
    },
    getTwin: async (id: number, regId?: number) => {
      const url = regId ? `/api/companies/${id}/twin?regulation_id=${regId}` : `/api/companies/${id}/twin`;
      const { data } = await apiClient.get(url);
      return data;
    },
  },
  simulator: {
    analyze: async (analysisData: { regulation_id?: number; regulation_text?: string }) => {
      const { data } = await apiClient.post('/api/simulator/analyze', analysisData);
      return data;
    },
    getHeatmap: async () => {
      const { data } = await apiClient.get('/api/simulator/heatmap');
      return data;
    },
  },
  graph: {
    getData: async () => {
      const { data } = await apiClient.get('/api/graph/data');
      return data;
    },
    search: async (query: string) => {
      const { data } = await apiClient.get('/api/graph/search', { params: { q: query } });
      return data;
    },
    getNode: async (id: string) => {
      const { data } = await apiClient.get(`/api/graph/nodes/${id}`);
      return data;
    },
  },
  assistant: {
    chat: async (chatData: { message: string; session_id: string }) => {
      const { data } = await apiClient.post('/api/assistant/chat', chatData);
      return data;
    },
    getHistory: async (sessionId: string) => {
      const { data } = await apiClient.get(`/api/assistant/history/${sessionId}`);
      return data;
    },
  },
  reports: {
    generate: async (reportData: { title: string; report_type: string; company_id?: number }) => {
      const { data } = await apiClient.post('/api/reports/generate', reportData);
      return data;
    },
    list: async () => {
      const { data } = await apiClient.get('/api/reports');
      return data;
    },
    getById: async (id: number) => {
      const { data } = await apiClient.get(`/api/reports/${id}`);
      return data;
    },
    download: async (id: number) => {
      const { data } = await apiClient.get(`/api/reports/${id}/download`, {
        responseType: 'blob',
      });
      return data;
    },
  },
  search: {
    query: async (q: string, entityType?: string) => {
      const { data } = await apiClient.get('/api/search', { params: { q, entity_type: entityType } });
      return data;
    },
    suggestions: async (q: string) => {
      const { data } = await apiClient.get('/api/search/suggestions', { params: { q } });
      return data;
    },
  },
  notifications: {
    list: async () => {
      const { data } = await apiClient.get('/api/notifications');
      return data;
    },
    markRead: async (id: number) => {
      const { data } = await apiClient.put(`/api/notifications/${id}/read`);
      return data;
    },
    getUnreadCount: async () => {
      const { data } = await apiClient.get('/api/notifications/unread-count');
      return data;
    },
    syncSebi: async () => {
      const { data } = await apiClient.post('/api/notifications/sync-sebi');
      return data;
    }
  },
  comparison: {
    analyze: async (payload: { reg1_id?: number; reg2_id?: number; reg1_text?: string; reg2_text?: string }) => {
      const { data } = await apiClient.post('/api/comparison/analyze', payload);
      return data;
    },
  },
  policySimulator: {
    simulate: async (payload: any) => {
      const { data } = await apiClient.post('/api/policy-simulator/simulate', payload);
      return data;
    },
  },
  sop: {
    generate: async (payload: { regulation_id: number; company_id: number; department_id: number }) => {
      const { data } = await apiClient.post('/api/sop/generate', payload);
      return data;
    },
  },
};

export default api;
