/**
 * One of Rencana's sections, a band of Rencana's one card (the page puts
 * the hairlines between them): its title row — the name, one
 * plain line on where it stands, the section's one action on the right —
 * and its content. `id` is the #hash a money map column or a link jumps to.
 */
export function PlanSection({
  id,
  title,
  summary,
  action,
  children,
}: {
  id: string;
  title: string;
  summary?: React.ReactNode;
  action?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      className="scroll-mt-4 p-5 @2xl/main:px-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <h2 id={`${id}-title`} className="text-[17px] font-semibold">
            {title}
          </h2>
          {summary && (
            <p className="mt-0.5 text-[13px] text-muted-foreground">
              {summary}
            </p>
          )}
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}

/** A section with nothing in it yet: what it is for, and how to start. */
export function PlanSectionEmpty({
  title,
  hint,
  action,
}: {
  title: string;
  hint: string;
  action: React.ReactNode;
}) {
  return (
    <div className="mt-4 flex flex-col items-center gap-3 rounded-2xl bg-background/70 px-6 py-10 text-center">
      <div>
        <p className="text-[15px] font-semibold">{title}</p>
        <p className="mt-1 text-sm text-muted-foreground">{hint}</p>
      </div>
      {action}
    </div>
  );
}
