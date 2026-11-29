import { getInitials } from "@/lib/utils";
import { useAuthStore } from "@/stores/auth";

/** The signed-in user on the right of the top bar: avatar, name, email. */
export function TopBarUser() {
  const user = useAuthStore((s) => s.user);
  if (!user) return null;

  return (
    <div className="hidden shrink-0 items-center gap-3 @2xl/main:flex">
      <div
        aria-hidden="true"
        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-semibold text-primary-foreground"
      >
        {getInitials(user.name)}
      </div>
      <div className="min-w-0 leading-tight">
        <p className="truncate text-sm font-semibold text-foreground">
          {user.name}
        </p>
        {/* normal-case: emails keep their exact casing (see the trial
            capitalize rule in globals.css). */}
        <p className="truncate text-xs text-muted-foreground normal-case">
          {user.email}
        </p>
      </div>
    </div>
  );
}
