/** Bills and debts (Tagihan & utang). A write also refreshes the plan. */
export const billKeys = {
  all: ["bills"] as const,
  list: () => [...billKeys.all, "list"] as const,
};
