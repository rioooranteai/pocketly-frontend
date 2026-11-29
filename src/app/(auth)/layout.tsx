import { PocketlyMark } from "@/components/shared/brand/pocketly-mark";
import { LanguageSwitcher } from "@/components/shared/i18n/language-switcher";
import { AuthVisualPanel } from "@/features/auth/components/auth-visual-panel";
import { APP_NAME } from "@/lib/constants";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex h-screen gap-4 bg-background p-4">
      {/* Left — form panel */}
      <div className="flex flex-1 flex-col overflow-y-auto scrollbar-none rounded-3xl bg-card p-8">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground">
              <PocketlyMark size={29} />
            </div>
            <span className="text-2xl font-bold text-foreground">
              {APP_NAME}
            </span>
          </div>
          <LanguageSwitcher />
        </div>

        <div className="flex flex-1 items-center justify-center">
          <div className="auth-form-enter w-full max-w-sm">{children}</div>
        </div>
      </div>

      {/* Right — crossfade image */}
      <AuthVisualPanel />
    </div>
  );
}
