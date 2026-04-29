"use client";

import { useEffect, useState } from 'react';
import { useToast } from './ToastProvider';
import Image from 'next/image';
import { X, Star, MapPin, Phone, Mail } from 'lucide-react';
import { CategoryIcon } from '../utils/iconMapper';
import VerificationBadge, { VerificationStatus } from './VerificationBadge';

type ServiceCategory = {
  id: string;
  name: string;
  icon?: string;
};

type CustomerAddress = {
  _id: string;
  label: string;
  line1: string;
  city: string;
  state: string;
  postalCode: string;
  country?: string;
  location?: { type?: string; coordinates?: [number, number] };
  isDefault?: boolean;
};

type Worker = {
  id: string;
  name: string;
  phone: string;
  email: string;
  bio: string;
  profile_image?: string;
  rating: number;
  total_jobs: number;
  hourly_rate: number;
  is_verified: boolean;
  distance?: number;
  service_categories?: ServiceCategory;
};

interface WorkerProfileModalProps {
  worker: Worker;
  isOpen: boolean;
  onClose: () => void;
}

const sampleReviews = [
  {
    id: 1,
    author: 'Priya Sharma',
    rating: 5,
    date: '2 weeks ago',
    text: 'Excellent work! Very professional and completed the job on time. Highly recommended!',
    avatar: '👩',
  },
  {
    id: 2,
    author: 'Amit Patel',
    rating: 5,
    date: '1 month ago',
    text: 'Great electrician. Fixed all electrical issues in my new apartment. Very knowledgeable!',
    avatar: '👨',
  },
  {
    id: 3,
    author: 'Neha Verma',
    rating: 4,
    date: '1 month ago',
    text: 'Good service. Quick response and reasonable pricing. Would hire again.',
    avatar: '👩',
  },
];

function WorkerProfileModal({ worker, isOpen, onClose }: WorkerProfileModalProps) {
  const [selectedTab, setSelectedTab] = useState<'about' | 'reviews'>('about');
  const [showRequestForm, setShowRequestForm] = useState(false);
  const [customerAddresses, setCustomerAddresses] = useState<CustomerAddress[]>([]);
  const [selectedAddressId, setSelectedAddressId] = useState('');
  const [issueTitle, setIssueTitle] = useState('');
  const [issueDescription, setIssueDescription] = useState('');
  const [scheduledStart, setScheduledStart] = useState('');
  const [scheduledEnd, setScheduledEnd] = useState('');
  const [requestedRadiusKm, setRequestedRadiusKm] = useState(10);
  const [requestMsg, setRequestMsg] = useState('');

  useEffect(() => {
    if (!showRequestForm || !isOpen) return;

    void (async () => {
      try {
        const res = await fetch('/api/me/addresses', { cache: 'no-store' });
        const data = await res.json();
        const addresses = (data?.addresses || []) as CustomerAddress[];
        setCustomerAddresses(addresses);
        const defaultAddress = addresses.find((address) => address.isDefault) || addresses[0];
        setSelectedAddressId(defaultAddress?._id || '');
      } catch {
        setCustomerAddresses([]);
        setSelectedAddressId('');
      }
    })();
  }, [showRequestForm, isOpen]);

  if (!isOpen) return null;

  const getVerificationStatus = (): VerificationStatus => {
    if (worker.rating >= 4.8 && worker.total_jobs >= 50) {
      return 'gold';
    } else if (worker.is_verified) {
      return 'silver';
    }
    return 'unverified';
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fade-in">
      <div className="bg-card rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto animate-slide-in">
        <div className="sticky top-0 bg-card border-b border-border px-6 py-4 flex items-center justify-between">
          <h2 className="text-2xl font-bold text-card-foreground">Worker Profile</h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-secondary rounded-lg transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          <div className="flex gap-6">
            <div className="w-24 h-24 rounded-2xl bg-linear-to-br from-blue-400 via-purple-400 to-pink-400 flex items-center justify-center text-4xl shadow-lg shrink-0">
              {worker.profile_image ? <Image src={worker.profile_image} alt={worker.name} width={96} height={96} className="w-full h-full rounded-2xl object-cover" /> : '👤'}
            </div>

            <div className="flex-1 space-y-3">
              <div>
                <h3 className="text-2xl font-bold text-card-foreground mb-1">{worker.name}</h3>
                <p className="text-sm text-muted-foreground flex items-center gap-1">
                  <CategoryIcon iconName={worker.service_categories?.icon || 'wrench'} className="w-4 h-4" />
                  {worker.service_categories?.name}
                </p>
              </div>

              <div className="flex items-center gap-2">
                <VerificationBadge
                  status={getVerificationStatus()}
                  rating={worker.rating}
                />
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  onClick={() => window.location.href = `tel:${worker.phone}`}
                  className="px-4 py-2 bg-accent text-accent-foreground rounded-lg hover:opacity-90 transition-opacity flex items-center gap-2 text-sm font-medium"
                >
                  <Phone className="w-4 h-4" />
                  Call Now
                </button>
                <button
                  onClick={() => window.location.href = `mailto:${worker.email}`}
                  className="px-4 py-2 bg-secondary text-secondary-foreground rounded-lg hover:opacity-90 transition-opacity flex items-center gap-2 text-sm font-medium"
                >
                  <Mail className="w-4 h-4" />
                  Email
                </button>
                <button
                  onClick={() => setShowRequestForm(true)}
                  className="px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:opacity-90 transition-opacity flex items-center gap-2 text-sm font-medium"
                >
                  Request Service
                </button>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div className="bg-secondary/50 rounded-lg p-4 text-center">
              <p className="text-2xl font-bold text-card-foreground">{worker.total_jobs}</p>
              <p className="text-xs text-muted-foreground">Jobs Completed</p>
            </div>
            <div className="bg-secondary/50 rounded-lg p-4 text-center">
              <p className="text-2xl font-bold text-card-foreground flex items-center justify-center gap-1">
                <Star className="w-5 h-5 text-amber-400 fill-amber-400" />
                {worker.rating.toFixed(1)}
              </p>
              <p className="text-xs text-muted-foreground">Average Rating</p>
            </div>
            <div className="bg-secondary/50 rounded-lg p-4 text-center">
              <p className="text-2xl font-bold text-card-foreground">₹{worker.hourly_rate}</p>
              <p className="text-xs text-muted-foreground">Hourly Rate</p>
            </div>
          </div>

          <div className="flex gap-2 border-b border-border">
            <button
              onClick={() => setSelectedTab('about')}
              className={`px-4 py-3 font-medium text-sm border-b-2 transition-colors ${
                selectedTab === 'about'
                  ? 'border-accent text-accent'
                  : 'border-transparent text-muted-foreground hover:text-card-foreground'
              }`}
            >
              About
            </button>
            <button
              onClick={() => setSelectedTab('reviews')}
              className={`px-4 py-3 font-medium text-sm border-b-2 transition-colors ${
                selectedTab === 'reviews'
                  ? 'border-accent text-accent'
                  : 'border-transparent text-muted-foreground hover:text-card-foreground'
              }`}
            >
              Reviews ({sampleReviews.length})
            </button>
          </div>

          {selectedTab === 'about' && (
            <div className="space-y-4">
              <div>
                <h4 className="font-semibold text-card-foreground mb-2">Bio</h4>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {worker.bio || 'Experienced professional with a passion for quality work and customer satisfaction.'}
                </p>
              </div>

              <div>
                <h4 className="font-semibold text-card-foreground mb-3">Contact Information</h4>
                <div className="space-y-2 text-sm">
                  <div className="flex items-center gap-3">
                    <Phone className="w-4 h-4 text-muted-foreground" />
                    <span className="text-muted-foreground">{worker.phone}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <Mail className="w-4 h-4 text-muted-foreground" />
                    <span className="text-muted-foreground break-all">{worker.email}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <MapPin className="w-4 h-4 text-muted-foreground" />
                    <span className="text-muted-foreground">
                      {worker.distance !== undefined && worker.distance !== null
                        ? `${worker.distance.toFixed(1)} km away`
                        : 'Location available'}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {showRequestForm && (
            <div className="p-4 border-t border-border">
              <h3 className="text-lg font-semibold">Request Service</h3>
              <p className="text-sm text-muted-foreground">Request this worker for a specific date/time and describe the issue.</p>

              <div className="mt-3 grid gap-3">
                <label className="text-sm font-medium">Select your address</label>
                <select
                  value={selectedAddressId}
                  onChange={(e) => setSelectedAddressId(e.target.value)}
                  className="rounded-lg border bg-background px-3 py-2"
                >
                  <option value="">Choose an address</option>
                  {customerAddresses.map((address) => (
                    <option key={address._id} value={address._id}>
                      {address.label} - {address.line1}, {address.city}
                    </option>
                  ))}
                </select>

                <input placeholder="Issue title" value={issueTitle} onChange={(e) => setIssueTitle(e.target.value)} className="rounded-lg border bg-background px-3 py-2" />
                <textarea placeholder="Describe the issue" value={issueDescription} onChange={(e) => setIssueDescription(e.target.value)} rows={3} className="rounded-lg border bg-background px-3 py-2" />

                <div className="grid grid-cols-2 gap-2">
                  <label className="text-sm">Start</label>
                  <input type="datetime-local" value={scheduledStart} onChange={(e) => setScheduledStart(e.target.value)} className="rounded-lg border bg-background px-3 py-2" />
                  <label className="text-sm">End (optional)</label>
                  <input type="datetime-local" value={scheduledEnd} onChange={(e) => setScheduledEnd(e.target.value)} className="rounded-lg border bg-background px-3 py-2" />
                </div>

                <label className="text-sm">Preferred radius</label>
                <select value={requestedRadiusKm} onChange={(e) => setRequestedRadiusKm(Number(e.target.value))} className="rounded-lg border bg-background px-3 py-2 w-40">
                  <option value={5}>5 km</option>
                  <option value={10}>10 km</option>
                  <option value={15}>15 km</option>
                </select>

                {requestMsg && <p className="text-sm text-red-600">{requestMsg}</p>}

                <div className="flex gap-2">
                  <button
                    onClick={async () => {
                      setRequestMsg('');
                      if (!issueTitle || !issueDescription || !scheduledStart) {
                        setRequestMsg('Please fill title, description, and start time');
                        return;
                      }

                      const selectedAddress = customerAddresses.find((address) => address._id === selectedAddressId);
                      if (!selectedAddress) {
                        setRequestMsg('Please choose a saved address');
                        return;
                      }

                      try {
                        const coordinates = selectedAddress.location?.coordinates;
                        if (!Array.isArray(coordinates) || coordinates.length !== 2) {
                          setRequestMsg('Selected address is missing coordinates');
                          return;
                        }

                        const payload = {
                          workerId: worker.id,
                          categoryId: worker.service_categories?.id,
                          issueTitle,
                          issueDescription,
                          addressId: selectedAddress._id,
                          address: {
                            line1: selectedAddress.line1,
                            city: selectedAddress.city,
                            state: selectedAddress.state,
                            postalCode: selectedAddress.postalCode,
                            country: selectedAddress.country || 'India',
                            lat: coordinates[1],
                            lng: coordinates[0],
                          },
                          requestedRadiusKm,
                          scheduledStart,
                          scheduledEnd,
                        };

                        const res = await fetch('/api/requests', {
                          method: 'POST',
                          headers: { 'Content-Type': 'application/json' },
                          body: JSON.stringify(payload),
                        });

                        const data = await res.json();
                        if (!res.ok) {
                          const msg = data?.error || 'Failed to create request';
                          setRequestMsg(msg);
                          try { useToast().push({ type: 'error', title: 'Request Failed', message: msg }); } catch {}
                          return;
                        }

                        setRequestMsg('Request sent successfully');
                        try { useToast().push({ type: 'success', title: 'Request Sent', message: 'Worker notified' }); } catch {}
                        setShowRequestForm(false);
                      } catch {
                        setRequestMsg('Failed to send request');
                        try { useToast().push({ type: 'error', title: 'Request Failed', message: 'Network error' }); } catch {}
                      }
                    }}
                    className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground"
                  >
                    Send Request
                  </button>

                  <button onClick={() => setShowRequestForm(false)} className="rounded-lg border px-4 py-2 text-sm font-semibold">Cancel</button>
                </div>
              </div>
            </div>
          )}

          {selectedTab === 'reviews' && (
            <div className="space-y-4">
              {sampleReviews.map((review) => (
                <div key={review.id} className="bg-secondary/30 rounded-lg p-4 border border-border">
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex items-center gap-3">
                      <div className="text-2xl">{review.avatar}</div>
                      <div>
                        <p className="font-semibold text-card-foreground text-sm">{review.author}</p>
                        <p className="text-xs text-muted-foreground">{review.date}</p>
                      </div>
                    </div>
                    <div className="flex gap-0.5">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star
                          key={i}
                          className={`w-4 h-4 ${
                            i < review.rating
                              ? 'text-amber-400 fill-amber-400'
                              : 'text-muted-foreground'
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                  <p className="text-sm text-card-foreground leading-relaxed">{review.text}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default WorkerProfileModal;
