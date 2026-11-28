import { Suspense } from "react";

import { WalletView } from "@/app/(app)/transactions/wallet-view";

/**
 * Dompet (still served at /transactions, so existing links keep working).
 * Suspense: WalletView reads the URL — the open tab (`?tab=`).
 */
export default function WalletPage() {
  return (
    <Suspense fallback={null}>
      <WalletView />
    </Suspense>
  );
}
