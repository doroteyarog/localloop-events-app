const BASE = '/api';

async function callApi(path, options = {}) {
  const res = await fetch(`${BASE}${path}`, {
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
    ...options
  });
  const payload = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(payload.error || `Request failed (${res.status})`);
  }
  return payload;
}

export const eventsApi = {
  list: (filters = {}) => {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([k, v]) => {
      if (v && v !== 'All') params.append(k, v);
    });
    const qs = params.toString();
    return callApi(`/events${qs ? `?${qs}` : ''}`);
  },
  insights: () => callApi('/insights'),
  create: (data) => callApi('/events', { method: 'POST', body: JSON.stringify(data) }),
  toggleRsvp: (id, name) =>
    callApi(`/events/${id}/rsvp`, { method: 'POST', body: JSON.stringify({ name }) }),
  askQuestion: (id, payload) =>
    callApi(`/events/${id}/questions`, { method: 'POST', body: JSON.stringify(payload) }),
  remove: (id) => callApi(`/events/${id}`, { method: 'DELETE' })
};
