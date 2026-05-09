"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { SignInButton, SignUpButton, UserButton, useUser } from "@clerk/nextjs";

type Role = "user" | "worker" | "admin" | null;
type AccountInfo = { role: Role; email?: string | null };

const ADMIN_EMAIL = "chandolam111@gmail.com";

const Navbar: React.FC = () => {
  const pathname = usePathname();
  const { isSignedIn } = useUser();
  const { setTheme } = useTheme();
  const [accountInfo, setAccountInfo] = useState<AccountInfo>({ role: null, email: null });

  useEffect(() => {
    if (!isSignedIn) {
      setAccountInfo({ role: null, email: null });
      return;
    }

    let isMounted = true;
    void (async () => {
      try {
        const res = await fetch("/api/me", { cache: "no-store" });
        const data = await res.json();
        if (isMounted) {
          setAccountInfo({
            role: (data?.account?.role || null) as Role,
            email: data?.account?.email || null,
          });
        }
      } catch {
        if (isMounted) setAccountInfo({ role: null, email: null });
      }
    })();

    return () => {
      isMounted = false;
    };
  }, [isSignedIn]);

  const isStrictAdmin =
    accountInfo.role === "admin" && String(accountInfo.email || "").toLowerCase() === ADMIN_EMAIL;

  const navItems = useMemo(() => {
    if (isStrictAdmin) {
      return [
        { name: "Verifications", href: "/admin/verifications" },
        { name: "Moderation", href: "/admin/moderation" },
        { name: "Socio-Economic", href: "/admin/socio-economic" },
        { name: "Contact Inbox", href: "/admin/support" },
      ];
    }

    const base = [
      { name: "Services", href: "/pages/users/services" },
      { name: "Accepted Bookings", href: "/pages/users/bookings" },
      { name: "Service Requests", href: "/pages/users/requests" },
      { name: "Dashboard", href: "/dashboard" },
      { name: "Contact", href: "/pages/contact" },
      { name: "About", href: "/pages/about" },
    ];

    if (accountInfo.role === "admin") {
      base.splice(3, 0, { name: "Admin", href: "/admin/verifications" });
    }

    return base;
  }, [accountInfo.role, isStrictAdmin]);

  return (
    <div className="h-16">
      <nav className="fixed z-50 grid h-16 w-full grid-cols-3 items-center border-b border-muted/50 bg-background/80 px-4 backdrop-blur-xs lg:px-8">
        <div className="flex items-center">
          <Link href={isStrictAdmin ? "/admin/verifications" : "/"} className="flex items-center gap-2 transition-transform duration-300 hover:scale-105">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary shadow-lg shadow-primary/25" />
            <span className="font-mono text-xl font-semibold tracking-tight">TenKay</span>
          </Link>
        </div>

        <div className="hidden items-center justify-center gap-1 md:flex">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "relative px-4 py-2 text-sm font-medium transition-all duration-300",
                "hover:text-primary",
                pathname === item.href ? "text-primary" : "text-muted-foreground"
              )}
            >
              {item.name}
              {pathname === item.href && (
                <span className="absolute bottom-0 left-1/2 h-0.5 w-6 -translate-x-1/2 rounded-full bg-primary transition-all duration-300" />
              )}
            </Link>
          ))}
        </div>

        <div className="hidden flex-1 items-center justify-end gap-3 md:flex">
          <DropdownMenu>
            <DropdownMenuTrigger render={<Button variant="outline" size="icon" />}>
              <Sun className="h-[1.2rem] w-[1.2rem] scale-100 rotate-0 transition-all dark:scale-0 dark:-rotate-90" />
              <Moon className="absolute h-[1.2rem] w-[1.2rem] scale-0 rotate-90 transition-all dark:scale-100 dark:rotate-0" />
              <span className="sr-only">Toggle theme</span>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => setTheme("light")}>Light</DropdownMenuItem>
              <DropdownMenuItem onClick={() => setTheme("dark")}>Dark</DropdownMenuItem>
              <DropdownMenuItem onClick={() => setTheme("system")}>System</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          {!isSignedIn ? (
            <>
              <SignInButton mode="modal">
                <Button variant="ghost" size="sm" className="rounded-full px-4 transition-all duration-300 hover:bg-secondary">
                  Sign In
                </Button>
              </SignInButton>
              <SignUpButton mode="modal">
                <Button size="sm" className="rounded-full px-4 shadow-lg shadow-primary/25 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-primary/30">
                  Get Started
                </Button>
              </SignUpButton>
            </>
          ) : (
            <UserButton
              appearance={{
                elements: {
                  avatarBox:
                    "h-9 w-9 rounded-full ring-2 ring-primary/20 transition-all duration-300 hover:ring-primary/40",
                },
              }}
            />
          )}
        </div>
      </nav>
    </div>
  );
};

export default Navbar;
