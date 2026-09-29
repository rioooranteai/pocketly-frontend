import { NotFoundScreen } from "@/components/shared/feedback/not-found-screen";

/**
 * 404 for unmatched URLs. Sits outside the (app) group because it can't
 * know whether the visitor is signed in; the dashboard link lets AuthGuard
 * send signed-out visitors on to /login.
 */
export default function NotFound() {
  return <NotFoundScreen />;
}
