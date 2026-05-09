"use client";

import { useEffect, useMemo, useState } from 'react';
import { useToast } from './ToastProvider';
import Image from 'next/image';
import { Star, MapPin, Phone, Mail, Clock3 } from 'lucide-react';
import { CategoryIcon } from '../utils/iconMapper';
import VerificationBadge, { VerificationStatus } from './VerificationBadge';
import { ImageUpload } from './ImageUpload';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from './ui/dialog';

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

type ReviewRow = {
  _id: string;
  rating: number;
  comment?: string;
  imageUrls?: string[];
  createdAt?: string;
  fromAccountId?: { fullName?: string };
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
  service_category_id?: string;
  service_category_ids?: string[];
  service_categories?: ServiceCategory;
};

interface WorkerProfileModalProps {
  worker: Worker;
  isOpen: boolean;
  onClose: () => void;
}



function WorkerProfileModal({ worker, isOpen, onClose }: WorkerProfileModalProps) {
  const toast = useToast();
  const [selectedTab, setSelectedTab] = useState<'about' | 'reviews'>('about');
  const [showRequestForm, setShowRequestForm] = useState(false);
  const [customerAddresses, setCustomerAddresses] = useState<CustomerAddress[]>([]);
  const [selectedAddressId, setSelectedAddressId] = useState('');
  const [issueTitle, setIssueTitle] = useState('');
  const [issueDescription, setIssueDescription] = useState('');
  const [issueImages, setIssueImages] = useState<string[]>([]);
  const [requestDate, setRequestDate] = useState('');
  const [startTime, setStartTime] = useState('');
  const [includeEnd, setIncludeEnd] = useState(false);
  const [useDuration, setUseDuration] = useState(true);
  const [durationHours, setDurationHours] = useState(2);
  const [endTime, setEndTime] = useState('');
  const [requestedRadiusKm, setRequestedRadiusKm] = useState(10);
  const [requestMsg, setRequestMsg] = useState('');
  const [workerReviews, setWorkerReviews] = useState<ReviewRow[]>([]);
  const [reviewsLoading, setReviewsLoading] = useState(false);

  const categoryId = worker.service_categories?.id || worker.service_category_id || worker.service_category_ids?.[0] || '';

  const durationChoices = useMemo(
    () => [
      { label: '1 hour', value: 1 },
      { label: '2 hours', value: 2 },
      { label: '3 hours', value: 3 },
      { label: '4 hours', value: 4 },
      { label: '6 hours', value: 6 },
    ],
    []
  );

  useEffect(() => {
    if (!isOpen) return;

    void (async () => {
      try {
        setReviewsLoading(true);
        const res = await fetch(`/api/reviews?workerProfileId=${worker.id}`, { cache: 'no-store' });
        const data = await res.json();
        if (res.ok) {
          setWorkerReviews(data?.reviews || []);
        }
      } catch {
        setWorkerReviews([]);
      } finally {
        setReviewsLoading(false);
      }
    })();

    if (!showRequestForm) return;

    const now = new Date();
    const rounded = new Date(now.getTime());
    rounded.setMinutes(Math.ceil(rounded.getMinutes() / 15) * 15, 0, 0);

    const defaultDate = rounded.toISOString().slice(0, 10);
    const defaultTime = `${String(rounded.getHours()).padStart(2, '0')}:${String(rounded.getMinutes()).padStart(2, '0')}`;

    setRequestDate(defaultDate);
    setStartTime(defaultTime);
    setEndTime(defaultTime);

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
  }, [showRequestForm, isOpen, worker.id]);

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
    <Dialog open={isOpen} onOpenChange={(next) => { if (!next) onClose(); }}>
      <DialogContent className="max-h-[90vh] overflow-y-auto p-0">
        <DialogHeader className="sticky top-0 z-10 bg-card px-6 py-5">
          <DialogTitle className="text-2xl">Worker Profile</DialogTitle>
        </DialogHeader>

        <div className="space-y-6 p-6">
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
              Reviews ({workerReviews.length})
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

              <div className="mt-3 rounded-xl border border-border bg-secondary/30 p-4 text-sm text-foreground">
                <p className="font-medium">Request vs booking</p>
                <p className="mt-1 text-muted-foreground">
                  A request is sent first. It becomes a booking only after the worker accepts it, so it may stay in My Requests until then.
                </p>
              </div>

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
                <div className="space-y-2">
                  <span className="text-xs text-muted-foreground">Issue images (Optional)</span>
                  <ImageUpload urls={issueImages} onChange={setIssueImages} maxFiles={4} />
                </div>

                <div className="rounded-xl border border-border bg-card/50 p-3">
                  <div className="mb-2 flex items-center gap-2">
                    <Clock3 className="h-4 w-4 text-muted-foreground" />
                    <p className="text-sm font-medium">Schedule</p>
                  </div>

                  <div className="grid gap-3 md:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-sm">Date</label>
                      <input
                        type="date"
                        value={requestDate}
                        onChange={(e) => setRequestDate(e.target.value)}
                        className="w-full rounded-lg border bg-background px-3 py-2"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-sm">Start time *</label>
                      <input
                        type="time"
                        value={startTime}
                        onChange={(e) => setStartTime(e.target.value)}
                        className="w-full rounded-lg border bg-background px-3 py-2"
                      />
                    </div>
                  </div>

                  <label className="mt-3 flex items-center gap-2 text-sm">
                    <input
                      type="checkbox"
                      checked={includeEnd}
                      onChange={(e) => setIncludeEnd(e.target.checked)}
                    />
                    Add end time (optional)
                  </label>

                  {includeEnd && (
                    <div className="mt-3 space-y-3">
                      <div className="flex items-center gap-2">
                        <label className="text-sm">
                          <input
                            type="radio"
                            name="endMode"
                            checked={useDuration}
                            onChange={() => setUseDuration(true)}
                            className="mr-1"
                          />
                          Use duration
                        </label>
                        <label className="text-sm">
                          <input
                            type="radio"
                            name="endMode"
                            checked={!useDuration}
                            onChange={() => setUseDuration(false)}
                            className="mr-1"
                          />
                          Pick end time
                        </label>
                      </div>

                      {useDuration ? (
                        <div>
                          <label className="mb-1 block text-sm">Duration</label>
                          <select
                            value={durationHours}
                            onChange={(e) => setDurationHours(Number(e.target.value))}
                            className="w-full rounded-lg border bg-background px-3 py-2"
                          >
                            {durationChoices.map((option) => (
                              <option key={option.value} value={option.value}>
                                {option.label}
                              </option>
                            ))}
                          </select>
                        </div>
                      ) : (
                        <div>
                          <label className="mb-1 block text-sm">End time</label>
                          <input
                            type="time"
                            value={endTime}
                            onChange={(e) => setEndTime(e.target.value)}
                            className="w-full rounded-lg border bg-background px-3 py-2"
                          />
                        </div>
                      )}
                    </div>
                  )}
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

                      if (!issueTitle.trim() || !issueDescription.trim() || !requestDate || !startTime) {
                        setRequestMsg('Please fill title, description, date, and start time');
                        return;
                      }

                      if (!categoryId) {
                        setRequestMsg('Worker category is missing. Please refresh and try again.');
                        return;
                      }

                      const selectedAddress = customerAddresses.find((address) => address._id === selectedAddressId);
                      if (!selectedAddress) {
                        setRequestMsg('Please choose a saved address');
                        return;
                      }

                      const startAt = new Date(`${requestDate}T${startTime}`);
                      if (Number.isNaN(startAt.getTime())) {
                        setRequestMsg('Please enter a valid start date/time');
                        return;
                      }

                      let endAt: Date | undefined;
                      if (includeEnd) {
                        if (useDuration) {
                          endAt = new Date(startAt.getTime() + durationHours * 60 * 60 * 1000);
                        } else {
                          if (!endTime) {
                            setRequestMsg('Please pick an end time or choose duration');
                            return;
                          }
                          endAt = new Date(`${requestDate}T${endTime}`);
                          if (Number.isNaN(endAt.getTime())) {
                            setRequestMsg('Please enter a valid end time');
                            return;
                          }
                        }

                        if (endAt <= startAt) {
                          setRequestMsg('End time must be after start time');
                          return;
                        }
                      }

                      try {
                        const coordinates = selectedAddress.location?.coordinates;
                        if (!Array.isArray(coordinates) || coordinates.length !== 2) {
                          setRequestMsg('Selected address is missing coordinates');
                          return;
                        }

                        const payload = {
                          workerId: worker.id,
                          categoryId,
                          issueTitle: issueTitle.trim(),
                          issueDescription: issueDescription.trim(),
                          issueImageUrls: issueImages,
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
                          scheduledStart: startAt.toISOString(),
                          scheduledEnd: endAt?.toISOString(),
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
                          toast.push({ type: 'error', title: 'Request Failed', message: msg });
                          return;
                        }

                        setRequestMsg('Request sent successfully');
                        toast.push({ type: 'success', title: 'Request Sent', message: 'Worker notified' });
                        setShowRequestForm(false);
                      } catch {
                        setRequestMsg('Failed to send request');
                        toast.push({ type: 'error', title: 'Request Failed', message: 'Network error' });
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
              {reviewsLoading ? (
                <p className="text-sm text-muted-foreground">Loading reviews...</p>
              ) : workerReviews.length === 0 ? (
                <p className="text-sm text-muted-foreground">No reviews yet.</p>
              ) : (
                workerReviews.map((review) => (
                  <div key={review._id} className="bg-secondary/30 rounded-lg p-4 border border-border">
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <p className="font-semibold text-card-foreground text-sm">{review.fromAccountId?.fullName || 'Customer'}</p>
                        <p className="text-xs text-muted-foreground">{review.createdAt ? new Date(review.createdAt).toLocaleDateString() : ''}</p>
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
                    <p className="text-sm text-card-foreground leading-relaxed">{review.comment || 'No comment'}</p>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}

export default WorkerProfileModal;
