export class ApiError extends Error {
  constructor(
    public readonly status: number,
    message: string,
    public readonly errors?: Record<string, string[]>,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

type ApiOptions = Omit<RequestInit, "body"> & { body?: unknown };
type RefreshOutcome = "ok" | "expired" | "error";

const FIXED_MESSAGES: Record<number, string> = {
  429: "Bạn thao tác quá nhanh, vui lòng thử lại sau ít phút.",
};

const NO_REFRESH_PATHS = [
  "/auth/login",
  "/auth/register",
  "/auth/refresh",
  "/auth/logout",
  "/auth/verify-email",
  "/auth/resend-verification",
  "/auth/forgot-password",
  "/auth/reset-password",
];

const sleep = (ms: number) =>
  new Promise<void>((resolve) => setTimeout(resolve, ms));

function getBaseUrl(): string {
  const baseUrl = process.env.NEXT_PUBLIC_API_URL;
  if (!baseUrl) {
    throw new Error("Thiếu biến môi trường NEXT_PUBLIC_API_URL");
  }
  return baseUrl;
}

function canRefresh(path: string): boolean {
  const pathName = path.split("?")[0];
  return !NO_REFRESH_PATHS.includes(pathName);
}

async function send(path: string, request: RequestInit): Promise<Response> {
  try {
    return await fetch(`${getBaseUrl()}${path}`, {
      ...request,
      credentials: "include",
    });
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") {
      throw error;
    }
    throw new ApiError(0, "Không kết nối được máy chủ. Vui lòng thử lại.");
  }
}

async function callRefreshEndpoint(): Promise<RefreshOutcome> {
  try {
    const res = await fetch(`${getBaseUrl()}/auth/refresh`, {
      method: "POST",
      credentials: "include",
    });

    if (res.status === 204) {
      return "ok";
    } else if (res.status === 401) {
      return "expired";
    }

    return "error";
  } catch {
    return "error";
  }
}

async function withCrossTabLock<T>(task: () => Promise<T>): Promise<T> {
  if (typeof navigator !== "undefined" && navigator.locks) {
    return navigator.locks.request("taskflow-refresh", task);
  }
  return task();
}

let inflightRefresh: Promise<RefreshOutcome> | null = null;

function refreshSession(): Promise<RefreshOutcome> {
  inflightRefresh ??= withCrossTabLock(callRefreshEndpoint).finally(() => {
    inflightRefresh = null;
  });
  return inflightRefresh;
}

async function retryAfterRefresh(
  path: string,
  request: RequestInit,
  original: Response,
): Promise<Response> {
  const outcome = await refreshSession();

  if (outcome === "expired") {
    return original;
  }
  if (outcome === "error") {
    throw new ApiError(
      0,
      "Không thể làm mới phiên đăng nhập. Vui lòng thử lại.",
    );
  }

  let res = await send(path, request);
  if (res.status === 401) {
    await sleep(300);
    res = await send(path, request);
  }
  return res;
}

export async function apiFetch<T>(
  path: string,
  { body, headers, ...init }: ApiOptions = {},
): Promise<T> {
  const requestHeaders = new Headers(headers);
  if (body !== undefined) {
    requestHeaders.set("Content-Type", "application/json");
  }

  const request: RequestInit = {
    ...init,
    headers: requestHeaders,
    body: body === undefined ? undefined : JSON.stringify(body),
  };

  let res = await send(path, request);

  if (res.status === 401 && canRefresh(path)) {
    res = await retryAfterRefresh(path, request, res);
  }

  if (res.status === 204) {
    return undefined as T;
  }

  const data: unknown = await res.json().catch(() => null);
  if (!res.ok) {
    throw toApiError(res.status, data);
  }
  return data as T;
}

function toApiError(status: number, data: unknown): ApiError {
  const body = (data ?? {}) as { message?: unknown; errors?: unknown };

  let message = "Đã xảy ra lỗi. Vui lòng thử lại.";
  if (status >= 500) {
    message = "Máy chủ đang gặp sự cố, vui lòng thử lại sau.";
  } else if (FIXED_MESSAGES[status]) {
    message = FIXED_MESSAGES[status];
  } else if (typeof body.message === "string") {
    message = body.message;
  }

  return new ApiError(
    status,
    message,
    isFieldErrors(body.errors) ? body.errors : undefined,
  );
}

function isFieldErrors(value: unknown): value is Record<string, string[]> {
  return (
    typeof value === "object" &&
    value !== null &&
    Object.values(value).every(
      (messages) =>
        Array.isArray(messages) && messages.every((m) => typeof m === "string"),
    )
  );
}
