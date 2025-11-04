import axios from 'axios';

let csrfToken = null;

const api = axios.create({
  baseURL: '/api',
  withCredentials: true
});

async function ensureCsrfToken() {
  if (!csrfToken) {
    const { data } = await axios.get('/api/csrf-token', { withCredentials: true });
    csrfToken = data.token;
  }
  return csrfToken;
}

api.interceptors.request.use(async (config) => {
  if (config.method && config.method !== 'get' && config.method !== 'head') {
    const token = await ensureCsrfToken();
    config.headers['csrf-token'] = token;
  }
  return config;
});

export { api, ensureCsrfToken };
