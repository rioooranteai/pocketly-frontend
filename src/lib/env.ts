import { z } from "zod";

/**
 * The dummy API's modules, one per backend area (src/mocks/handlers).
 * Each can be unplugged on its own once the backend serves it.
 */
export const MOCK_MODULES = [
  "auth",
  "transactions",
  "home",
  "plan",
  "bills",
  "assistant",
  "agent",
] as const;
export type MockModuleName = (typeof MOCK_MODULES)[number];

const envSchema = z.object({
  NEXT_PUBLIC_API_BASE_URL: z.url({
    message:
      "NEXT_PUBLIC_API_BASE_URL must be a full URL (e.g. http://localhost:8080)",
  }),
  // Dummy data from src/mocks (MSW) instead of the backend. Development
  // only — ignored in production builds.
  // - "enabled": everything is dummy, sign-in included.
  // - "data": sign-in and sign-up go to the real backend; every other
  //   request is dummy (for screens whose endpoints don't exist yet).
  // - "disabled": everything goes to the real backend.
  NEXT_PUBLIC_API_MOCKING: z
    .enum(["enabled", "data", "disabled"])
    .default("disabled"),
  // Modules unplugged while mocking is on, comma-separated (e.g.
  // "transactions,bills"): their requests go to the real backend.
  NEXT_PUBLIC_API_MOCKS_OFF: z
    .string()
    .default("")
    .transform((value) =>
      value
        .split(",")
        .map((name) => name.trim())
        .filter(Boolean)
    )
    .pipe(z.array(z.enum(MOCK_MODULES))),
});

const isProduction = process.env.NODE_ENV === "production";

// NEXT_PUBLIC_* vars are inlined at build time only when read as literal
// `process.env.X` expressions, so each one is listed explicitly here.
const parsed = envSchema.safeParse({
  NEXT_PUBLIC_API_BASE_URL:
    process.env.NEXT_PUBLIC_API_BASE_URL ??
    // Local dev/tests fall back to the default backend; production must
    // set it explicitly so a missing value fails the build, not users.
    (isProduction ? undefined : "http://localhost:8080"),
  NEXT_PUBLIC_API_MOCKING: process.env.NEXT_PUBLIC_API_MOCKING,
  NEXT_PUBLIC_API_MOCKS_OFF: process.env.NEXT_PUBLIC_API_MOCKS_OFF,
});

if (!parsed.success) {
  throw new Error(
    `Invalid environment variables:\n${z.prettifyError(parsed.error)}`
  );
}

export const env = parsed.data;

/** True when dummy data serves at least some requests (see above). */
export const isApiMocking = env.NEXT_PUBLIC_API_MOCKING !== "disabled";

/**
 * Modules that go to the real backend while mocking is on: the ones in
 * NEXT_PUBLIC_API_MOCKS_OFF, plus auth in "data" mode.
 */
export const unpluggedMocks: readonly MockModuleName[] = [
  ...new Set<MockModuleName>([
    ...env.NEXT_PUBLIC_API_MOCKS_OFF,
    ...(env.NEXT_PUBLIC_API_MOCKING === "data" ? (["auth"] as const) : []),
  ]),
];
