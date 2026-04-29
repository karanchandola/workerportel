import Link from "next/link";
import { CalendarCheck2, ShieldCheck, Sparkles, Users } from "lucide-react";

const highlights = [
	{
		title: "Verified Professionals",
		description:
			"Every listed worker is reviewed with profile details and service history for trusted hiring.",
		icon: ShieldCheck,
	},
	{
		title: "Simple Booking Experience",
		description:
			"From discovery to confirmation, booking a service takes only a few clear steps.",
		icon: CalendarCheck2,
	},
	{
		title: "Local-First Network",
		description:
			"We prioritize nearby professionals so users get faster response times and better reliability.",
		icon: Users,
	},
];

export default function AboutPage() {
	return (
		<div className="min-h-screen bg-background">
			<section className="container mx-auto px-4 pb-8 pt-12 md:pt-16">
				<div className="mx-auto max-w-3xl text-center">
					<p className="mb-4 inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1 text-xs font-medium text-muted-foreground">
						<Sparkles className="h-3.5 w-3.5" /> About TenKay
					</p>
					<h1 className="text-4xl font-bold tracking-tight text-foreground md:text-5xl">
						Built to Connect People with Reliable Local Services
					</h1>
					<p className="mt-4 text-sm text-muted-foreground md:text-base">
						TenKay is a platform designed to make everyday home-service booking simple, transparent,
						and trustworthy for everyone.
					</p>
				</div>
			</section>

			<section className="container mx-auto px-4 pb-10">
				<div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
					<div className="rounded-xl border border-border bg-card p-6 shadow-sm">
						<h2 className="text-2xl font-bold text-card-foreground">Our Mission</h2>
						<p className="mt-3 text-sm leading-relaxed text-muted-foreground">
							We help households find skilled workers quickly while giving professionals a fair and
							visible way to grow their service business. Our focus is clarity in profiles, smoother
							booking flow, and confidence for both customers and workers.
						</p>
					</div>

					<div className="rounded-xl border border-border bg-card p-6 shadow-sm">
						<h2 className="text-2xl font-bold text-card-foreground">What We Value</h2>
						<ul className="mt-3 space-y-2 text-sm text-muted-foreground">
							<li>• Trust through verified profiles and transparent ratings</li>
							<li>• Speed through simple search and one-flow booking</li>
							<li>• Quality through accountable worker history and feedback</li>
							<li>• Accessibility for both customers and service professionals</li>
						</ul>
					</div>
				</div>
			</section>

			<section className="container mx-auto px-4 pb-12">
				<div className="grid grid-cols-1 gap-4 md:grid-cols-3">
					{highlights.map((item) => {
						const Icon = item.icon;
						return (
							<div key={item.title} className="rounded-xl border border-border bg-card p-5 shadow-sm">
								<div className="mb-3 inline-flex rounded-lg bg-secondary p-2">
									<Icon className="h-5 w-5 text-foreground" />
								</div>
								<h3 className="text-lg font-semibold text-card-foreground">{item.title}</h3>
								<p className="mt-2 text-sm text-muted-foreground">{item.description}</p>
							</div>
						);
					})}
				</div>
			</section>

			<section className="container mx-auto px-4 pb-16">
				<div className="rounded-2xl border border-border bg-card p-6 text-center md:p-8">
					<h2 className="text-2xl font-bold text-card-foreground">Start Using TenKay Today</h2>
					<p className="mt-2 text-sm text-muted-foreground">
						Explore services, book confidently, and manage your appointments in one place.
					</p>
					<div className="mt-5 flex flex-wrap items-center justify-center gap-3">
						<Link
							href="/pages/users/services"
							className="rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition hover:opacity-90"
						>
							Explore Services
						</Link>
						<Link
							href="/pages/contact"
							className="rounded-lg border border-border bg-background px-5 py-2.5 text-sm font-semibold text-foreground transition hover:bg-secondary"
						>
							Contact Us
						</Link>
					</div>
				</div>
			</section>
		</div>
	);
}
