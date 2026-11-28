import { DEFAULT_LOCALE, type Locale } from "@/lib/i18n/config";
import type { Messages } from "@/lib/i18n/messages/id";
import { getTranslator } from "@/lib/i18n/translator";

/**
 * What every failed request throws (see lib/api-client.ts). Lives here, apart
 * from the HTTP client, so the UI can handle errors without importing it.
 */
export class ApiError extends Error {
  status: number;
  details?: unknown;
  /** The backend's raw `error` string, for matching specific failures. */
  serverMessage?: string;
  /** Seconds to wait before retrying, from a 429's `Retry-After`. */
  retryAfter?: number;

  constructor(
    status: number,
    message: string,
    details?: unknown,
    extra: { serverMessage?: string; retryAfter?: number } = {}
  ) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.details = details;
    this.serverMessage = extra.serverMessage;
    this.retryAfter = extra.retryAfter;
  }
}

/**
 * User-facing message for any thrown error: the backend's message for an
 * ApiError, otherwise the caller's fallback (unexpected/non-API errors).
 */
export function getErrorMessage(error: unknown, fallback: string): string {
  return error instanceof ApiError ? error.message : fallback;
}

/**
 * Turns the backend's (English) error strings into what the UI shows, in
 * the user's language.
 * Messages and status codes follow the backend's docs/api-contract.md;
 * anything not listed passes through unchanged.
 */

/** Backend error string → message key in the `apiErrors` catalog. */
const EXACT_MESSAGES = {
  "invalid email or password": "invalidCredentials",
  "email already registered": "emailTaken",
  "invalid email format": "invalidEmail",
  "name must not be empty": "nameRequired",
  "description must not be empty": "descriptionRequired",
  "invalid request body": "invalidBody",
  "transaction total is too large": "totalTooLarge",
  "request body too large": "bodyTooLarge",
  "Transaction not found": "transactionNotFound",
  "Missing or invalid file field 'receipt'": "receiptMissing",
  "image data is empty": "imageEmpty",
  "image size exceeds maximum allowed limit": "imageTooLarge",
  "receipt image too large": "imageTooLarge",
  "Failed to process receipt image": "receiptFailed",
} as const satisfies Record<string, keyof Messages["apiErrors"]>;

/** Every 422 from /transactions/scan starts with this. */
export const RECEIPT_UNREADABLE_PREFIX =
  "receipt could not be read as a valid transaction:";

const ITEM_ERROR = /^item (\d+): /;

function isKnownMessage(
  message: string
): message is keyof typeof EXACT_MESSAGES {
  return Object.hasOwn(EXACT_MESSAGES, message);
}

export function toUserMessage(
  status: number,
  serverMessage: string | undefined,
  retryAfterSeconds?: number,
  locale: Locale = DEFAULT_LOCALE
): string {
  const t = getTranslator(locale);

  if (status === 429) {
    return retryAfterSeconds
      ? t("apiErrors.rateLimitedFor", { seconds: retryAfterSeconds })
      : t("apiErrors.rateLimited");
  }

  if (serverMessage) {
    if (serverMessage.startsWith(RECEIPT_UNREADABLE_PREFIX)) {
      return t("apiErrors.receiptUnreadable");
    }

    if (isKnownMessage(serverMessage)) {
      return t(`apiErrors.${EXACT_MESSAGES[serverMessage]}`);
    }

    const item = ITEM_ERROR.exec(serverMessage);
    if (item) return t("apiErrors.invalidItem", { index: item[1] });
  }

  // Wrong login credentials were matched above; any other 401 is a
  // missing, malformed or expired token.
  if (status === 401) return t("apiErrors.sessionExpired");

  if (status >= 500) return t("apiErrors.serverError");

  return (
    serverMessage ?? t("apiErrors.requestFailed", { status: String(status) })
  );
}

/** `Retry-After` in seconds (the API always sends delta-seconds). */
export function parseRetryAfter(header: string | null): number | undefined {
  if (!header) return undefined;
  const seconds = Number(header);
  return Number.isFinite(seconds) && seconds >= 0
    ? Math.ceil(seconds)
    : undefined;
}
