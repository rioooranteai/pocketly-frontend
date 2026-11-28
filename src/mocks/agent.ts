import { toRfc3339 } from "@/lib/utils";
import type { AgentReport } from "@/types/api";

/**
 * Dummy agent reports for the proposed `GET /agent/reports`. Seeded on
 * purpose: the screens are built before the backend's agent exists. The
 * names match the plan mock (Liburan Bali, Jaket denim), so the reports
 * read like the rest of the app. Read state is kept in sessionStorage,
 * like the mock database: a reload doesn't bring a read report back, a
 * new tab (or `pocketlyMock.reset()`) does. Reports the agent adds after
 * a conversation live in memory only.
 */

const STORAGE_KEY = "pocketly_mock_agent_read";

/** Older reports start read: they are history, not news. */
const SEEDED_READ = ["report-electricity", "report-payday"];

function load(): Set<string> {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    if (raw) return new Set(JSON.parse(raw) as string[]);
  } catch {
    // No storage (tests run in node) or corrupt: start from the seed.
  }
  return new Set(SEEDED_READ);
}

const read = load();
const added: Omit<AgentReport, "read">[] = [];

function persist() {
  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify([...read]));
  } catch {
    // Non-fatal: a read report just shows again after a reload.
  }
}

function seed(now: Date): Omit<AgentReport, "read">[] {
  const ago = (minutes: number) =>
    toRfc3339(new Date(now.getTime() - minutes * 60_000));
  const day = 24 * 60;
  return [
    {
      id: "report-futsal-shoes",
      created_at: ago(2),
      trigger: {
        kind: "expense",
        name: "Sepatu futsal",
        amount: 380_000,
        occurred_at: ago(3),
      },
      changes: [
        { kind: "status", from: "safe", to: "warning" },
        { kind: "daily_limit", from: 142_000, to: 118_000 },
        {
          kind: "savings_deposit",
          target: "Liburan Bali",
          from: 400_000,
          to: 250_000,
        },
        {
          kind: "wishlist_verdict",
          item: "Jaket denim",
          from: "warning",
          to: "stop",
        },
      ],
      reason:
        "Sepatu futsal tadi setara hampir tiga hari jatah. Supaya tagihan listrik tanggal 20 tetap aman, setoran Liburan Bali bulan ini kukurangi Rp150.000 dan jaket denim kutunda dulu. Kalau sepatu itu memang kebutuhan, misalnya untuk turnamen, ceritakan saja. Nanti rencananya kususun ulang.",
    },
    {
      id: "report-electricity",
      created_at: ago(2 * day),
      trigger: {
        kind: "bill_paid",
        name: "Listrik PLN",
        amount: 412_000,
        occurred_at: ago(2 * day + 5),
      },
      changes: [{ kind: "daily_limit", from: 148_000, to: 142_000 }],
      reason:
        "Tagihan listrik bulan ini Rp37.000 lebih mahal dari rencana. Selisihnya kuambil dari uang harian, jadi jatah harianmu turun sedikit. Tabungan tidak kusentuh.",
    },
    {
      id: "report-payday",
      created_at: ago(9 * day),
      trigger: {
        kind: "payday",
        name: "Gaji",
        amount: 6_500_000,
        occurred_at: ago(9 * day + 10),
      },
      changes: [
        {
          kind: "savings_balance",
          target: "Dana darurat",
          from: 970_000,
          to: 1_200_000,
        },
        {
          kind: "savings_deposit",
          target: "Dana darurat",
          from: 0,
          to: 300_000,
        },
        { kind: "daily_limit", from: 0, to: 148_000 },
      ],
      reason:
        "Gaji sudah masuk. Sisa bulan lalu Rp230.000 langsung kumasukkan ke dana darurat. Tagihan dan cicilan kusisihkan dulu, lalu setoran dana darurat Rp300.000 karena isinya baru 0,4 bulan pengeluaran. Sisanya kubagi rata sampai gajian berikutnya.",
    },
  ];
}

/** Every report this cycle, newest first. */
export function agentReportsMock(now = new Date()): AgentReport[] {
  return [...added, ...seed(now)]
    .sort((a, b) => b.created_at.localeCompare(a.created_at))
    .map((report) => ({ ...report, read: read.has(report.id) }));
}

/** The agent re-planned (after a conversation): a new, unread report. */
export function addAgentReportMock(report: Omit<AgentReport, "id" | "read">) {
  added.push({ ...report, id: `report-added-${added.length + 1}` });
}

export function markAgentReportsReadMock(ids: string[]) {
  ids.forEach((id) => read.add(id));
  persist();
}

export function resetAgentMock() {
  read.clear();
  SEEDED_READ.forEach((id) => read.add(id));
  added.length = 0;
  persist();
}
