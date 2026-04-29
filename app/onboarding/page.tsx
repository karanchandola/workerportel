"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useUser } from "@clerk/nextjs";

type Category = {
  _id: string;
  name: string;
};

export default function OnboardingPage() {
  const router = useRouter();
  const { isLoaded, isSignedIn } = useUser();

  const [role, setRole] = useState<"user" | "worker">("user");
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [bio, setBio] = useState("");
  const [hourlyRate, setHourlyRate] = useState(0);
  const [categories, setCategories] = useState<Category[]>([]);
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [categoriesError, setCategoriesError] = useState("");
  const [error, setError] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    const load = async () => {
      const meRes = await fetch("/api/me", { cache: "no-store" });
      const me = await meRes.json();
      if (me?.account) {
        router.replace("/");
        return;
      }

      try {
        const categoryRes = await fetch("/api/categories", { cache: "no-store" });
        if (categoryRes.ok) {
          const data = await categoryRes.json();
          setCategories(data.categories || []);
          setCategoriesError("");
        } else {
          setCategories([]);
          setCategoriesError("Service categories are unavailable right now. You can finish setup and update categories later.");
        }
      } catch {
        setCategories([]);
        setCategoriesError("Service categories are unavailable right now. You can finish setup and update categories later.");
      }
    };

    if (isLoaded && isSignedIn) {
      void load();
    }
  }, [isLoaded, isSignedIn, router]);

  const canSubmit = useMemo(() => {
    if (!fullName.trim()) return false;
    if (role === "worker") {
      return hourlyRate > 0 && (categories.length === 0 || selectedCategories.length > 0);
    }
    return true;
  }, [fullName, role, hourlyRate, selectedCategories, categories.length]);

  const handleHourlyRateChange = (value: string) => {
    const normalized = value.replace(/\D/g, "").replace(/^0+(?=\d)/, "");
    setHourlyRate(normalized ? Number(normalized) : 0);
  };

  const getBrowserLocation = () =>
    new Promise<{ type: "Point"; coordinates: [number, number] }>((resolve, reject) => {
      if (!navigator.geolocation) {
        reject(new Error("Geolocation is not supported in this browser"));
        return;
      }

      navigator.geolocation.getCurrentPosition(
        (position) => {
          resolve({
            type: "Point",
            coordinates: [position.coords.longitude, position.coords.latitude],
          });
        },
        () => reject(new Error("Unable to fetch current location. Please allow location access.")),
        { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
      );
    });

  const onSubmit = async () => {
    try {
      setError("");
      setIsSaving(true);

      const payload: Record<string, unknown> = {
        role,
        fullName,
        phone,
      };

      if (role === "worker") {
        const currentLocation = await getBrowserLocation();
        payload.bio = bio;
        payload.hourlyRate = hourlyRate;
        payload.categories = selectedCategories;
        payload.currentLocation = currentLocation;
        payload.homeLocation = currentLocation;
      }

      const res = await fetch("/api/onboarding", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data?.error || "Failed to complete onboarding");
      }

      router.replace(role === "worker" ? "/" : "/pages/users/services");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong");
    } finally {
      setIsSaving(false);
    }
  };

  if (!isLoaded) {
    return <div className="p-6">Loading...</div>;
  }

  if (!isSignedIn) {
    return <div className="p-6">Please sign in first.</div>;
  }

  return (
    <div className="mx-auto mt-10 max-w-2xl rounded-xl border border-border bg-card p-6">
      <h1 className="text-2xl font-bold text-card-foreground">Complete Your Profile</h1>
      <p className="mt-1 text-sm text-muted-foreground">Choose your role to start using the platform.</p>

      <div className="mt-6 grid grid-cols-2 gap-3">
        <button
          className={`rounded-lg border px-4 py-2 text-sm ${role === "user" ? "bg-accent text-accent-foreground" : "bg-background"}`}
          onClick={() => setRole("user")}
        >
          Customer
        </button>
        <button
          className={`rounded-lg border px-4 py-2 text-sm ${role === "worker" ? "bg-accent text-accent-foreground" : "bg-background"}`}
          onClick={() => setRole("worker")}
        >
          Worker
        </button>
      </div>

      <div className="mt-5 space-y-4">
        <div>
          <label className="mb-1 block text-sm font-medium">Full Name</label>
          <input
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            className="w-full rounded-lg border bg-background px-3 py-2"
            placeholder="Enter your full name"
          />
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium">Phone</label>
          <input
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="w-full rounded-lg border bg-background px-3 py-2"
            placeholder="Enter your phone"
          />
        </div>

        {role === "worker" && (
          <>
            <div>
              <label className="mb-1 block text-sm font-medium">Bio</label>
              <textarea
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                className="w-full rounded-lg border bg-background px-3 py-2"
                rows={3}
                placeholder="Describe your skills"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium">Hourly Rate (INR)</label>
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
              <label className="mb-2 block text-sm font-medium">Service Categories</label>
              {categoriesError && (
                <p className="mb-2 text-xs text-amber-600">{categoriesError}</p>
              )}
              <div className="grid grid-cols-2 gap-2">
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
          </>
        )}

        {error && <p className="text-sm text-red-600">{error}</p>}

        <button
          type="button"
          onClick={onSubmit}
          disabled={!canSubmit || isSaving}
          className="w-full rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground disabled:opacity-60"
        >
          {isSaving ? "Saving..." : "Finish Setup"}
        </button>
      </div>
    </div>
  );
}
