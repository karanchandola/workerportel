"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useUser } from "@clerk/nextjs";

export default function OnboardingGate() {
  const { isLoaded, isSignedIn } = useUser();
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    const run = async () => {
      if (!isLoaded || !isSignedIn) return;
      if (pathname.startsWith("/api")) return;
      if (pathname.startsWith("/onboarding")) return;
      if (pathname.startsWith("/sign-in") || pathname.startsWith("/sign-up")) return;

      const res = await fetch("/api/me", { cache: "no-store" });
      if (!res.ok) return;
      const data = await res.json();
      if (!data?.account) {
        router.replace("/onboarding");
      }
    };

    void run();
  }, [isLoaded, isSignedIn, pathname, router]);

  return null;
}
