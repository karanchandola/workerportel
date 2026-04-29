import { Mail, MapPin, Phone, Clock3, MessageSquare } from "lucide-react";

export default function ContactPage() {
	return (
		<div className="min-h-screen bg-background">
			<section className="container mx-auto px-4 pb-8 pt-12 md:pt-16">
				<div className="mx-auto max-w-3xl text-center">
					<p className="mb-4 inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1 text-xs font-medium text-muted-foreground">
						<MessageSquare className="h-3.5 w-3.5" /> Contact TenKay
					</p>
					<h1 className="text-4xl font-bold tracking-tight text-foreground md:text-5xl">
						We’re Here to Help
					</h1>
					<p className="mt-4 text-sm text-muted-foreground md:text-base">
						Have a question, feedback, or partnership inquiry? Reach out and our team will respond
						as soon as possible.
					</p>
				</div>
			</section>

			<section className="container mx-auto px-4 pb-16">
				<div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
					<div className="space-y-4 lg:col-span-1">
						<div className="rounded-xl border border-border bg-card p-5 shadow-sm">
							<div className="mb-2 inline-flex rounded-lg bg-secondary p-2">
								<Mail className="h-4 w-4 text-foreground" />
							</div>
							<h3 className="text-sm font-semibold text-card-foreground">Email</h3>
							<p className="mt-1 text-sm text-muted-foreground">support@tenkay.com</p>
						</div>

						<div className="rounded-xl border border-border bg-card p-5 shadow-sm">
							<div className="mb-2 inline-flex rounded-lg bg-secondary p-2">
								<Phone className="h-4 w-4 text-foreground" />
							</div>
							<h3 className="text-sm font-semibold text-card-foreground">Phone</h3>
							<p className="mt-1 text-sm text-muted-foreground">+91 8445605530</p>
						</div>

						<div className="rounded-xl border border-border bg-card p-5 shadow-sm">
							<div className="mb-2 inline-flex rounded-lg bg-secondary p-2">
								<MapPin className="h-4 w-4 text-foreground" />
							</div>
							<h3 className="text-sm font-semibold text-card-foreground">Office</h3>
							<p className="mt-1 text-sm text-muted-foreground">Haldwani, Uttarakhand, India</p>
						</div>

						<div className="rounded-xl border border-border bg-card p-5 shadow-sm">
							<div className="mb-2 inline-flex rounded-lg bg-secondary p-2">
								<Clock3 className="h-4 w-4 text-foreground" />
							</div>
							<h3 className="text-sm font-semibold text-card-foreground">Working Hours</h3>
							<p className="mt-1 text-sm text-muted-foreground">Mon - Sat, 9:00 AM to 7:00 PM</p>
						</div>
					</div>

					<div className="rounded-xl border border-border bg-card p-6 shadow-sm lg:col-span-2">
						<h2 className="text-2xl font-bold text-card-foreground">Send us a message</h2>
						<p className="mt-2 text-sm text-muted-foreground">
							Fill out this form and our team will get back to you shortly.
						</p>

						<form className="mt-6 space-y-4">
							<div className="grid grid-cols-1 gap-4 md:grid-cols-2">
								<div>
									<label className="mb-1.5 block text-sm font-medium text-card-foreground">Full Name</label>
									<input
										type="text"
										placeholder="Enter your name"
										className="w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm text-foreground outline-none transition focus:ring-2 focus:ring-accent"
									/>
								</div>
								<div>
									<label className="mb-1.5 block text-sm font-medium text-card-foreground">Email Address</label>
									<input
										type="email"
										placeholder="you@example.com"
										className="w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm text-foreground outline-none transition focus:ring-2 focus:ring-accent"
									/>
								</div>
							</div>

							<div>
								<label className="mb-1.5 block text-sm font-medium text-card-foreground">Subject</label>
								<input
									type="text"
									placeholder="How can we help?"
									className="w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm text-foreground outline-none transition focus:ring-2 focus:ring-accent"
								/>
							</div>

							<div>
								<label className="mb-1.5 block text-sm font-medium text-card-foreground">Message</label>
								<textarea
									rows={6}
									placeholder="Write your message here..."
									className="w-full resize-none rounded-lg border border-border bg-background px-3 py-2.5 text-sm text-foreground outline-none transition focus:ring-2 focus:ring-accent"
								/>
							</div>

							<button
								type="button"
								className="rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition hover:opacity-90"
							>
								Send Message
							</button>
						</form>
					</div>
				</div>
			</section>
		</div>
	);
}
