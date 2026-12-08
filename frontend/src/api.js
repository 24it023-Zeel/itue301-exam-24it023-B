const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';

// one helper for all API calls
export async function api(path, { method = 'GET', body, token } = {}) {
  const res = await fetch(BASE_URL + path, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` }),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json();
  if (!res.ok) {
    const error = new Error(data.errors?.join(', ') || data.message || 'Request failed');
    error.status = res.status;
    throw error;
  }
  return data;
}
