import { Suspense } from "react";

import { HomeView } from "@/features/home/components/home-view";

/**
 * Beranda. Still served at /dashboard so existing links and the sign-in
 * redirect keep working.
 *
 * Suspense: HomeView reads the URL for its dummy-data state preview.
 */
export default function HomePage() {
  return (
    <Suspense fallback={null}>
      <HomeView />
    </Suspense>
  );
}
