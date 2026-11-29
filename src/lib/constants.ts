import { env } from "@/lib/env";

/** Product name for the wordmark; never translated. */
export const APP_NAME = "Pocketly";

/**
 * API Configuration
 */
// Every endpoint lives under this versioned prefix; feature APIs only
// pass the path after it (e.g. "/transactions").
export const API_VERSION_PATH = "/api/v1";
export const API_BASE_URL = `${env.NEXT_PUBLIC_API_BASE_URL.replace(/\/+$/, "")}${API_VERSION_PATH}`;
export const API_TIMEOUT = 30000; // 30 seconds
// The backend gives OpenAI Vision up to 25s per scan; the API contract
// asks the client to wait at least 30s, so leave headroom above that.
export const SCAN_TIMEOUT = 40000; // 40 seconds

/**
 * Routes
 */
export const ROUTES = {
  AUTH: {
    LOGIN: "/login",
    REGISTER: "/register",
  },
  DASHBOARD: "/dashboard",
  PROFILE: "/profile",
  TRANSACTIONS: {
    LIST: "/transactions",
  },
  CHATBOT: "/chatbot",
  REPORTS: "/reports",
  SETTINGS: "/settings",
  PLAN: "/plan",
} as const;

/** A report card's element id on Laporan: link to it as `/reports#…`. */
export const reportAnchor = (reportId: string) => `report-card-${reportId}`;

/** Asisten, opened on one past conversation from its history. */
export const conversationHref = (conversationId: string) =>
  `${ROUTES.CHATBOT}?conversation=${encodeURIComponent(conversationId)}`;

/**
 * Storage Keys
 */
export const STORAGE_KEYS = {
  AUTH_STORE: "pocketly_auth",
  LOCALE: "pocketly_locale",
  // Old key where the whole auth store used to live — removed on startup.
  LEGACY_AUTH_TOKEN: "pocketly_token",
} as const;

/**
 * Session marker cookie — mirrors "has a token" from the auth store so
 * src/proxy.ts (which can't read localStorage) can redirect optimistically.
 * Holds no secret; the token itself stays in localStorage.
 */
export const SESSION_COOKIE = {
  NAME: "pocketly_session",
  MAX_AGE: 60 * 60 * 24 * 30, // 30 days
} as const;

/**
 * Transaction categories — the closed set the backend assigns (API
 * contract §3). "others" is a confident "none of the above";
 * "uncategorized" means the AI couldn't decide.
 */
export const TRANSACTION_CATEGORIES = [
  "food",
  "transportation",
  "shopping",
  "bills",
  "entertainment",
  "health",
  "others",
  "uncategorized",
] as const;

/**
 * Form Validation Rules
 */
export const VALIDATION = {
  EMAIL: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  NAME_MAX_LENGTH: 100,
  EMAIL_MAX_LENGTH: 254,
  PASSWORD_MIN_LENGTH: 8,
  PASSWORD_MAX_LENGTH: 128,
  // Receipt upload limit on POST /transactions/scan.
  MAX_FILE_SIZE: 5 * 1024 * 1024, // 5MB
} as const;

/**
 * Rencana's sections, as #hash ids: a money map column, or a link from
 * Beranda, jumps to one.
 */
export const ALLOCATION_SECTIONS = {
  rebalance: "plan-rebalance",
  income: "plan-income",
  bills: "plan-bills",
  savings: "plan-savings",
  wishlist: "plan-wishlist",
} as const;
