"use client";
import React from 'react'
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { Moon, Sun } from "lucide-react"
import { useTheme } from "next-themes"
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { SignInButton, SignUpButton, UserButton, useUser } from "@clerk/nextjs";

const Navbar: React.FC = () => {
  const pathname = usePathname();
  const { isSignedIn } = useUser();
  const { setTheme } = useTheme();

  const navItems = [
    { name: 'Services', href: '/pages/users/services' },
    { name: 'My Bookings', href: '/pages/users/bookings' },
    { name: 'My Requests', href: '/pages/users/requests' },
    { name: 'Admin', href: '/admin/verifications' },
    { name: 'Dashboard', href: '/dashboard' },
    { name: 'Contact', href: '/pages/contact' },
    { name: 'About', href: '/pages/about' },
  ];
  return (
    <div className="h-16">
      <nav className="fixed w-full mx-auto grid h-16 grid-cols-3 items-center px-4 lg:px-8 z-50 bg-background/80 backdrop-blur-xs border-b border-muted/50">
        {/* Logo - Left */}
        <div className="flex items-center">
          <Link href="/" className="flex items-center gap-2 transition-transform duration-300 hover:scale-105">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary shadow-lg shadow-primary/25">
            </div>
            <span className="font-mono text-xl font-semibold tracking-tight">TenKay</span>
          </Link>
        </div>

        {/* Desktop Navigation - Center */}
        <div className="hidden items-center justify-center gap-1 md:flex">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "relative px-4 py-2 text-sm font-medium transition-all duration-300",
                "hover:text-primary",
                pathname === item.href ? "text-primary" : "text-muted-foreground",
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
              <DropdownMenuItem onClick={() => setTheme("light")}>
                Light
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setTheme("dark")}>
                Dark
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setTheme("system")}>
                System
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          {!isSignedIn ? (
            <>
              <SignInButton mode="modal">
                <Button
                  variant="ghost"
                  size="sm"
                  className="rounded-full px-4 transition-all duration-300 hover:bg-secondary"
                >
                  Sign In
                </Button>
              </SignInButton>
              <SignUpButton mode="modal">
                <Button
                  size="sm"
                  className="rounded-full px-4 shadow-lg shadow-primary/25 transition-all duration-300 hover:shadow-xl hover:shadow-primary/30 hover:-translate-y-0.5"
                >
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
  )
}

export default Navbar
