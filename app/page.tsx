import Link from "next/link";
import { ArrowRight, CalendarCheck2, ShieldCheck, Sparkles, Users } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export default function Home() {
  return (
    <div className="min-h-screen bg-background">
      <section className="container mx-auto px-4 pb-10 pt-12 md:pt-20">
        <div className="mx-auto max-w-4xl text-center">
          <Badge variant="outline" className="mb-4 gap-2 rounded-full px-3 py-1 text-xs font-medium text-muted-foreground">
            <Sparkles className="h-3.5 w-3.5" /> Trusted local services, booked in minutes
          </Badge>

          <h1 className="text-4xl font-bold tracking-tight text-foreground md:text-6xl">
            Book Skilled Workers
            <span className="block text-primary">Near You</span>
          </h1>

          <p className="mx-auto mt-4 max-w-2xl text-sm text-muted-foreground md:text-base">
            TenKay helps you discover verified professionals, compare options, and manage your
            bookings in one simple dashboard.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link href="/pages/users/services" className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition hover:opacity-90">
              Explore Services <ArrowRight className="h-4 w-4" />
            </Link>
            <Link href="/pages/users/bookings" className="inline-flex items-center gap-2 rounded-xl border border-border bg-card px-5 py-2.5 text-sm font-semibold text-card-foreground transition hover:bg-secondary">
              View My Bookings
            </Link>
          </div>
        </div>
      </section>

      <section className="container mx-auto px-4 pb-14">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <Card>
            <CardContent className="p-5">
            <div className="mb-3 inline-flex rounded-lg bg-secondary p-2">
              <ShieldCheck className="h-5 w-5 text-foreground" />
            </div>
            <h3 className="text-lg font-semibold text-card-foreground">Verified Professionals</h3>
            <p className="mt-2 text-sm text-muted-foreground">
              Hire with confidence from trusted workers with ratings, badges, and real profiles.
            </p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-5">
            <div className="mb-3 inline-flex rounded-lg bg-secondary p-2">
              <CalendarCheck2 className="h-5 w-5 text-foreground" />
            </div>  
            <h3 className="text-lg font-semibold text-card-foreground">Easy Booking Flow</h3>
            <p className="mt-2 text-sm text-muted-foreground">
              Pick date and time quickly, then track each request from pending to completed.
            </p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-5">
            <div className="mb-3 inline-flex rounded-lg bg-secondary p-2">
              <Users className="h-5 w-5 text-foreground" />
            </div>
            <h3 className="text-lg font-semibold text-card-foreground">Local & Fast Support</h3>
            <p className="mt-2 text-sm text-muted-foreground">
              Connect with nearby experts for plumbing, electrical, carpentry, painting, and more.
            </p>  
            </CardContent>
          </Card>
        </div>
      </section>

      <section className="container mx-auto px-4 pb-16">
        <Card>
          <CardContent className="p-6 md:p-8">
          <h2 className="text-2xl font-bold text-card-foreground">Quick Links</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Jump directly to key pages in your app.
          </p>

          <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <Link
              href="/pages/users/services"
              className="rounded-lg border border-border bg-background px-4 py-3 text-sm font-medium text-foreground transition hover:bg-secondary"
            >
              Services
            </Link>
            <Link
              href="/pages/users/bookings"
              className="rounded-lg border border-border bg-background px-4 py-3 text-sm font-medium text-foreground transition hover:bg-secondary"
            >
              My Bookings
            </Link>
            <Link
              href="/pages/about"
              className="rounded-lg border border-border bg-background px-4 py-3 text-sm font-medium text-foreground transition hover:bg-secondary"
            >
              About
            </Link>
            <Link
              href="/pages/contact"
              className="rounded-lg border border-border bg-background px-4 py-3 text-sm font-medium text-foreground transition hover:bg-secondary"
            >
              Contact
            </Link>
          </div>
          </CardContent>
        </Card>
      </section>
    </div>
  );
}
