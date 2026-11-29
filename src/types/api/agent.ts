/** Agent reports: what Pocketly changed in the plan, and why. */

import type { FinancialStatus } from "@/types/api/common";

// PROPOSED, mock only.
// Pocketly runs the plan on its own: whenever something happens to the
// money it re-checks the plan, changes what needs changing, and reports
// back. The user is never asked to approve or undo — they read what
// changed and, if their reality is different, talk it through with
// Asisten, which adjusts the plan again.

/**
 * What set the agent off: something that moved money, or what the user
 * told Asisten about their reality (the agent re-plans from that too).
 */
export type AgentTrigger =
  | {
      kind: "expense" | "income" | "bill_paid" | "payday";
      /** The user's own wording, e.g. "Sepatu futsal". Not translated. */
      name: string;
      amount: number;
      /** RFC 3339 */
      occurred_at: string;
    }
  | {
      kind: "conversation";
      /** RFC 3339 */
      occurred_at: string;
      /** The Asisten conversation that led to it, when it was kept. */
      conversation_id?: string;
    };

/** One thing the agent changed, as facts; the catalog words it. */
export type AgentChange =
  | { kind: "status"; from: FinancialStatus; to: FinancialStatus }
  | {
      /** What a fund holds, e.g. last cycle's leftover put into it. */
      kind: "savings_balance";
      /** The user's own wording. */
      target: string;
      from: number;
      to: number;
    }
  | { kind: "daily_limit"; from: number; to: number }
  | {
      kind: "wishlist_verdict";
      /** The user's own wording. */
      item: string;
      from: FinancialStatus;
      to: FinancialStatus;
    }
  | {
      kind: "savings_deposit";
      /** The user's own wording. */
      target: string;
      from: number;
      to: number;
    };

export interface AgentReport {
  id: string;
  /** RFC 3339 */
  created_at: string;
  trigger: AgentTrigger;
  changes: AgentChange[];
  /** Why, written by the agent in the user's language. */
  reason: string;
  read: boolean;
}

/**
 * `GET /agent/reports` — this cycle's reports, newest first. Unread ones
 * open as a modal; all of them stay readable on Laporan. The agent only
 * reports a meaningful change (status, a wishlist verdict, a savings
 * deposit); smaller ones are applied without a report.
 */
export interface AgentReportsResponse {
  reports: AgentReport[];
}

/** `POST /agent/reports/read` */
export interface MarkAgentReportsReadRequest {
  ids: string[];
}
