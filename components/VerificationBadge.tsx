import { Shield, CheckCircle, Star } from 'lucide-react';

export type VerificationStatus = 'unverified' | 'silver' | 'gold';

interface VerificationBadgeProps {
  status: VerificationStatus;
  rating?: number;
}

const statusConfig = {
  unverified: {
    label: 'Unverified (Basic)',
    color: 'bg-slate-100 text-slate-700 border-slate-200',
    icon: Shield,
    description: 'New profile',
  },
  silver: {
    label: 'Silver (ID checked)',
    color: 'bg-slate-200 text-slate-800 border-slate-300',
    icon: CheckCircle,
    description: 'Identity verified',
  },
  gold: {
    label: 'Gold (Certified)',
    color: 'bg-amber-100 text-amber-800 border-amber-300',
    icon: Star,
    description: '5-star reviews',
  },
};

function VerificationBadge({ status, rating }: VerificationBadgeProps) {
  const config = statusConfig[status];
  const Icon = config.icon;

  return (
    <div className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border ${config.color} transition-all duration-300 hover:shadow-md`}>
      <Icon className="w-3.5 h-3.5" />
      <span>{config.label}</span>
      {status === 'gold' && rating && (
        <span className="ml-1 text-amber-600 font-bold">★ {rating.toFixed(1)}</span>
      )}
    </div>
  );
}

export default VerificationBadge;
