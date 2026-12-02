/** Typed client for the Phase 1 foundation API. */

const BASE = (import.meta.env.VITE_API_BASE_URL as string | undefined) ?? 'http://localhost:8000';

export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    message: string,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

export interface Organisation {
  id: string;
  name: string;
  slug: string;
  created_at: string;
}

export interface Membership {
  id: string;
  organisation: Organisation;
  role: string;
  role_label: string;
  created_at: string;
}

export interface User {
  id: string;
  email: string;
  full_name: string;
  is_staff: boolean;
  mfa_enabled: boolean;
}

export interface MeResponse {
  user: User;
  memberships: Membership[];
  active_organisation_id: string | null;
}

export interface Workspace {
  id: string;
  name: string;
  slug: string;
  created_at: string;
}

export interface AuditEvent {
  id: string;
  sequence: number;
  action: string;
  resource_type: string;
  resource_id: string;
  outcome: string;
  actor_type: string;
  actor_id: string | null;
  details: Record<string, unknown>;
  request_id: string;
  entry_hash: string;
  created_at: string;
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const response = await fetch(`${BASE}${path}`, {
    credentials: 'include',
    ...init,
    headers: {
      Accept: 'application/json',
      ...(init.body ? { 'Content-Type': 'application/json' } : {}),
      ...init.headers,
    },
  });

  if (response.status === 204) return undefined as T;

  const payload = (await response.json().catch(() => null)) as {
    code?: string;
    detail?: string;
  } | null;

  if (!response.ok) {
    throw new ApiError(
      response.status,
      payload?.code ?? 'request_failed',
      payload?.detail ?? `Request failed with ${response.status}.`,
    );
  }

  return payload as T;
}

async function csrfToken(): Promise<string> {
  const result = await request<{ csrfToken: string }>('/v1/auth/csrf');
  return result.csrfToken;
}

async function mutate<T>(path: string, body: unknown): Promise<T> {
  const token = await csrfToken();
  return request<T>(path, {
    method: 'POST',
    body: JSON.stringify(body),
    headers: { 'X-CSRFToken': token },
  });
}

export const api = {
  base: BASE,
  me: () => request<MeResponse>('/v1/auth/me'),
  login: (email: string, password: string) =>
    mutate<MeResponse>('/v1/auth/login', { email, password }),
  register: (input: {
    email: string;
    password: string;
    full_name: string;
    organisation_name: string;
  }) => mutate<MeResponse>('/v1/auth/register', input),
  logout: () => mutate<undefined>('/v1/auth/logout', {}),
  workspaces: () => request<{ data: Workspace[] }>('/v1/workspaces'),
  audit: () => request<{ data: AuditEvent[] }>('/v1/audit-events'),
  switchOrganisation: (organisationId: string) =>
    mutate<Membership>('/v1/auth/active-organisation', { organisation_id: organisationId }),
};
