import { Suspense } from "react";
import { Outlet, useLocation } from "react-router-dom";
import Header from "../components/Header";
import BottomNav from "../components/BottomNav";
import { Spinner } from "../components/ui";

const FEED_PATHS = [/^\/$/, /^\/watch\//];

export default function AppLayout() {
  const { pathname } = useLocation();
  const isFeed = FEED_PATHS.some((re) => re.test(pathname));

  return (
    <div className="min-h-screen bg-ink">
      <Header overlay={isFeed} />
      <main className={isFeed ? "" : "pt-16 pb-24 md:pb-10"}>
        <Suspense
          fallback={
            <div className="flex h-[60vh] items-center justify-center">
              <Spinner />
            </div>
          }
        >
          <Outlet />
        </Suspense>
      </main>
      <BottomNav />
    </div>
  );
}
