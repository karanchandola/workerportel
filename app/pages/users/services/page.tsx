"use client";

import { useState, useEffect, useCallback } from 'react';
import { Search, MapPin, RotateCcw } from 'lucide-react';
import PremiumWorkerCard from '@/components/PremiumWorkerCard';
import MultiCategoryFilter from '@/components/MultiCategoryFilter';
import WorkerProfileModal from '@/components/WorkerProfileModal';

const DISTANCE_OPTIONS = [5, 10, 15];
const SAMPLE_LOCATION = { lat: 28.6139, lng: 77.209 };

type ServiceCategory = {
  id: string;
  name: string;
  icon?: string;
};

type Worker = {
  id: string;
  name: string;
  phone: string;
  email: string;
  bio: string;
  rating: number;
  total_jobs: number;
  hourly_rate: number;
  is_verified: boolean;
  is_available: boolean;
  service_category_id: string;
  service_category_ids: string[];
  service_categories?: ServiceCategory;
  distance?: number;
};

type HomeLocation = {
  type?: string;
  coordinates?: [number, number];
};

type MeResponse = {
  account?: {
    homeLocation?: HomeLocation | null;
  } | null;
};

type AddressesResponse = {
  addresses?: Array<{
    isDefault?: boolean;
    location?: {
      coordinates?: [number, number];
    };
  }>;
};

function ServicesPage() {
  const [categories, setCategories] = useState<ServiceCategory[]>([]);
  const [filteredWorkers, setFilteredWorkers] = useState<Worker[]>([]);
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [selectedDistance, setSelectedDistance] = useState<number>(10);
  const [searchQuery, setSearchQuery] = useState('');
  const [locationMode, setLocationMode] = useState<'nearby' | 'all'>('nearby');
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [locationSource, setLocationSource] = useState<'saved-address' | 'browser' | 'sample' | 'unknown'>('unknown');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedWorker, setSelectedWorker] = useState<Worker | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    fetchCategories();

    const loadLocation = async () => {
      try {
        const meRes = await fetch('/api/me', { cache: 'no-store' });
        if (meRes.ok) {
          const meData = (await meRes.json()) as MeResponse;
          const coordinates = meData.account?.homeLocation?.coordinates;

          if (Array.isArray(coordinates) && coordinates.length === 2) {
            setUserLocation({
              lat: coordinates[1],
              lng: coordinates[0],
            });
            setLocationSource('saved-address');
            return;
          }

          const addressesRes = await fetch('/api/me/addresses', { cache: 'no-store' });
          if (addressesRes.ok) {
            const addressesData = (await addressesRes.json()) as AddressesResponse;
            const addresses = addressesData.addresses || [];
            const defaultAddress = addresses.find((address) => address.isDefault) || addresses[0];
            const fallbackCoordinates = defaultAddress?.location?.coordinates;

            if (Array.isArray(fallbackCoordinates) && fallbackCoordinates.length === 2) {
              setUserLocation({
                lat: fallbackCoordinates[1],
                lng: fallbackCoordinates[0],
              });
              setLocationSource('saved-address');
              return;
            }
          }
        }
      } catch {
        // ignore and fall back below
      }

      if (typeof navigator !== 'undefined' && navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
          (position) => {
            setUserLocation({
              lat: position.coords.latitude,
              lng: position.coords.longitude,
            });
            setLocationSource('browser');
          },
          () => {
            setUserLocation(SAMPLE_LOCATION);
            setLocationSource('sample');
          }
        );
      } else {
        setUserLocation(SAMPLE_LOCATION);
        setLocationSource('sample');
      }
    };

    void loadLocation();
  }, []);

  const fetchCategories = async () => {
    try {
      const res = await fetch('/api/categories', { cache: 'no-store' });
      if (!res.ok) return;
      const data = await res.json();
      const parsed = (data.categories || []).map((category: { _id: string; name: string; icon?: string }) => ({
        id: category._id,
        name: category.name,
        icon: category.icon,
      }));
      setCategories(parsed);
    } catch {
      setCategories([]);
    }
  };

  const fetchWorkers = useCallback(async () => {
    if (locationMode === 'nearby' && !userLocation) return;
    setLoading(true);
    setError('');
    try {
      const params = new URLSearchParams();

      if (userLocation) {
        params.set('lat', String(userLocation.lat));
        params.set('lng', String(userLocation.lng));
      }

      if (locationMode === 'nearby') {
        params.set('radiusKm', String(selectedDistance));
      } else {
        params.set('includeAll', 'true');
      }

      if (searchQuery.trim()) {
        params.set('search', searchQuery.trim());
      }

      if (selectedCategories.length === 1) {
        params.set('categoryId', selectedCategories[0]);
      }

      const res = await fetch(`/api/workers?${params.toString()}`, { cache: 'no-store' });
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data?.error || 'Failed to fetch workers');
      }

      const mapped: Worker[] = (data.workers || []).map((w: {
        _id: string;
        bio?: string;
        ratingAvg?: number;
        completedJobs?: number;
        hourlyRate?: number;
        distanceKm?: number;
        currentLocation?: { coordinates?: [number, number] };
        verificationStatus?: string;
        isAvailable?: boolean;
        accountId?: { fullName?: string; phone?: string; email?: string };
        categories?: Array<{ _id: string; name: string; icon?: string }>;
      }) => ({
        id: w._id,
        name: w.accountId?.fullName || 'Worker',
        phone: w.accountId?.phone || '',
        email: w.accountId?.email || '',
        bio: w.bio || '',
        rating: Number(w.ratingAvg || 0),
        total_jobs: Number(w.completedJobs || 0),
        hourly_rate: Number(w.hourlyRate || 0),
        is_verified: w.verificationStatus === 'verified' || w.verificationStatus === 'premium',
        is_available: Boolean(w.isAvailable),
        service_category_id: w.categories?.[0]?._id || '',
        service_category_ids: (w.categories || []).map((category) => category._id),
        distance: Number.isFinite(Number(w.distanceKm))
          ? Number(w.distanceKm)
          : userLocation && Array.isArray(w.currentLocation?.coordinates) && w.currentLocation.coordinates.length === 2
            ? Number(
                Math.round(
                  (Math.acos(
                    Math.sin((userLocation.lat * Math.PI) / 180) *
                      Math.sin((w.currentLocation.coordinates[1] * Math.PI) / 180) +
                      Math.cos((userLocation.lat * Math.PI) / 180) *
                        Math.cos((w.currentLocation.coordinates[1] * Math.PI) / 180) *
                        Math.cos(
                          ((w.currentLocation.coordinates[0] - userLocation.lng) * Math.PI) / 180
                        )
                  ) *
                    6371 *
                    100) /
                    100
                )
              )
            : undefined,
        service_categories: w.categories?.[0]
          ? {
              id: w.categories[0]._id,
              name: w.categories[0].name,
              icon: w.categories[0].icon,
            }
          : undefined,
      }));

      const filteredByMultiCategory =
        selectedCategories.length > 1
          ? mapped.filter((w) => w.service_category_ids.some((categoryId) => selectedCategories.includes(categoryId)))
          : mapped;

      setFilteredWorkers(filteredByMultiCategory);
    } catch (e) {
      setFilteredWorkers([]);
      setError(e instanceof Error ? e.message : 'Failed to fetch workers');
    } finally {
      setLoading(false);
    }
  }, [locationMode, userLocation, selectedDistance, selectedCategories, searchQuery]);

  useEffect(() => {
    void fetchWorkers();
  }, [fetchWorkers]);

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-foreground mb-2">Find Services Near You</h1>
          <p className="text-muted-foreground">
            {locationMode === 'nearby'
              ? 'Browse verified workers in your neighborhood'
              : 'Browse workers across all locations'}
          </p>
          {locationMode === 'nearby' && locationSource === 'saved-address' && (
            <p className="mt-1 text-xs text-muted-foreground">Using your saved default address.</p>
          )}
          {locationMode === 'nearby' && locationSource === 'browser' && (
            <p className="mt-1 text-xs text-muted-foreground">Using browser location.</p>
          )}
          {locationMode === 'nearby' && locationSource === 'sample' && (
            <p className="mt-1 text-xs text-amber-600">Browser location unavailable, using fallback location.</p>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 mb-8">
          <div className="lg:col-span-3 space-y-4">
            <div className="relative">
              <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-muted-foreground w-5 h-5" />
              <input
                type="text"
                placeholder="Search by name or skill..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-12 pr-4 py-3.5 border border-border rounded-lg bg-card text-card-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-accent transition-all"
              />
            </div>

            <div className="flex gap-3 flex-wrap">
              <button
                onClick={() => setLocationMode('nearby')}
                className={`px-4 py-2 rounded-lg font-medium text-sm transition-all ${
                  locationMode === 'nearby'
                    ? 'bg-accent text-accent-foreground shadow-lg'
                    : 'bg-secondary text-secondary-foreground hover:bg-secondary/80'
                }`}
              >
                Use Nearby
              </button>
              <button
                onClick={() => setLocationMode('all')}
                className={`px-4 py-2 rounded-lg font-medium text-sm transition-all ${
                  locationMode === 'all'
                    ? 'bg-accent text-accent-foreground shadow-lg'
                    : 'bg-secondary text-secondary-foreground hover:bg-secondary/80'
                }`}
              >
                Show All Locations
              </button>

              {DISTANCE_OPTIONS.map((distance) => (
                <button
                  key={distance}
                  onClick={() => setSelectedDistance(distance)}
                  disabled={locationMode === 'all'}
                  className={`px-4 py-2 rounded-lg font-medium text-sm transition-all ${
                    selectedDistance === distance
                      ? 'bg-accent text-accent-foreground shadow-lg'
                      : 'bg-secondary text-secondary-foreground hover:bg-secondary/80'
                  } ${locationMode === 'all' ? 'opacity-50 cursor-not-allowed' : ''}`}
                >
                  <MapPin className="w-4 h-4 inline mr-1.5" />
                  Within {distance} km
                </button>
              ))}
            </div>
          </div>

          <div className="lg:col-span-1">
            <MultiCategoryFilter
              categories={categories}
              selectedCategories={selectedCategories}
              onCategoriesChange={setSelectedCategories}
            />
          </div>
        </div>

        <div className="flex justify-between items-center mb-6">
          <p className="text-sm text-muted-foreground font-medium">
            {filteredWorkers.length} workers found
          </p>
          {selectedCategories.length > 0 && (
            <button
              onClick={() => setSelectedCategories([])}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-accent hover:text-accent/80 transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Clear Filters
            </button>
          )}
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="text-center">
              <div className="w-12 h-12 rounded-full border-4 border-border border-t-accent animate-spin mx-auto mb-4"></div>
              <p className="text-muted-foreground">Loading workers...</p>
            </div>
          </div>
        ) : error ? (
          <div className="flex flex-col items-center justify-center py-20 px-4">
            <h3 className="text-2xl font-bold text-foreground mb-2">Unable to load workers</h3>
            <p className="text-muted-foreground text-center max-w-md">{error}</p>
          </div>
        ) : filteredWorkers.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 px-4">
            <div className="text-6xl mb-4">🔍</div>
            <h3 className="text-2xl font-bold text-foreground mb-2">No workers found</h3>
            <p className="text-muted-foreground text-center max-w-md">
              Try adjusting your search filters or distance radius to find more workers
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredWorkers.map((worker, index) => (
              <div key={worker.id} style={{ animationDelay: `${index * 50}ms` }} className="animate-slide-in">
                <PremiumWorkerCard
                  worker={worker}
                  onViewProfile={() => {
                    setSelectedWorker(worker);
                    setIsModalOpen(true);
                  }}
                />
              </div>
            ))}
          </div>
        )}
      </div>

      {selectedWorker && (
        <WorkerProfileModal
          worker={selectedWorker}
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
        />
      )}
    </div>
  );
}

export default ServicesPage;
