const BASE = '/api';

function getToken() { return localStorage.getItem('canopy_token'); }
function getUser()  { return JSON.parse(localStorage.getItem('canopy_user') || 'null'); }

async function request(method, path, body) {
  const res = await fetch(BASE + path, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(getToken() ? { Authorization: `Bearer ${getToken()}` } : {}),
    },
    ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Request failed');
  return data;
}

export const api = {
  getToken, getUser,
  setSession(token, user) {
    localStorage.setItem('canopy_token', token);
    localStorage.setItem('canopy_user', JSON.stringify(user));
  },
  clearSession() {
    localStorage.removeItem('canopy_token');
    localStorage.removeItem('canopy_user');
  },
  login: (name, pin)          => request('POST', '/auth/login', { name, pin }),
  register: (name, pin, cat)  => request('POST', '/auth/register', { name, pin, category: cat }),
  categories: ()              => request('GET', '/categories'),
  getLogs: (learner_id)       => request('GET', '/logs' + (learner_id ? `?learner_id=${learner_id}` : '')),
  createLog: (data)           => request('POST', '/logs', data),
  updateLog: (id, data)       => request('PUT', `/logs/${id}`, data),
  deleteLog: (id)             => request('DELETE', `/logs/${id}`),
  getLearners: ()             => request('GET', '/learners'),
  deleteLearner: (id)         => request('DELETE', `/learners/${id}`),
  getStats: ()                => request('GET', '/stats'),
};
