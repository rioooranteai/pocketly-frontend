import { BillRow } from "@/features/plan/components/bills/bill-row";
import { cn } from "@/lib/utils";
import type { Bill } from "@/types/api";

/** A titled group of bills; renders nothing when the group is empty. */
export function BillGroup({
  title,
  bills,
  tone,
}: {
  title: string;
  bills: Bill[];
  tone?: "late";
}) {
  if (bills.length === 0) return null;
  return (
    <section className="mt-5">
      <h2
        className={cn(
          "text-xs font-bold tracking-wider uppercase",
          tone === "late" ? "text-status-stop-strong" : "text-muted-foreground"
        )}
      >
        {title}
      </h2>
      <ul className="mt-2 flex flex-col gap-1">
        {bills.map((bill) => (
          <BillRow key={bill.id} bill={bill} />
        ))}
      </ul>
    </section>
  );
}
