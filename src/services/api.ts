import type {
  DoorJourneyConfig,
  DoorPageId,
  JourneyStopItem,
  PortfolioDoorItem,
  PortfolioProfile,
} from '../types/portfolio';

export interface PortfolioApiPayload {
  schemaVersion?: number;
  profile: PortfolioProfile;
  doors: PortfolioDoorItem[];
  journeys: Record<DoorPageId, DoorJourneyConfig>;
}

export interface CreateStopInput {
  title: string;
  kind?: string;
  summary: string;
  details?: string;
  tags?: string[];
  href?: string | null;
  imageDataUrl?: string | null;
}

export interface ContactSubmitInput {
  name: string;
  email: string;
  subject: string;
  message: string;
}

const API_BASE = (import.meta.env.VITE_API_BASE_URL as string | undefined) || '';

async function parseJsonResponse<T>(res: Response): Promise<T> {
  const data = (await res.json().catch(() => ({}))) as Record<string, unknown>;
  if (!res.ok) {
    const msg =
      typeof data.error === 'string' && data.error
        ? data.error
        : `Request failed (${res.status})`;
    throw new Error(msg);
  }
  return data as T;
}

export async function checkBackendHealth(): Promise<boolean> {
  try {
    const res = await fetch(`${API_BASE}/api/health`, {
      method: 'GET',
      cache: 'no-store',
    });
    return res.ok;
  } catch {
    return false;
  }
}

export async function fetchPortfolio(): Promise<PortfolioApiPayload> {
  const res = await fetch(`${API_BASE}/api/portfolio`, {
    method: 'GET',
    cache: 'no-store',
  });
  return parseJsonResponse<PortfolioApiPayload>(res);
}

export async function fetchJourneyRoom(pageId: DoorPageId): Promise<{
  schemaVersion: number;
  journey: DoorJourneyConfig;
}> {
  const res = await fetch(`${API_BASE}/api/journeys/${pageId}`, {
    method: 'GET',
    cache: 'no-store',
  });
  const result = await parseJsonResponse<{
    ok: boolean;
    schemaVersion?: number;
    pageId: DoorPageId;
    journey: DoorJourneyConfig;
  }>(res);
  return {
    schemaVersion: result.schemaVersion ?? 0,
    journey: result.journey,
  };
}

export async function createJourneyStop(
  pageId: DoorPageId,
  input: CreateStopInput
): Promise<JourneyStopItem> {
  const res = await fetch(`${API_BASE}/api/journeys/${pageId}/stops`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  });
  const result = await parseJsonResponse<{ ok: boolean; stop: JourneyStopItem }>(
    res
  );
  return result.stop;
}

export async function uploadStopImage(
  pageId: DoorPageId,
  stopId: string,
  dataUrl: string
): Promise<string> {
  const res = await fetch(`${API_BASE}/api/journeys/${pageId}/stops/${stopId}/image`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ dataUrl }),
  });
  const result = await parseJsonResponse<{ ok: boolean; imageUrl: string }>(res);
  return result.imageUrl;
}

export async function fetchContactStatus(): Promise<number> {
  const res = await fetch(`${API_BASE}/api/contact`, {
    method: 'GET',
    cache: 'no-store',
  });
  const result = await parseJsonResponse<{ ok: boolean; count: number }>(res);
  return result.count;
}

export async function submitContactMessage(
  input: ContactSubmitInput
): Promise<{ id: string; createdAt: string }> {
  const res = await fetch(`${API_BASE}/api/contact`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  });
  const result = await parseJsonResponse<{
    ok: boolean;
    saved: { id: string; createdAt: string };
  }>(res);
  return result.saved;
}
