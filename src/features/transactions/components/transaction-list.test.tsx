import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { TransactionList } from "@/features/transactions/components/transaction-list";
import type { DayGroup } from "@/features/transactions/list-utils";
import type { TransactionResponse } from "@/types/api";
import { renderWithIntl } from "@/lib/i18n/testing";

const coffee: TransactionResponse = {
  id: "tx-1",
  description: "Kopi susu",
  category: "food",
  total_amount: 25000,
  date: "2026-09-24T08:00:00",
  items: [{ name: "Kopi susu", quantity: 1, price: 25000 }],
};

const groups: DayGroup[] = [
  {
    key: "2026-09-24",
    label: "Hari ini",
    total: 25000,
    transactions: [coffee],
  },
];

function renderList(overrides: Partial<Parameters<typeof TransactionList>[0]>) {
  const props = {
    groups: [],
    isLoading: false,
    isError: false,
    onRetry: vi.fn(),
    onSelect: vi.fn(),
    monthLabel: "September 2026",
    isFiltered: false,
    pagination: {
      page: 1,
      totalPages: 1,
      from: 1,
      to: 1,
      total: 1,
      onPageChange: vi.fn(),
    },
    ...overrides,
  };
  renderWithIntl(<TransactionList {...props} />);
  return props;
}

describe("TransactionList", () => {
  it("shows a skeleton while loading", () => {
    renderList({ isLoading: true });
    expect(screen.getByLabelText("Memuat transaksi")).toBeInTheDocument();
  });

  it("offers a retry when loading failed", async () => {
    const user = userEvent.setup();
    const { onRetry } = renderList({ isError: true });

    expect(screen.getByRole("alert")).toHaveTextContent(
      "Gagal memuat transaksi"
    );
    await user.click(screen.getByRole("button", { name: /coba lagi/i }));
    expect(onRetry).toHaveBeenCalledOnce();
  });

  it("says the month is empty, without its own add buttons", () => {
    renderList({});

    expect(
      screen.getByText("Belum ada transaksi di September 2026")
    ).toBeInTheDocument();
    // Adding lives in the page header / mobile FAB, not in the list.
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });

  it("says nothing matched when a filter is active", () => {
    renderList({ isFiltered: true });
    expect(
      screen.getByText("Tidak ada transaksi yang cocok")
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: /tambah manual/i })
    ).not.toBeInTheDocument();
  });

  it("lists transactions grouped by day and opens one on click", async () => {
    const user = userEvent.setup();
    const { onSelect } = renderList({ groups });

    expect(
      screen.getByRole("heading", { name: /hari ini/i })
    ).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /kopi susu/i }));
    expect(onSelect).toHaveBeenCalledWith(coffee);
    expect(screen.getByText(/menampilkan 1–1 dari 1/i)).toBeInTheDocument();
  });
});
