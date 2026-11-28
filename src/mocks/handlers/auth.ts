import { HttpResponse, delay, http } from "msw";
import type { AuthLoginRequest, AuthRegisterRequest } from "@/types/api";
import { api, fail } from "@/mocks/handlers/shared";

// The mock API accepts any credentials except the password "salah".
const MOCK_TOKEN = "mock-token";

/** Auth responses are NOT wrapped in `data`. */
function authResponse(name: string, email: string, status = 200) {
  return HttpResponse.json(
    { name: name.trim(), email: email.trim().toLowerCase(), token: MOCK_TOKEN },
    { status }
  );
}

/** Sign-in and sign-up. Left out in "data" mode, so they reach the backend. */
export const authHandlers = [
  http.post(api("/login"), async ({ request }) => {
    await delay(400);
    const { email, password } = (await request.json()) as AuthLoginRequest;
    if (!email) return fail(400, "email is required");
    if (password === "salah") return fail(401, "invalid email or password");
    const name = email.split("@")[0].replace(/[._-]+/g, " ");
    return authResponse(
      name.replace(/\b\w/g, (c) => c.toUpperCase()),
      email
    );
  }),

  http.post(api("/register"), async ({ request }) => {
    await delay(400);
    const { name, email } = (await request.json()) as AuthRegisterRequest;
    if (!name?.trim()) return fail(400, "name must not be empty");
    if (email.trim().toLowerCase().startsWith("sudah@")) {
      return fail(409, "email already registered");
    }
    return authResponse(name, email, 201);
  }),
];
