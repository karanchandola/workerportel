"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { PageHeader } from "@/components/PageHeader";
import { Card, CardContent } from "@/components/ui/card";

type Account = {
  _id: string;
  role: "user" | "worker" | "admin";
  fullName: string;
  email: string;
  phone?: string;
};

type WorkerProfile = {
  bio?: string;
  hourlyRate?: number;
  yearsExperience?: number;
  serviceRadiusKm?: number;
  isAvailable?: boolean;
  verificationStatus?: string;
  categories?: Array<{ _id: string; name: string }>;
};

type Address = {
  _id: string;
  label: string;
  line1: string;
  city: string;
  isDefault?: boolean;
};

export default function DashboardProfilePage() {
  const [account, setAccount] = useState<Account | null>(null);
  const [workerProfile, setWorkerProfile] = useState<WorkerProfile | null>(null);
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await fetch("/api/me", { cache: "no-store" });
        const data = await res.json();
        setAccount(data?.account || null);
        setWorkerProfile(data?.workerProfile || null);

        const addressesRes = await fetch("/api/me/addresses", { cache: "no-store" });
        const addressesData = await addressesRes.json();
        setAddresses(addressesData?.addresses || []);
      } finally {
        setLoading(false);
      }
    };

    void load();
  }, []);

  if (loading) {
    return <div className="mx-auto max-w-4xl px-4 py-8">Loading profile...</div>;
  }

  if (!account) {
    return <div className="mx-auto max-w-4xl px-4 py-8">Please sign in to view your profile.</div>;
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6 px-4 py-8">
      <PageHeader
        eyebrow="Dashboard"
        title="Profile"
        description="Your account details, worker settings, and saved addresses."
      />

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardContent className="p-5">
          <h2 className="text-lg font-semibold">Account</h2>
          <div className="mt-4 space-y-2 text-sm">
            <p><span className="font-medium">Name:</span> {account.fullName}</p>
            <p><span className="font-medium">Email:</span> {account.email}</p>
            <p><span className="font-medium">Phone:</span> {account.phone || "Not set"}</p>
            <p><span className="font-medium">Role:</span> {account.role}</p>
          </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5">
          <h2 className="text-lg font-semibold">Worker Overview</h2>
          {workerProfile ? (
            <div className="mt-4 space-y-2 text-sm">
              <p><span className="font-medium">Status:</span> {workerProfile.verificationStatus || "unverified"}</p>
              <p><span className="font-medium">Hourly rate:</span> ₹{workerProfile.hourlyRate || 0}</p>
              <p><span className="font-medium">Experience:</span> {workerProfile.yearsExperience || 0} years</p>
              <p><span className="font-medium">Service radius:</span> {workerProfile.serviceRadiusKm || 0} km</p>
              <p><span className="font-medium">Availability:</span> {workerProfile.isAvailable ? "Available" : "Offline"}</p>
            </div>
          ) : (
            <p className="mt-4 text-sm text-muted-foreground">No worker profile available for this account.</p>
          )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardContent className="p-5">
        <h2 className="text-lg font-semibold">Saved Addresses</h2>
        {addresses.length === 0 ? (
          <p className="mt-3 text-sm text-muted-foreground">No saved addresses yet.</p>
        ) : (
          <div className="mt-4 grid gap-3 md:grid-cols-2">
            {addresses.map((address) => (
              <div key={address._id} className="rounded-lg border border-border p-4 text-sm">
                <p className="font-medium">{address.label}{address.isDefault ? " (Default)" : ""}</p>
                <p className="text-muted-foreground">{address.line1}</p>
                <p className="text-muted-foreground">{address.city}</p>
              </div>
            ))}
          </div>
        )}
        </CardContent>
      </Card>
    </div>
  );
}