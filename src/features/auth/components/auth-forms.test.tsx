import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { setupServer } from "msw/node";
import {
  afterAll,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";

import { LoginForm } from "@/features/auth/components/login-form";
import { RegisterForm } from "@/features/auth/components/register-form";
import { configureApiClient } from "@/lib/api-client";
import { renderWithIntl } from "@/lib/i18n/testing";
import { authHandlers } from "@/mocks/handlers";
import { apiClientSession } from "@/stores/api-client-session";
import { useAuthStore } from "@/stores/auth";

const push = vi.fn();
vi.mock("next/navigation", () => ({ useRouter: () => ({ push }) }));

// Sign-in and sign-up against the dummy auth API.
const server = setupServer(...authHandlers);
configureApiClient(apiClientSession);

beforeAll(() => server.listen({ onUnhandledRequest: "error" }));
afterAll(() => server.close());
beforeEach(() => {
  push.mockReset();
  useAuthStore.setState({ token: null, user: null });
});

function render(ui: React.ReactElement) {
  const client = new QueryClient({
    defaultOptions: { mutations: { retry: false } },
  });
  return renderWithIntl(
    <QueryClientProvider client={client}>{ui}</QueryClientProvider>
  );
}

describe("LoginForm", () => {
  it("checks the fields before asking the server", async () => {
    const user = userEvent.setup();
    render(<LoginForm />);
    await user.click(screen.getByRole("button", { name: "Masuk" }));

    expect(screen.getByText("Format email tidak valid.")).toBeInTheDocument();
    expect(screen.getByText("Password wajib diisi.")).toBeInTheDocument();
    expect(push).not.toHaveBeenCalled();
  });

  it("says so when the password is wrong, and stays", async () => {
    const user = userEvent.setup();
    render(<LoginForm />);
    await user.type(
      screen.getByPlaceholderText("Alamat email kamu"),
      "dewi@example.com"
    );
    await user.type(screen.getByPlaceholderText("Kata sandi kamu"), "salah");
    await user.click(screen.getByRole("button", { name: "Masuk" }));

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Email atau password salah."
    );
    expect(useAuthStore.getState().token).toBeNull();
    expect(push).not.toHaveBeenCalled();
  });

  it("keeps the session and opens Beranda", async () => {
    const user = userEvent.setup();
    render(<LoginForm />);
    await user.type(
      screen.getByPlaceholderText("Alamat email kamu"),
      "dewi@example.com"
    );
    await user.type(
      screen.getByPlaceholderText("Kata sandi kamu"),
      "rahasia123"
    );
    await user.click(screen.getByRole("button", { name: "Masuk" }));

    await vi.waitFor(() => expect(push).toHaveBeenCalledWith("/dashboard"));
    expect(useAuthStore.getState().token).toBeTruthy();
  });
});

describe("RegisterForm", () => {
  async function fill(confirm: string, email = "baru@example.com") {
    const user = userEvent.setup();
    render(<RegisterForm />);
    await user.type(screen.getByPlaceholderText("Nama lengkap kamu"), "Dewi");
    await user.type(screen.getByPlaceholderText("Alamat email kamu"), email);
    await user.type(
      screen.getByPlaceholderText(/^Kata sandi \(minimal/),
      "rahasia123"
    );
    await user.type(
      screen.getByPlaceholderText("Konfirmasi kata sandi"),
      confirm
    );
    await user.click(screen.getByRole("button", { name: "Daftar" }));
  }

  it("asks for the same password twice", async () => {
    await fill("rahasia124");
    expect(screen.getByText("Password tidak sama.")).toBeInTheDocument();
    expect(push).not.toHaveBeenCalled();
  });

  it("says so when the email is taken", async () => {
    await fill("rahasia123", "sudah@example.com");
    expect(await screen.findByRole("alert")).toBeInTheDocument();
    expect(push).not.toHaveBeenCalled();
  });

  it("signs the new account in and opens Beranda", async () => {
    await fill("rahasia123");
    await vi.waitFor(() => expect(push).toHaveBeenCalledWith("/dashboard"));
    expect(useAuthStore.getState().user?.name).toBe("Dewi");
  });
});
