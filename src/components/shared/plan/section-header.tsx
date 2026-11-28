/**
 * A section's title row in Alokasi: the name, one plain line on where it
 * stands, and the section's one action on the right.
 */
export function SectionHeader({
  id,
  title,
  summary,
  action,
}: {
  /** The heading's id, for the section's aria-labelledby. */
  id: string;
  title: string;
  summary?: React.ReactNode;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div className="min-w-0">
        <h2 id={id} className="text-[17px] font-semibold">
          {title}
        </h2>
        {summary && (
          <p className="mt-0.5 text-[13px] text-muted-foreground">{summary}</p>
        )}
      </div>
      {action}
    </div>
  );
}
