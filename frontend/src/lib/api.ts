const BASE = process.env.NEXT_PUBLIC_API_URL || 'https://backend-nine-kappa-51.vercel.app';

async function req<T>(path: string, init?: RequestInit): Promise<T> {
  const r = await fetch(`${BASE}${path}`, { cache: 'no-store', ...init });
  const text = await r.text();
  if (!r.ok) {
    let message = `API ${path} → ${r.status}`;
    try {
      const body = JSON.parse(text);
      if (body?.message) message += `: ${body.message}`;
    } catch {
      if (text) message += `: ${text}`;
    }
    throw new Error(message);
  }
  return text ? (JSON.parse(text) as T) : ({} as T);
}

export const fetchTimeline = (sources?: string[]) => {
  const qs = sources?.length ? `?source=${encodeURIComponent(sources.join(','))}` : '';
  return req<import('./types').TimelineResponse>(`/timeline${qs}`);
};

export const fetchCluster = (id: string) =>
  req<import('./types').ClusterDetail>(`/clusters/${encodeURIComponent(id)}`);

export const refreshNews = () =>
  req<{ status: string; message?: string; log?: string[] }>('/ingest/refresh', { method: 'POST' });
