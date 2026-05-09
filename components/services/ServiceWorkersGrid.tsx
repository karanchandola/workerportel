"use client";

import PremiumWorkerCard from "@/components/PremiumWorkerCard";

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
  service_categories?: {
    id: string;
    name: string;
    icon?: string;
  };
  distance?: number;
};

type ServiceWorkersGridProps = {
  workers: Worker[];
  loading: boolean;
  error: string;
  onOpenWorker: (worker: Worker) => void;
};

export function ServiceWorkersGrid({ workers, loading, error, onOpenWorker }: ServiceWorkersGridProps) {
  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="text-center">
          <div className="mx-auto mb-4 h-12 w-12 animate-spin rounded-full border-4 border-border border-t-accent"></div>
          <p className="text-muted-foreground">Loading workers...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center px-4 py-20">
        <h3 className="mb-2 text-2xl font-bold text-foreground">Unable to load workers</h3>
        <p className="max-w-md text-center text-muted-foreground">{error}</p>
      </div>
    );
  }

  if (workers.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center px-4 py-20">
        <div className="mb-4 text-6xl">🔍</div>
        <h3 className="mb-2 text-2xl font-bold text-foreground">No workers found</h3>
        <p className="max-w-md text-center text-muted-foreground">
          Try adjusting your search filters or distance radius to find more workers
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
      {workers.map((worker, index) => (
        <div key={worker.id} style={{ animationDelay: `${index * 50}ms` }} className="animate-slide-in">
          <PremiumWorkerCard worker={worker} onViewProfile={() => onOpenWorker(worker)} />
        </div>
      ))}
    </div>
  );
}
