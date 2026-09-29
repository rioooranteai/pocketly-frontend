import { getInitials } from "@/lib/utils";
import { useAuthStore } from "@/stores/auth";

export const AVATAR_CLASS =
  "flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-sm font-semibold text-white";

/** The signed-in user's initials — decorative; the name is shown elsewhere. */
export function SidebarAvatar() {
  const name = useAuthStore((s) => s.user?.name);

  return (
    <div aria-hidden="true" className={AVATAR_CLASS}>
      {getInitials(name)}
    </div>
  );
}
