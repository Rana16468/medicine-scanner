type ApiErrorBody = {
  message?: unknown;
  errorSources?: Array<{ message?: unknown }>;
};

const byStatus: Record<string, string> = {
  FETCH_ERROR: "Cannot reach the server. Check your internet connection and try again.",
  TIMEOUT_ERROR: "The server took too long to respond. Try again.",
  PARSING_ERROR: "The server sent an unreadable response. Try again shortly.",
  "401": "Your session has ended. Please sign in again.",
  "403": "Your account does not have permission to do this.",
  "404": "The requested record was not found.",
  "429": "Too many requests. Wait a moment and try again.",
};

/** The single place where API errors become text for people. */
export const getApiErrorMessage = (error: unknown, fallback = "The request could not be completed.") => {
  if (typeof error === "string") return error;
  if (typeof error !== "object" || error === null) return fallback;

  const e = error as { status?: unknown; data?: unknown; message?: unknown };

  if (typeof e.data === "object" && e.data !== null) {
    const body = e.data as ApiErrorBody;
    const source = body.errorSources?.find((item) => typeof item.message === "string" && item.message);
    if (typeof source?.message === "string") return source.message;
    if (typeof body.message === "string" && body.message) return body.message;
  }

  const status = String(e.status ?? "");
  if (byStatus[status]) return byStatus[status];
  if (Number(status) >= 500) return "The server had a problem. Try again shortly.";
  if (typeof e.message === "string") return e.message;
  return fallback;
};
