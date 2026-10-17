"use client";

import { useId, useState, type FormEvent } from "react";
import { useLocale, useTranslations } from "use-intl";

import { Select } from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  AddButton,
  FIELD,
  FormFooter,
  ImpactNote,
  LABEL,
  MoneyField,
  Segmented,
  strong,
} from "@/features/plan/components/form-parts";
import { useAddBill } from "@/features/plan/hooks/use-bills";
import {
  dailyLimitAfter,
  formatMonth,
  monthFromNow,
} from "@/features/plan/utils";
import { cn, formatCurrency, toDateInputValue } from "@/lib/utils";
import type { CreateBillRequest, PlanAllocation } from "@/types/api";

type Kind = CreateBillRequest["kind"];
const TIMES = Array.from({ length: 36 }, (_, i) => i + 1);

/** "Tambah tagihan": the section's add button and its modal. */
export function AddBillDialog({
  allocation,
  daysToPayday,
}: {
  allocation: PlanAllocation;
  daysToPayday: number;
}) {
  const t = useTranslations("plan.bills");
  const add = useAddBill();
  const [open, setOpen] = useState(false);

  function onOpenChange(next: boolean) {
    setOpen(next);
    if (!next) add.reset();
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogTrigger asChild>
        <AddButton label={t("add")} />
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t("form.title")}</DialogTitle>
          <DialogDescription>{t("form.description")}</DialogDescription>
        </DialogHeader>
        <div className="mt-4">
          {open && (
            <BillForm
              allocation={allocation}
              daysToPayday={daysToPayday}
              isPending={add.isPending}
              isError={add.isError}
              onSubmit={(data) =>
                add.mutate(data, { onSuccess: () => onOpenChange(false) })
              }
              onCancel={() => onOpenChange(false)}
            />
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}

/**
 * Three kinds in plain words — every month, just once, or a debt paid in
 * parts — and only the questions each one needs. A debt also says how
 * much is owed in all and when it ends.
 */
function BillForm({
  allocation,
  daysToPayday,
  isPending,
  isError,
  onSubmit,
  onCancel,
}: {
  allocation: PlanAllocation;
  daysToPayday: number;
  isPending: boolean;
  isError: boolean;
  onSubmit: (data: CreateBillRequest) => void;
  onCancel: () => void;
}) {
  const t = useTranslations("plan.bills.form");
  const locale = useLocale();
  const ids = { name: useId(), amount: useId(), due: useId(), times: useId() };
  const [kind, setKind] = useState<Kind>("monthly");
  const [name, setName] = useState("");
  const [amount, setAmount] = useState("");
  const [due, setDue] = useState(toDateInputValue());
  const [times, setTimes] = useState("6");

  const value = Number(amount);
  const debt = kind === "debt";
  const valid = name.trim() !== "" && value > 0 && due !== "";
  const money = (n: number) => formatCurrency(n, locale);
  const after = dailyLimitAfter(
    Math.max(0, allocation.free),
    value,
    daysToPayday
  );

  function submit(e: FormEvent) {
    e.preventDefault();
    if (!valid || isPending) return;
    onSubmit({
      kind,
      name: name.trim(),
      amount: value,
      due_date: due,
      ...(debt ? { times_left: Number(times) } : {}),
    });
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-3.5">
      <div>
        <Segmented
          label={t("kind")}
          value={kind}
          onChange={setKind}
          options={(["monthly", "once", "debt"] as const).map((k) => ({
            value: k,
            label: t(`kinds.${k}`),
          }))}
        />
        <p className="mt-1.5 text-xs text-muted-foreground">
          {t(`hints.${kind}`)}
        </p>
      </div>

      <div>
        <label htmlFor={ids.name} className={LABEL}>
          {t("name")}
        </label>
        <input
          id={ids.name}
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder={t(`placeholders.${kind}`)}
          className={FIELD}
        />
      </div>

      <MoneyField
        id={ids.amount}
        label={t(kind === "once" ? "amount" : "perMonth")}
        value={amount}
        onChange={setAmount}
      />

      <div className={cn(debt && "grid grid-cols-2 gap-3")}>
        <div>
          <label htmlFor={ids.due} className={LABEL}>
            {t("due")}
          </label>
          <input
            id={ids.due}
            type="date"
            value={due}
            onChange={(e) => setDue(e.target.value)}
            className={FIELD}
          />
        </div>
        {debt && (
          <div>
            <label htmlFor={ids.times} className={LABEL}>
              {t("timesLeft")}
            </label>
            <Select
              id={ids.times}
              value={times}
              onChange={setTimes}
              options={TIMES.map((n) => ({
                value: String(n),
                label: t("timesOption", { count: n }),
              }))}
              className="mt-1.5"
            />
          </div>
        )}
      </div>

      {value > 0 && (
        <ImpactNote tight={after === 0}>
          {debt && (
            <p>
              {t.rich("impact.debt", {
                total: money(value * Number(times)),
                month: formatMonth(
                  monthFromNow(Number(times) - 1, new Date(due)),
                  locale
                ),
                b: strong,
              })}
            </p>
          )}
          <p>
            {t.rich("impact.daily", {
              after: money(after),
              now: money(allocation.daily_limit),
              b: strong,
            })}
          </p>
        </ImpactNote>
      )}

      <FormFooter
        canSubmit={valid}
        isPending={isPending}
        isError={isError}
        onCancel={onCancel}
      />
    </form>
  );
}
