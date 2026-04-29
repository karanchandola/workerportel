import { useState } from 'react';
import Image from 'next/image';
import { Star, MapPin, Eye } from 'lucide-react';
import { CategoryIcon } from '../utils/iconMapper';
import VerificationBadge, { VerificationStatus } from './VerificationBadge';

type ServiceCategory = {
  id: string;
  name: string;
  icon?: string;
};

type Worker = {
  id: string;
  name: string;
  bio: string;
  rating: number;
  total_jobs: number;
  hourly_rate: number;
  is_verified: boolean;
  profile_image?: string;
  distance?: number;
  service_categories?: ServiceCategory;
};

interface PremiumWorkerCardProps {
  worker: Worker;
  onViewProfile: () => void;
}

function PremiumWorkerCard({ worker, onViewProfile }: PremiumWorkerCardProps) {
  const [isHovered, setIsHovered] = useState(false);

  const getVerificationStatus = (): VerificationStatus => {
    if (worker.rating >= 4.8 && worker.total_jobs >= 50) {
      return 'gold';
    } else if (worker.is_verified) {
      return 'silver';
    }
    return 'unverified';
  };

  return (
    <div
      className="group relative"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div className="absolute inset-0 bg-linear-to-r from-blue-500/20 via-purple-500/20 to-pink-500/20 rounded-xl blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 -z-10"></div>

      <div
        className={`relative bg-card border border-border rounded-xl overflow-hidden transition-all duration-500 transform ${
          isHovered ? 'shadow-2xl -translate-y-2' : 'shadow-lg'
        }`}
        style={{
          transform: isHovered ? 'translateY(-8px) rotateX(5deg)' : 'translateY(0)',
          perspective: '1200px',
        }}
      >
        <div className="relative h-32 bg-linear-to-br from-blue-500 via-purple-500 to-pink-500 overflow-hidden">
          <div className="absolute inset-0 opacity-30 backdrop-blur-3xl"></div>

          <div className="absolute inset-0 bg-linear-to-t from-card to-transparent"></div>

          <div className="absolute top-3 right-3">
            <VerificationBadge status={getVerificationStatus()} rating={worker.rating} />
          </div>

          <div className="absolute bottom-3 left-3 flex items-center gap-2">
            <div className="w-14 h-14 rounded-xl bg-white shadow-lg flex items-center justify-center text-2xl border-2 border-card overflow-hidden">
              {worker.profile_image ? (
                <Image src={worker.profile_image} alt={worker.name} width={56} height={56} className="w-full h-full object-cover" />
              ) : (
                '👤'
              )}
            </div>
          </div>

          <div className="absolute bottom-3 right-3 flex items-center gap-1 bg-white/90 backdrop-blur-sm px-2.5 py-1.5 rounded-lg shadow-md">
            <MapPin className="w-3.5 h-3.5 text-red-500" />
            <span className="text-xs font-bold text-gray-900">
              {worker.distance !== undefined && worker.distance !== null
                ? `${worker.distance.toFixed(1)}km`
                : 'N/A'}
            </span>
          </div>
        </div>

        <div className="p-4 space-y-3">
          <div>
            <h3 className="text-lg font-bold text-card-foreground truncate">{worker.name}</h3>
            <p className="text-xs text-muted-foreground flex items-center gap-1 mt-1">
              <CategoryIcon iconName={worker.service_categories?.icon || 'wrench'} className="w-3.5 h-3.5" />
              {worker.service_categories?.name}
            </p>
          </div>

          <p className="text-sm text-muted-foreground line-clamp-2 leading-relaxed min-h-9">
            {worker.bio || 'Professional service provider ready to assist you.'}
          </p>

          <div className="grid grid-cols-3 gap-2 pt-2">
            <div className="text-center p-2 bg-secondary/50 rounded-lg">
              <p className="text-sm font-bold text-card-foreground">{worker.total_jobs}</p>
              <p className="text-xs text-muted-foreground">Jobs</p>
            </div>
            <div className="text-center p-2 bg-secondary/50 rounded-lg flex flex-col items-center justify-center">
              <div className="flex items-center gap-0.5">
                <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
                <span className="text-sm font-bold text-card-foreground">{worker.rating.toFixed(1)}</span>
              </div>
              <p className="text-xs text-muted-foreground">Rating</p>
            </div>
            <div className="text-center p-2 bg-secondary/50 rounded-lg">
              <p className="text-sm font-bold text-card-foreground">₹{worker.hourly_rate}</p>
              <p className="text-xs text-muted-foreground">/hr</p>
            </div>
          </div>

          <button
            onClick={onViewProfile}
            className={`w-full px-4 py-3 rounded-lg font-semibold text-sm flex items-center justify-center gap-2 transition-all duration-300 ${
              isHovered
                ? 'bg-accent text-accent-foreground shadow-lg'
                : 'bg-secondary text-secondary-foreground hover:bg-secondary/80'
            }`}
          >
            <Eye className="w-4 h-4" />
            View Profile
          </button>
        </div>

        <div
          className={`absolute inset-0 pointer-events-none rounded-xl border-2 border-accent opacity-0 group-hover:opacity-100 transition-opacity duration-300`}
        ></div>
      </div>
    </div>
  );
}

export default PremiumWorkerCard;
