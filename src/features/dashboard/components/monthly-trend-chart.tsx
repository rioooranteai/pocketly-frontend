"use client";

import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useLocale, useTranslations } from "use-intl";

import {
  ChartTooltipBox,
  DashboardCard,
} from "@/features/dashboard/components/dashboard-card";
import { formatMonthLong, formatMonthShort } from "@/features/dashboard/utils";
import { formatCompactCurrency, formatCurrency } from "@/lib/utils";
import type { MonthlyTotal } from "@/types/api";

interface TrendRow {
  label: string;
  month: string;
  total: number;
  isCurrent: boolean;
}

const AXIS_TICK = { fill: "var(--muted-foreground)", fontSize: 12 };

/** Row 2, left — the long view: 12 months of spending as one line. */
export function MonthlyTrendChart({ trend }: { trend: MonthlyTotal[] }) {
  const t = useTranslations("dashboard.trend");
  const locale = useLocale();
  const rows: TrendRow[] = trend.map((m, i) => ({
    label: formatMonthShort(m.month, locale),
    month: m.month,
    total: m.total,
    isCurrent: i === trend.length - 1,
  }));
  // Average of complete months only — the current one is still running.
  const complete = rows.filter((r) => !r.isCurrent);
  const average =
    complete.reduce((acc, r) => acc + r.total, 0) / (complete.length || 1);

  return (
    <DashboardCard
      title={t("title")}
      description={t("description")}
      className="lg:col-span-8"
      action={
        <div className="text-right">
          <p className="text-xs text-muted-foreground">
            {t("averagePerMonth")}
          </p>
          <p className="text-sm font-semibold text-foreground">
            {formatCompactCurrency(average, locale)}
          </p>
        </div>
      }
    >
      <div className="h-64 w-full" aria-hidden="true">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart
            data={rows}
            margin={{ top: 8, right: 8, bottom: 0, left: 0 }}
          >
            <CartesianGrid vertical={false} stroke="var(--border)" />
            <XAxis
              dataKey="label"
              tickLine={false}
              axisLine={false}
              tick={AXIS_TICK}
              dy={6}
            />
            <YAxis
              width={72}
              tickLine={false}
              axisLine={false}
              tick={AXIS_TICK}
              tickFormatter={(value: number) =>
                formatCompactCurrency(value, locale)
              }
            />
            <Tooltip
              cursor={{ stroke: "var(--muted-foreground)", strokeWidth: 1 }}
              content={({ active, payload }) => {
                if (!active || !payload?.length) return null;
                const row = payload[0].payload as TrendRow;
                return (
                  <ChartTooltipBox
                    title={formatMonthLong(row.month, locale)}
                    value={formatCurrency(row.total, locale)}
                    detail={row.isCurrent ? t("inProgress") : undefined}
                  />
                );
              }}
            />
            <Area
              type="monotone"
              dataKey="total"
              stroke="var(--primary)"
              strokeWidth={2}
              fill="var(--primary)"
              fillOpacity={0.1}
              dot={false}
              activeDot={{
                r: 5,
                fill: "var(--primary)",
                stroke: "var(--card)",
                strokeWidth: 2,
              }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      <table className="sr-only">
        <caption>{t("tableCaption")}</caption>
        <tbody>
          {rows.map((r) => (
            <tr key={r.month}>
              <th scope="row">{formatMonthLong(r.month, locale)}</th>
              <td>{formatCurrency(r.total, locale)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </DashboardCard>
  );
}
