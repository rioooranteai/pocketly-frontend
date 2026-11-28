import { Sidebar } from "@/components/shared/layout/sidebar/sidebar";
import { MobileNav } from "@/components/shared/layout/mobile-nav";
import { AuthGuard } from "@/components/shared/providers/auth-guard";
import { AgentReportDialog } from "@/features/agent/components/agent-report-dialog";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <AuthGuard>
      <div className="flex h-dvh flex-col gap-4 bg-background p-4 lg:flex-row">
        <MobileNav className="lg:hidden" />
        <Sidebar className="hidden lg:block" />
        {/* min-w-0: a flex child otherwise grows to its content's width,
            which is what pushes the page into horizontal scrolling.
            relative: absolutely positioned content (sr-only headings,
            popovers) is placed in main and scrolls and clips with it;
            otherwise it hangs off the page and the whole page scrolls
            past main's end. overscroll-contain: a scroll that reaches
            main's end stops there. */}
        <main className="relative min-h-0 min-w-0 flex-1 overflow-x-hidden overflow-y-auto overscroll-contain scrollbar-none">
          {children}
        </main>
      </div>
      {/* What Pocketly changed in the plan, on whichever page is open. */}
      <AgentReportDialog />
    </AuthGuard>
  );
}
