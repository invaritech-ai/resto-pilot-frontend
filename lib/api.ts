export class ApiError extends Error {
  status: number;
  body: unknown;

  constructor(message: string, status: number, body: unknown) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.body = body;
  }
}

export type User = {
  id: string;
  telegram_id: string;
  chat_id: string;
  full_name?: string;
  username?: string;
};

export type AuthResponse = {
  access_token: string;
  token_type: "bearer";
  user: User;
};

export type MeRestaurant = {
  restaurant: { id: string; name: string };
  role: string;
  status: string;
};

export type MeResponse = {
  user: User;
  restaurants: MeRestaurant[];
};

export type Member = {
  user_id: string;
  telegram_id: string;
  full_name?: string;
  username?: string;
  role: string;
  status: string;
};

export type InviteResponse = {
  code: string;
  restaurant_id: string;
  role: string;
  expires_at?: string;
  deep_link: string;
};

const ACCESS_TOKEN_KEY = "access_token";

export function getAccessToken(): string | null {
  if (typeof window === "undefined") return null;
  return sessionStorage.getItem(ACCESS_TOKEN_KEY);
}

export function setAccessToken(token: string) {
  sessionStorage.setItem(ACCESS_TOKEN_KEY, token);
}

export function clearAccessToken() {
  sessionStorage.removeItem(ACCESS_TOKEN_KEY);
}

function getApiBaseUrl() {
  return process.env.NEXT_PUBLIC_API_BASE_URL ?? "";
}

function joinUrl(base: string, path: string) {
  if (!base) return path;
  if (path.startsWith("http://") || path.startsWith("https://")) return path;
  return `${base.replace(/\/$/, "")}/${path.replace(/^\//, "")}`;
}

async function readResponseBody(response: Response): Promise<unknown> {
  if (response.status === 204) return null;
  const contentType = response.headers.get("content-type") ?? "";
  if (contentType.includes("application/json")) {
    try {
      return await response.json();
    } catch {
      return null;
    }
  }
  try {
    return await response.text();
  } catch {
    return null;
  }
}

export type ApiOptions = Omit<RequestInit, "body"> & {
  json?: unknown;
  auth?: boolean;
};

export async function api<T>(path: string, options: ApiOptions = {}): Promise<T> {
  const url = joinUrl(getApiBaseUrl(), path);

  const headers = new Headers(options.headers);
  if (options.json !== undefined && !headers.has("content-type")) {
    headers.set("content-type", "application/json");
  }

  const shouldAuth = options.auth !== false;
  const token = shouldAuth ? getAccessToken() : null;
  if (token && !headers.has("authorization")) {
    headers.set("authorization", `Bearer ${token}`);
  }

  const response = await fetch(url, {
    ...options,
    headers,
    body: options.json === undefined ? undefined : JSON.stringify(options.json),
  });

  const body = await readResponseBody(response);
  if (!response.ok) {
    const message =
      typeof body === "object" && body && "message" in body
        ? String((body as { message?: unknown }).message)
        : response.status === 401
          ? "Unauthorized"
          : `Request failed (${response.status})`;
    throw new ApiError(message, response.status, body);
  }

  return body as T;
}
