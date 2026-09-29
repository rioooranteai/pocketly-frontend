import { getInitials } from "@/lib/utils";
import { useAuthStore } from "@/stores/auth";

/**
 * The signed-in user's initials at the foot of the rail. Decorative for
 * screen readers; the full name shows on hover.
 */
export function SidebarAvatar() {
  const name = useAuthStore((s) => s.user?.name);

  return (
    <div
      aria-hidden="true"
      title={name}
      className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-sm font-semibold text-white"
    >
      {getInitials(name)}
    </div>
  );
}
