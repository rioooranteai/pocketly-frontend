import { useLocale, useTranslations } from "use-intl";

import { toLocalDate } from "@/lib/dates";
import { INTL_LOCALE } from "@/lib/i18n/config";
import { cn, formatCurrency } from "@/lib/utils";

export interface CashflowCycle {
  cycle_start: string;
  /** What came in. */
  in: number;
  /** Scheduled income still on its way: only the running cycle has any. */
  pending: number;
  /** What went out. */
  out: number;
  /** The cycle still running: its figures are so far, not final. */
  current?: boolean;
}

/** A round top for the scale, so its gridlines land on plain numbers. */
function niceMax(value: number): number {
  if (value <= 0) return 1;
  const magnitude = 10 ** Math.floor(Math.log10(value));
  const step = [1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10].find(
    (s) => s * magnitude >= value
  )!;
  return step * magnitude;
}

/**
 * Money in (coral) and out (ink) per cycle, as a pair of bars on one
 * scale, oldest first. The running cycle's income adds what is still on
 * its way as a dashed cap. Hovering or focusing a cycle lifts its column
 * and shows its figures; that text is also each column's accessible name.
 */
export function IncomeCashflowChart({ cycles }: { cycles: CashflowCycle[] }) {
  const t = useTranslations("plan.income.stats");
  const locale = useLocale();
  const money = (amount: number) => formatCurrency(amount, locale);
  const compact = new Intl.NumberFormat(INTL_LOCALE[locale as "id" | "en"], {
    notation: "compact",
    maximumFractionDigits: 1,
  });

  const max = niceMax(
    Math.max(...cycles.map((c) => Math.max(c.in + c.pending, c.out)))
  );
  const pct = (value: number) => `${(value / max) * 100}%`;
  const ticks = [max, max / 2];
  const date = (value: string, month: "short" | "long") =>
    toLocalDate(value).toLocaleDateString(INTL_LOCALE[locale as "id" | "en"], {
      month,
      ...(month === "long" && { year: "numeric" }),
    });

  return (
    <div className="mt-4 flex min-h-0 flex-1 flex-col">
      <div className="relative h-[200px] @5xl/main:h-auto @5xl/main:min-h-[200px] @5xl/main:flex-1">
        {/* Recessive scale: two gridlines and the baseline, the figures
            tucked under each line at the left. */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
        >
          {ticks.map((tick) => (
            <div
              key={tick}
              style={{ bottom: pct(tick) }}
              className="absolute inset-x-0 border-t border-dashed border-foreground/10"
            >
              <span className="absolute top-1 left-0 text-[10px] text-muted-foreground tabular-nums">
                {compact.format(tick)}
              </span>
            </div>
          ))}
          <div className="absolute inset-x-0 bottom-0 border-t border-foreground/15" />
        </div>

        <ol className="relative flex h-full items-end">
          {cycles.map((cycle, i) => {
            const net = cycle.in - cycle.out;
            const sign = net < 0 ? "minus" : "plus";
            return (
              <li
                key={cycle.cycle_start}
                className="group relative flex h-full min-w-0 flex-1 justify-center"
              >
                <button
                  type="button"
                  aria-label={t("cycleLabel", {
                    month: date(cycle.cycle_start, "long"),
                    in: money(cycle.in),
                    out: money(cycle.out),
                    sign,
                    net: money(Math.abs(net)),
                  })}
                  className="absolute inset-x-0.5 inset-y-0 cursor-default rounded-xl transition-colors group-hover:bg-foreground/[0.04] focus-visible:bg-foreground/[0.04] focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                />
                {/* The pair: 2px apart, round tops on the baseline. */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none relative flex h-full w-full max-w-11 items-end justify-center gap-0.5 px-1"
                >
                  <div className="flex h-full max-w-4 flex-1 flex-col justify-end gap-0.5">
                    {cycle.pending > 0 && (
                      <span
                        style={{ height: pct(cycle.pending) }}
                        className="rounded-t-[4px] border border-b-0 border-dashed border-primary"
                      />
                    )}
                    <span
                      style={{ height: pct(cycle.in) }}
                      className={cn(
                        "bg-primary",
                        cycle.pending > 0 ? "rounded-none" : "rounded-t-[4px]"
                      )}
                    />
                  </div>
                  <span
                    style={{ height: pct(cycle.out) }}
                    className="max-w-4 flex-1 rounded-t-[4px] bg-btn-dark"
                  />
                </div>

                {/* The cycle's figures, over its column; opens toward the
                    middle so it stays inside the tile. */}
                <div
                  aria-hidden="true"
                  className={cn(
                    "pointer-events-none invisible absolute top-1 z-10 w-max min-w-40 translate-y-1 rounded-2xl border border-border bg-card px-3.5 py-3 opacity-0 shadow-[0_12px_32px_rgba(0,0,0,0.12)] transition-[opacity,transform,visibility] duration-200 ease-out motion-reduce:transition-none",
                    "group-focus-within:visible group-focus-within:translate-y-0 group-focus-within:opacity-100",
                    "group-hover:visible group-hover:translate-y-0 group-hover:opacity-100",
                    i < cycles.length / 2 ? "left-0" : "right-0"
                  )}
                >
                  <p className="text-sm font-semibold capitalize">
                    {date(cycle.cycle_start, "long")}
                    {cycle.current && (
                      <span className="block text-xs font-normal text-muted-foreground normal-case">
                        {t("current")}
                      </span>
                    )}
                  </p>
                  <dl className="mt-2 grid grid-cols-[auto_auto] gap-x-4 gap-y-1 text-[13px] tabular-nums">
                    <dt className="flex items-center gap-1.5 text-muted-foreground">
                      <span className="h-2 w-2 rounded-[2px] bg-primary" />
                      {t("in")}
                    </dt>
                    <dd className="text-right font-medium">
                      {money(cycle.in)}
                    </dd>
                    <dt className="flex items-center gap-1.5 text-muted-foreground">
                      <span className="h-2 w-2 rounded-[2px] bg-btn-dark" />
                      {t("out")}
                    </dt>
                    <dd className="text-right font-medium">
                      {money(cycle.out)}
                    </dd>
                  </dl>
                  <p
                    className={cn(
                      "mt-2 border-t border-border pt-2 text-[13px] font-semibold tabular-nums",
                      net < 0
                        ? "text-status-stop-strong"
                        : "text-status-safe-strong"
                    )}
                  >
                    {t("net", { sign, amount: money(Math.abs(net)) })}
                  </p>
                </div>
              </li>
            );
          })}
        </ol>
      </div>

      <ol
        aria-hidden="true"
        className="mt-2 flex text-center text-[11px] text-muted-foreground"
      >
        {cycles.map((cycle) => (
          <li
            key={cycle.cycle_start}
            className={cn(
              "min-w-0 flex-1 truncate capitalize",
              cycle.current && "font-semibold text-foreground"
            )}
          >
            {date(cycle.cycle_start, "short")}
          </li>
        ))}
      </ol>
    </div>
  );
}
