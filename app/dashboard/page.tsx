"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useToast } from "../../components/ToastProvider";
import { User, CalendarCheck2, BellRing, MapPinned, ShieldCheck, BadgeCheck, Settings2, Star, LayoutDashboard, ClipboardList } from "lucide-react";
import DocumentUpload from "@/components/DocumentUpload";

type Account = {
  _id: string;
  role: "user" | "worker" | "admin";
  fullName: string;
  email: string;
  phone?: string;
};

type WorkerProfile = {
  _id: string;
  bio?: string;
  hourlyRate?: number;
  yearsExperience?: number;
  serviceRadiusKm?: number;
  isAvailable?: boolean;
  verificationStatus?: "unverified" | "pending" | "verified" | "premium" | "rejected";
  categories?: Array<{ _id: string; name: string }>;
};

type CategoryChangeRequest = {
  _id: string;
  status: "pending" | "approved" | "rejected";
  requestedCategories?: Array<{ _id: string; name: string }>;
  currentCategories?: Array<{ _id: string; name: string }>;
  createdAt?: string;
};

type WorkerDocument = {
  _id: string;
  docType: "government_id" | "certification" | "license" | "other";
  fileUrl: string;
  reviewStatus: "pending" | "approved" | "rejected";
  rejectionReason?: string;
  updatedAt?: string;
};

type Category = {
  _id: string;
  name: string;
};

type Address = {
  _id: string;
  label: string;
  line1: string;
  line2?: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  landmark?: string;
  isDefault: boolean;
  location: { type: "Point"; coordinates: [number, number] };
};

type Notification = {
  _id: string;
  title: string;
  body: string;
  type: string;
  isRead: boolean;
  createdAt: string;
};

type IncomingRequest = {
  _id: string;
  requestCode?: string;
  issueTitle?: string;
  scheduledStart?: string;
  status?: string;
  customerId?: { _id?: string; fullName?: string; phone?: string };
  customerAddressFull?: {
    line1?: string; city?: string; postalCode?: string; lat?: number; lng?: number;
  };
  quotedAmount?: number;
  finalAmount?: number;
};

export default function DashboardPage() {
  const [account, setAccount] = useState<Account | null>(null);
  const [worker, setWorker] = useState<WorkerProfile | null>(null);
  const [pendingCategoryChangeRequest, setPendingCategoryChangeRequest] = useState<CategoryChangeRequest | null>(null);
  const [workerDocuments, setWorkerDocuments] = useState<WorkerDocument[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState("");

  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");

  const [bio, setBio] = useState("");
  const [hourlyRate, setHourlyRate] = useState(0);
  const [yearsExperience, setYearsExperience] = useState(0);
  const [serviceRadiusKm, setServiceRadiusKm] = useState(10);
  const [isAvailable, setIsAvailable] = useState(false);
  const [govtIdUrl, setGovtIdUrl] = useState("");
  const [workCertificateUrl, setWorkCertificateUrl] = useState("");

  const [addressForm, setAddressForm] = useState({
    label: "Home",
    line1: "",
    line2: "",
    city: "",
    state: "",
    postalCode: "",
    country: "India",
    landmark: "",
    lat: "",
    lng: "",
    isDefault: true,
  });

  const canSaveProfile = useMemo(() => fullName.trim().length > 0, [fullName]);

  const handleHourlyRateChange = (value: string) => {
    const normalized = value.replace(/\D/g, "").replace(/^0+(?=\d)/, "");
    setHourlyRate(normalized ? Number(normalized) : 0);
  };

  async function loadData() {
    setLoading(true);
    setMsg("");

    const meRes = await fetch("/api/me", { cache: "no-store" });
    const meData = await meRes.json();

    if (meData?.account) {
      setAccount(meData.account);
      setWorker(meData.workerProfile);
      setPendingCategoryChangeRequest(meData.pendingCategoryChangeRequest || null);
      setWorkerDocuments(meData.workerDocuments || []);
      setFullName(meData.account.fullName || "");
      setPhone(meData.account.phone || "");

      if (meData.workerProfile) {
        setBio(meData.workerProfile.bio || "");
        setHourlyRate(Number(meData.workerProfile.hourlyRate || 0));
        setYearsExperience(Number(meData.workerProfile.yearsExperience || 0));
        setServiceRadiusKm(Number(meData.workerProfile.serviceRadiusKm || 10));
        setIsAvailable(Boolean(meData.workerProfile.isAvailable));
        setSelectedCategories((meData.workerProfile.categories || []).map((c: { _id: string }) => c._id));
      }
    }

    if (meData?.account?.role === "worker") {
      const catRes = await fetch("/api/categories", { cache: "no-store" });
      if (catRes.ok) {
        const catData = await catRes.json();
        setCategories(catData?.categories || []);
      }
    }

    const addressRes = await fetch("/api/me/addresses", { cache: "no-store" });
    const addressData = await addressRes.json();
    setAddresses(addressData?.addresses || []);

    const notificationRes = await fetch('/api/notifications', { cache: 'no-store' });
    const notificationData = await notificationRes.json();
    if (notificationRes.ok) {
      setNotifications(notificationData?.notifications || []);
    }

    setLoading(false);
  }

  useEffect(() => {
    void loadData();
  }, []);
  const toast = useToast();

  async function saveProfile() {
    if (!canSaveProfile) return;
    setSaving(true);
    setMsg("");
    let nextMsg = "Profile updated successfully";

    const profileRes = await fetch("/api/me", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ fullName, phone }),
    });

    if (!profileRes.ok) {
      setMsg("Failed to update profile");
      try { toast.push({ type: 'error', title: 'Profile', message: 'Failed to update profile' }); } catch {}
      setSaving(false);
      return;
    }

    if (account?.role === "worker") {
      const workerRes = await fetch("/api/worker/me", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          bio,
          hourlyRate,
          yearsExperience,
          serviceRadiusKm,
          isAvailable,
          categories: selectedCategories,
          govtIdUrl,
          workCertificateUrl,
        }),
      });

      if (!workerRes.ok) {
        setMsg("Profile updated, but worker details failed");
        try { toast.push({ type: 'error', title: 'Profile', message: 'Worker details update failed' }); } catch {}
        setSaving(false);
        return;
      }

      const workerData = await workerRes.json();
      if (workerData?.categoryChangeRequest?.status === "pending") {
        nextMsg = "Profile saved. Category update request is pending admin approval.";
      }

      if (govtIdUrl || workCertificateUrl) {
        setGovtIdUrl("");
        setWorkCertificateUrl("");
      }
    }

    setMsg(nextMsg);
    try { toast.push({ type: 'success', title: 'Profile', message: nextMsg }); } catch {}
    await loadData();
    setSaving(false);
  }

  // toggle availability immediately
  async function toggleAvailability(next: boolean) {
    setIsAvailable(next);
    try {
      const res = await fetch('/api/worker/availability', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isAvailable: next }),
      });

      if (!res.ok) {
        setMsg('Failed to update availability');
        try { toast.push({ type: 'error', title: 'Availability', message: 'Failed to update availability' }); } catch {}
        // revert
        setIsAvailable((p) => !p);
      }
    } catch {
      setMsg('Failed to update availability');
      try { toast.push({ type: 'error', title: 'Availability', message: 'Network error' }); } catch {}
      setIsAvailable((p) => !p);
    }
  }

  // Worker incoming requests
  const [incomingRequests, setIncomingRequests] = useState<IncomingRequest[]>([]);
  const [requestsLoading, setRequestsLoading] = useState(false);
  const [activeSection, setActiveSection] = useState<"overview" | "profile" | "addresses" | "requests" | "admin" | "notifications">("overview");

  async function loadIncomingRequests() {
    setRequestsLoading(true);
    try {
      const res = await fetch('/api/requests', { cache: 'no-store' });
      const data = await res.json();
      if (res.ok) {
        setIncomingRequests(data.requests || []);
      }
    } catch {
      // ignore
    } finally {
      setRequestsLoading(false);
    }
  }

  useEffect(() => {
    if (account?.role === 'worker') {
      void loadIncomingRequests();
    }
  }, [account]);

  async function updateRequestStatus(requestId: string, status: string) {
    try {
      const res = await fetch(`/api/requests/${requestId}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });
      const data = await res.json();
      if (!res.ok) {
        const err = data?.error || 'Failed to update request';
        setMsg(err);
        try { toast.push({ type: 'error', title: 'Request', message: err }); } catch {}
        return;
      }
      await loadIncomingRequests();
      try { toast.push({ type: 'success', title: 'Request', message: 'Request updated' }); } catch {}
    } catch {
      setMsg('Failed to update request');
      try { toast.push({ type: 'error', title: 'Request', message: 'Network error' }); } catch {}
    }
  }

  async function markNotificationRead(notificationId: string) {
    try {
      const res = await fetch(`/api/notifications/${notificationId}`, {
        method: 'PATCH',
      });

      const data = await res.json();
      if (!res.ok) {
        const err = data?.error || 'Failed to update notification';
        setMsg(err);
        try { toast.push({ type: 'error', title: 'Notification', message: err }); } catch {}
        return;
      }

      setNotifications((current) => current.map((notification) => (notification._id === notificationId ? { ...notification, isRead: true } : notification)));
      try { toast.push({ type: 'success', title: 'Notification', message: 'Marked read' }); } catch {}
    } catch {
      setMsg('Failed to update notification');
      try { toast.push({ type: 'error', title: 'Notification', message: 'Network error' }); } catch {}
    }
  }

  const workerCategoryNames = (worker?.categories || []).map((c) => c.name);
  const requestedCategoryNames = (pendingCategoryChangeRequest?.requestedCategories || []).map((c) => c.name);
  const governmentIdDoc = workerDocuments.find((doc) => doc.docType === "government_id");
  const certificateDoc = workerDocuments.find((doc) => doc.docType === "certification");
  const incomingOnly = incomingRequests.filter((r) => String(r.customerId?._id || r.customerId) !== String(account?._id));
  const pendingRequests = incomingOnly.filter((request) => request.status === "requested");
  const activeJobs = incomingOnly.filter((request) => request.status === "accepted" || request.status === "in_progress");

  async function addAddress() {
    setMsg("");
    const lat = Number(addressForm.lat);
    const lng = Number(addressForm.lng);

    if (!addressForm.line1 || !addressForm.city || !addressForm.state || !addressForm.postalCode) {
      setMsg("Please fill required address fields");
      return;
    }

    if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
      setMsg("Please enter valid latitude and longitude");
      return;
    }

    const res = await fetch("/api/me/addresses", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        label: addressForm.label,
        line1: addressForm.line1,
        line2: addressForm.line2,
        city: addressForm.city,
        state: addressForm.state,
        postalCode: addressForm.postalCode,
        country: addressForm.country,
        landmark: addressForm.landmark,
        isDefault: addressForm.isDefault,
        location: {
          type: "Point",
          coordinates: [lng, lat],
        },
      }),
    });

    if (!res.ok) {
      setMsg("Failed to add address");
      try { toast.push({ type: 'error', title: 'Address', message: 'Failed to add address' }); } catch {}
      return;
    }

    setAddressForm({
      label: "Home",
      line1: "",
      line2: "",
      city: "",
      state: "",
      postalCode: "",
      country: "India",
      landmark: "",
      lat: "",
      lng: "",
      isDefault: false,
    });

    setMsg("Address added");
    try { toast.push({ type: 'success', title: 'Address', message: 'Address added' }); } catch {}
    await loadData();
  }

  function useCurrentLocation() {
    if (!navigator.geolocation) {
      setMsg("Geolocation is not supported in this browser");
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setAddressForm((p) => ({
          ...p,
          lat: String(position.coords.latitude),
          lng: String(position.coords.longitude),
        }));
        setMsg("Location filled from current device location");
      },
      () => {
        setMsg("Unable to fetch current location");
      }
    );
  }

  async function removeAddress(id: string) {
    const res = await fetch(`/api/me/addresses/${id}`, { method: "DELETE" });
    if (!res.ok) {
      setMsg("Failed to delete address");
      try { toast.push({ type: 'error', title: 'Address', message: 'Failed to delete address' }); } catch {}
      return;
    }
    setMsg("Address deleted");
    try { toast.push({ type: 'success', title: 'Address', message: 'Address deleted' }); } catch {}
    await loadData();
  }

  async function setDefaultAddress(id: string) {
    const res = await fetch(`/api/me/addresses/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isDefault: true }),
    });

    if (!res.ok) {
      setMsg("Failed to set default address");
      try { toast.push({ type: 'error', title: 'Address', message: 'Failed to set default' }); } catch {}
      return;
    }

    setMsg("Default address updated");
    try { toast.push({ type: 'success', title: 'Address', message: 'Default address updated' }); } catch {}
    await loadData();
  }

  if (loading) {
    return <div className="p-6">Loading dashboard...</div>;
  }

  if (!account) {
    return <div className="p-6">Please sign in to view your dashboard.</div>;
  }

  const isStrictAdmin =
    account.role === "admin" && String(account.email || "").toLowerCase() === "chandolam111@gmail.com";

  if (isStrictAdmin) {
    return (
      <div className="mx-auto my-8 max-w-5xl px-4">
        <div className="rounded-2xl border border-border bg-card p-6 shadow-sm">
          <p className="text-xs uppercase tracking-wide text-muted-foreground">Admin</p>
          <h1 className="mt-1 text-2xl font-bold">Admin Control Center</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            This account is configured to show only admin modules.
          </p>
          <div className="mt-6 grid gap-3 md:grid-cols-2">
            <Link href="/admin/verifications" className="rounded-lg border border-border px-4 py-3 font-medium hover:bg-secondary">
              Verifications
            </Link>
            <Link href="/admin/moderation" className="rounded-lg border border-border px-4 py-3 font-medium hover:bg-secondary">
              Moderation
            </Link>
            <Link href="/admin/socio-economic" className="rounded-lg border border-border px-4 py-3 font-medium hover:bg-secondary">
              Socio-Economic
            </Link>
            <Link href="/admin/support" className="rounded-lg border border-border px-4 py-3 font-medium hover:bg-secondary">
              Contact Inbox
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const sidebarItems = [
    { id: "overview", label: "Overview", icon: LayoutDashboard },
    { id: "profile", label: "Profile", icon: User },
    { id: "addresses", label: "Addresses", icon: MapPinned },
    ...(account.role === "worker" ? [{ id: "requests", label: "Incoming Requests", icon: ClipboardList }] : []),
    ...(account.role === "admin" ? [{ id: "admin", label: "Admin Center", icon: ShieldCheck }] : []),
    { id: "notifications", label: "Notifications", icon: BellRing },
  ] as const;

  return (
    <div className="mx-auto my-8 max-w-7xl px-4">
      <div className="grid gap-6 lg:grid-cols-[260px_minmax(0,1fr)]">
        <aside className="h-fit rounded-2xl border border-border bg-card p-4 shadow-sm lg:sticky lg:top-20">
          <div className="rounded-xl bg-secondary/40 p-4">
            <p className="text-xs uppercase tracking-wide text-muted-foreground">Dashboard</p>
            <h1 className="mt-1 text-xl font-bold">My Dashboard</h1>
            <p className="text-sm text-muted-foreground">Role: {account.role}</p>
          </div>

          <nav className="mt-4 space-y-1">
            {sidebarItems.map((item) => {
              const Icon = item.icon;
              const selected = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    setActiveSection(item.id as "overview" | "profile" | "addresses" | "requests" | "admin" | "notifications");
                    document.getElementById(item.id)?.scrollIntoView({ behavior: "smooth", block: "start" });
                  }}
                  className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-medium transition-colors ${
                    selected ? "bg-accent text-accent-foreground" : "hover:bg-secondary"
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  {item.label}
                </button>
              );
            })}
          </nav>

          <div className="mt-6 rounded-xl bg-secondary/20 p-4">
            <p className="mb-3 text-xs uppercase tracking-wide text-muted-foreground">Quick Links</p>
            <div className="grid gap-2 text-sm">
              <Link href="/dashboard/reviews" className="rounded-lg border border-border bg-card px-3 py-2 font-medium transition hover:bg-secondary">
                My Reviews
              </Link>
              <Link href="/pages/users/requests" className="rounded-lg border border-border bg-card px-3 py-2 font-medium transition hover:bg-secondary">
                My Requests Status
              </Link>
              {account.role === "admin" && (
                <>
                  <Link href="/admin/verifications" className="rounded-lg border border-border bg-card px-3 py-2 font-medium transition hover:bg-secondary">
                    Admin Console
                  </Link>
                </>
              )}
            </div>
          </div>
        </aside>

        <main className="space-y-6">
          <section id="overview" className="rounded-2xl border border-border bg-card p-6 shadow-sm">
            <h2 className="text-2xl font-bold text-foreground">Welcome back, {account.fullName}!</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Manage your profile, addresses, incoming requests, and account settings directly from your dashboard.
            </p>
          </section>

          <section id="profile" className="rounded-xl border border-border bg-card p-5 space-y-4">
        <h2 className="text-lg font-semibold">Profile</h2>
        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <label className="mb-1 block text-sm">Full Name</label>
            <input value={fullName} onChange={(e) => setFullName(e.target.value)} className="w-full rounded-lg border bg-background px-3 py-2" />
          </div>
          <div>
            <label className="mb-1 block text-sm">Email</label>
            <input value={account.email} disabled className="w-full rounded-lg border bg-muted px-3 py-2" />
          </div>
          <div>
            <label className="mb-1 block text-sm">Phone (editable in app)</label>
            <input value={phone} onChange={(e) => setPhone(e.target.value)} className="w-full rounded-lg border bg-background px-3 py-2" />
          </div>
        </div>

        {account.role === "worker" && (
          <div className="grid gap-4 md:grid-cols-2">
            <div className="md:col-span-2">
              <label className="mb-1 block text-sm">Bio</label>
              <textarea value={bio} onChange={(e) => setBio(e.target.value)} rows={3} className="w-full rounded-lg border bg-background px-3 py-2" />
            </div>
            <div>
              <label className="mb-1 block text-sm">Hourly Rate (INR)</label>
              <input
                type="text"
                inputMode="numeric"
                value={hourlyRate === 0 ? "" : String(hourlyRate)}
                onChange={(e) => handleHourlyRateChange(e.target.value)}
                className="w-full rounded-lg border bg-background px-3 py-2"
                placeholder="INR 500"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm">Years Experience</label>
              <input type="number" value={yearsExperience} onChange={(e) => setYearsExperience(Number(e.target.value))} className="w-full rounded-lg border bg-background px-3 py-2" />
            </div>
            <div>
              <label className="mb-1 block text-sm">Service Radius (km)</label>
              <select value={serviceRadiusKm} onChange={(e) => setServiceRadiusKm(Number(e.target.value))} className="w-full rounded-lg border bg-background px-3 py-2">
                <option value={5}>5 km</option>
                <option value={10}>10 km</option>
                <option value={15}>15 km</option>
              </select>
            </div>
            <div className="md:col-span-2">
              <label className="mb-2 block text-sm">Service Categories</label>
              {workerCategoryNames.length > 0 && (
                <p className="mb-2 text-xs text-muted-foreground">
                  Current categories: {workerCategoryNames.join(", ")}
                </p>
              )}
              {pendingCategoryChangeRequest?.status === "pending" && (
                <p className="mb-2 text-xs text-amber-600">
                  Category update pending admin review: {requestedCategoryNames.join(", ") || "Requested categories"}
                </p>
              )}

              <div className="grid grid-cols-2 gap-2 md:grid-cols-3">
                {categories.map((category) => {
                  const selected = selectedCategories.includes(category._id);
                  return (
                    <button
                      key={category._id}
                      type="button"
                      onClick={() =>
                        setSelectedCategories((prev) =>
                          selected ? prev.filter((id) => id !== category._id) : [...prev, category._id]
                        )
                      }
                      className={`rounded-md border px-3 py-2 text-sm ${selected ? "bg-accent text-accent-foreground" : "bg-background"}`}
                    >
                      {category.name}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="md:col-span-2 rounded-lg border border-border p-3">
              <h3 className="text-sm font-semibold">Verification Documents</h3>
              <p className="mt-1 text-xs text-muted-foreground">
                Upload public links for your government ID and work certificate to get verified.
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                Current verification status: <span className="font-semibold">{worker?.verificationStatus || "unverified"}</span>
              </p>

              <div className="mt-3 grid gap-3 md:grid-cols-2">
                <div>
                  <label className="mb-1 block text-sm">Government ID Document</label>
                  {govtIdUrl ? (
                    <div className="flex items-center gap-2 rounded-lg border border-emerald-500/50 bg-emerald-50/50 px-3 py-2 text-sm dark:bg-emerald-500/10">
                      <span className="flex-1 truncate font-medium text-emerald-700 dark:text-emerald-400">File uploaded ready to save</span>
                      <button type="button" onClick={() => setGovtIdUrl("")} className="text-rose-600 font-medium hover:underline">Remove</button>
                    </div>
                  ) : (
                    <DocumentUpload onUploadComplete={(url) => setGovtIdUrl(url)} />
                  )}
                  {governmentIdDoc && (
                    <p className="mt-1 text-xs text-muted-foreground">
                      Existing status: {governmentIdDoc.reviewStatus} {governmentIdDoc.fileUrl && <span>(<a href={governmentIdDoc.fileUrl} target="_blank" rel="noreferrer" className="text-primary hover:underline">View current</a>)</span>}
                    </p>
                  )}
                </div>

                <div>
                  <label className="mb-1 block text-sm">Work Certificate Document</label>
                  {workCertificateUrl ? (
                    <div className="flex items-center gap-2 rounded-lg border border-emerald-500/50 bg-emerald-50/50 px-3 py-2 text-sm dark:bg-emerald-500/10">
                      <span className="flex-1 truncate font-medium text-emerald-700 dark:text-emerald-400">File uploaded ready to save</span>
                      <button type="button" onClick={() => setWorkCertificateUrl("")} className="text-rose-600 font-medium hover:underline">Remove</button>
                    </div>
                  ) : (
                    <DocumentUpload onUploadComplete={(url) => setWorkCertificateUrl(url)} />
                  )}
                  {certificateDoc && (
                    <p className="mt-1 text-xs text-muted-foreground">
                      Existing status: {certificateDoc.reviewStatus} {certificateDoc.fileUrl && <span>(<a href={certificateDoc.fileUrl} target="_blank" rel="noreferrer" className="text-primary hover:underline">View current</a>)</span>}
                    </p>
                  )}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 pt-7">
              <input id="available" type="checkbox" checked={isAvailable} onChange={(e) => void toggleAvailability(e.target.checked)} />
              <label htmlFor="available" className="text-sm">Available for new jobs</label>
            </div>
          </div>
        )}

        <button onClick={saveProfile} disabled={saving || !canSaveProfile} className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground disabled:opacity-60">
          {saving ? "Saving..." : "Save Profile"}
        </button>
          </section>

          <section id="addresses" className="rounded-xl border border-border bg-card p-5 space-y-4">
        <h2 className="text-lg font-semibold">Addresses</h2>
        <p className="text-sm text-muted-foreground">
          Add your address with latitude/longitude. You can click &quot;Use Current Location&quot; to auto-fill lat/lng, then save.
        </p>

        <div className="grid gap-3 md:grid-cols-2">
          <input placeholder="Label (Home/Office)" value={addressForm.label} onChange={(e) => setAddressForm((p) => ({ ...p, label: e.target.value }))} className="rounded-lg border bg-background px-3 py-2" />
          <input placeholder="Line 1 *" value={addressForm.line1} onChange={(e) => setAddressForm((p) => ({ ...p, line1: e.target.value }))} className="rounded-lg border bg-background px-3 py-2" />
          <input placeholder="Line 2" value={addressForm.line2} onChange={(e) => setAddressForm((p) => ({ ...p, line2: e.target.value }))} className="rounded-lg border bg-background px-3 py-2" />
          <input placeholder="City *" value={addressForm.city} onChange={(e) => setAddressForm((p) => ({ ...p, city: e.target.value }))} className="rounded-lg border bg-background px-3 py-2" />
          <input placeholder="State *" value={addressForm.state} onChange={(e) => setAddressForm((p) => ({ ...p, state: e.target.value }))} className="rounded-lg border bg-background px-3 py-2" />
          <input placeholder="Postal Code *" value={addressForm.postalCode} onChange={(e) => setAddressForm((p) => ({ ...p, postalCode: e.target.value }))} className="rounded-lg border bg-background px-3 py-2" />
          <input placeholder="Country" value={addressForm.country} onChange={(e) => setAddressForm((p) => ({ ...p, country: e.target.value }))} className="rounded-lg border bg-background px-3 py-2" />
          <input placeholder="Landmark" value={addressForm.landmark} onChange={(e) => setAddressForm((p) => ({ ...p, landmark: e.target.value }))} className="rounded-lg border bg-background px-3 py-2" />
          <input placeholder="Latitude *" value={addressForm.lat} onChange={(e) => setAddressForm((p) => ({ ...p, lat: e.target.value }))} className="rounded-lg border bg-background px-3 py-2" />
          <input placeholder="Longitude *" value={addressForm.lng} onChange={(e) => setAddressForm((p) => ({ ...p, lng: e.target.value }))} className="rounded-lg border bg-background px-3 py-2" />
        </div>

        <label className="inline-flex items-center gap-2 text-sm">
          <input type="checkbox" checked={addressForm.isDefault} onChange={(e) => setAddressForm((p) => ({ ...p, isDefault: e.target.checked }))} />
          Set as default
        </label>

        <div className="flex flex-wrap gap-2">
          <button onClick={useCurrentLocation} className="rounded-lg border px-4 py-2 text-sm font-semibold">
            Use Current Location
          </button>
          <button onClick={addAddress} className="rounded-lg bg-secondary px-4 py-2 text-sm font-semibold">
            Add Address
          </button>
        </div>

        <div className="space-y-3">
          {addresses.length === 0 && <p className="text-sm text-muted-foreground">No addresses added yet.</p>}
          {addresses.map((address) => (
            <div key={address._id} className="rounded-lg border border-border p-3">
              <div className="flex items-center justify-between gap-2">
                <p className="font-medium">{address.label} {address.isDefault ? "(Default)" : ""}</p>
                <div className="flex gap-2">
                  {!address.isDefault && (
                    <button onClick={() => setDefaultAddress(address._id)} className="rounded-md border px-2 py-1 text-xs">Set Default</button>
                  )}
                  <button onClick={() => removeAddress(address._id)} className="rounded-md border px-2 py-1 text-xs text-red-600">Delete</button>
                </div>
              </div>
              <p className="text-sm text-muted-foreground">{address.line1}, {address.city}, {address.state} {address.postalCode}</p>
            </div>
          ))}
        </div>
          </section>

          {account?.role === 'worker' && (
            <section id="requests" className="rounded-xl border border-border bg-card p-5 space-y-4">
          <h2 className="text-lg font-semibold">Pending Requests</h2>
          <p className="text-sm text-muted-foreground">
            Only requests waiting for your response appear here. Once you accept one, it moves out of this list and becomes a booking.
          </p>
          {requestsLoading ? (
            <p className="text-sm text-muted-foreground">Loading requests...</p>
          ) : pendingRequests.length === 0 ? (
            <p className="text-sm text-muted-foreground">No incoming requests</p>
          ) : (
            <div className="space-y-3">
              {pendingRequests.map((r) => (
                <div key={r._id} className="rounded-md border p-3">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="font-medium">{r.issueTitle}</p>
                      <p className="text-xs text-muted-foreground">From: {r.customerId?.fullName || 'Customer'}</p>
                      <p className="text-sm text-muted-foreground">{r.scheduledStart ? new Date(r.scheduledStart).toLocaleString() : ""}</p>
                    </div>
                    <div className="flex gap-2">
                      <Link href={`/services/${r._id}`} className="rounded-md border px-3 py-1 text-sm">Open</Link>
                      {r.status === 'requested' && (
                        <>
                          <button onClick={() => void updateRequestStatus(r._id, 'accepted')} className="rounded-md bg-emerald-500 px-3 py-1 text-white text-sm">Accept</button>
                          <button onClick={() => void updateRequestStatus(r._id, 'declined')} className="rounded-md border px-3 py-1 text-sm">Decline</button>
                        </>
                      )}
                      {r.status !== 'requested' && <p className="text-sm text-muted-foreground">{r.status}</p>}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="border-t border-border pt-4">
            <h3 className="text-base font-semibold">Active Jobs</h3>
            <p className="mt-1 text-sm text-muted-foreground">Start accepted jobs, then mark them completed after work is done.</p>

            {requestsLoading ? (
              <p className="mt-3 text-sm text-muted-foreground">Loading active jobs...</p>
            ) : activeJobs.length === 0 ? (
              <p className="mt-3 text-sm text-muted-foreground">No active jobs right now.</p>
            ) : (
              <div className="mt-3 space-y-3">
                {activeJobs.map((job) => (
                  <div key={job._id} className="rounded-md border p-3">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="font-medium">{job.issueTitle}</p>
                        <p className="text-xs text-muted-foreground">{job.requestCode || job._id}</p>
                        <p className="text-xs text-muted-foreground">From: {job.customerId?.fullName || "Customer"}</p>
                        <p className="text-sm text-muted-foreground">{job.scheduledStart ? new Date(job.scheduledStart).toLocaleString() : ""}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <Link href={`/services/${job._id}`} className="rounded-md border px-3 py-1 text-sm">Open</Link>
                        
                        {job.customerAddressFull && (
                          <a
                            href={
                              job.customerAddressFull.lat && job.customerAddressFull.lng
                                ? `https://www.google.com/maps/dir/?api=1&destination=${job.customerAddressFull.lat},${job.customerAddressFull.lng}`
                                : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${job.customerAddressFull.line1}, ${job.customerAddressFull.city}, ${job.customerAddressFull.postalCode}`)}`
                            }
                            target="_blank"
                            rel="noreferrer"
                            className="flex items-center gap-1 rounded-md bg-blue-500/10 px-3 py-1 text-sm font-medium text-blue-600 hover:bg-blue-500/20"
                          >
                            <MapPinned className="h-4 w-4" />
                            Map
                          </a>
                        )}

                        {job.status === "accepted" && (
                          <button
                            onClick={() => void updateRequestStatus(job._id, "in_progress")}
                            className="rounded-md bg-secondary px-3 py-1 text-sm"
                          >
                            Start Job
                          </button>
                        )}
                        {(job.status === "accepted" || job.status === "in_progress") && (
                          <button
                            onClick={() => void updateRequestStatus(job._id, "completed")}
                            className="rounded-md bg-emerald-600 px-3 py-1 text-sm text-white"
                          >
                            Mark Completed
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
            </section>
          )}

          
          {account.role === "admin" && (
            <section id="admin" className="rounded-xl border border-border bg-card p-5 space-y-4">
              <h2 className="text-lg font-semibold">Admin Center</h2>
              <p className="text-sm text-muted-foreground">
                Admin-only tools for verification, moderation, socio-economic tracking, and contact inbox review.
              </p>
              <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
                <Link href="/admin/verifications" className="rounded-lg border border-border p-3 hover:bg-secondary">
                  <p className="font-medium">Verifications</p>
                  <p className="text-xs text-muted-foreground">Review worker docs and category requests.</p>
                </Link>
                <Link href="/admin/moderation" className="rounded-lg border border-border p-3 hover:bg-secondary">
                  <p className="font-medium">Moderation</p>
                  <p className="text-xs text-muted-foreground">Issue warnings and suspend risky accounts.</p>
                </Link>
                <Link href="/admin/socio-economic" className="rounded-lg border border-border p-3 hover:bg-secondary">
                  <p className="font-medium">Socio-Economic</p>
                  <p className="text-xs text-muted-foreground">Track growth and job distribution by city/category.</p>
                </Link>
                <Link href="/admin/support" className="rounded-lg border border-border p-3 hover:bg-secondary">
                  <p className="font-medium">Contact Inbox</p>
                  <p className="text-xs text-muted-foreground">Review user support/contact tickets.</p>
                </Link>
              </div>
            </section>
          )}
          <section id="notifications" className="rounded-xl border border-border bg-card p-5 space-y-4">
        <h2 className="text-lg font-semibold">Recent Notifications</h2>
        {notifications.length === 0 ? (
          <p className="text-sm text-muted-foreground">No notifications yet.</p>
        ) : (
          <div className="space-y-3">
            {notifications.map((notification) => (
              <div key={notification._id} className={`rounded-md border p-3 ${notification.isRead ? 'bg-background' : 'bg-accent/5'}`}>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-medium">{notification.title}</p>
                    <p className="text-sm text-muted-foreground">{notification.body}</p>
                  </div>
                  <div className="flex flex-col items-end gap-2">
                    <span className="text-xs text-muted-foreground">{new Date(notification.createdAt).toLocaleString()}</span>
                    {!notification.isRead && (
                      <button onClick={() => void markNotificationRead(notification._id)} className="rounded-md border px-2 py-1 text-xs font-medium">
                        Mark read
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
          </section>

          {msg && <p className="text-sm text-primary">{msg}</p>}
        </main>
      </div>
    </div>
  );
}
