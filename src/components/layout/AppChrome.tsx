import { Suspense } from "react";
import { MobileNav } from "@/components/layout/MobileNav";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { getSessionAccount } from "@/server/session";

export function AppChrome({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Suspense fallback={<SiteHeader nickname={null} />}>
        <SignedInHeader />
      </Suspense>
      <main className="flex-1 py-8 sm:py-10">{children}</main>
      <SiteFooter />
      <Suspense fallback={<MobileNav signedIn={false} />}>
        <SignedInMobileNav />
      </Suspense>
    </>
  );
}

async function SignedInHeader() {
  const session = await getSessionAccount();
  return <SiteHeader nickname={session?.nickname ?? null} />;
}

async function SignedInMobileNav() {
  const session = await getSessionAccount();
  return <MobileNav signedIn={Boolean(session)} />;
}
