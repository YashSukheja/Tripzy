const RETRY_DELAY_MS = 600;

type Options = { init?: RequestInit; timeoutMs?: number; attempts?: number };

/** Fetches JSON with a timeout, retrying network errors, rate limits and server errors. */
export async function fetchJson<T>(url: string, options: Options = {}): Promise<T> {
  const { init, timeoutMs = 10_000, attempts = 2 } = options;

  for (let attempt = 1; ; attempt++) {
    let failure: string;
    let retryable = true;
    try {
      const response = await fetch(url, { ...init, signal: AbortSignal.timeout(timeoutMs) });
      if (response.ok) return (await response.json()) as T;
      failure = `the service answered with status ${response.status}`;
      retryable = response.status === 429 || response.status >= 500;
    } catch (error) {
      const timedOut = error instanceof Error && error.name === "TimeoutError";
      failure = timedOut ? "the service took too long to answer" : "the service could not be reached";
    }
    if (!retryable || attempt >= attempts) throw new Error(failure);
    await new Promise((resolve) => setTimeout(resolve, RETRY_DELAY_MS * attempt));
  }
}

export function reasonFrom(error: unknown): string {
  return error instanceof Error ? error.message : "something unexpected went wrong";
}
