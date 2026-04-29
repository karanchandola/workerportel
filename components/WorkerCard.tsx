import { Star, MapPin, Phone, Mail, CheckCircle, Briefcase, DollarSign } from 'lucide-react';
import { CategoryIcon } from '../utils/iconMapper';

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
  distance?: number;
  service_categories?: ServiceCategory;
};

interface WorkerCardProps {
  worker: Worker;
}

function WorkerCard({ worker }: WorkerCardProps) {
  const handleContact = (type: 'phone' | 'email') => {
    if (type === 'phone') {
      window.location.href = `tel:${worker.phone}`;
    } else {
      window.location.href = `mailto:${worker.email}`;
    }
  };

  return (
    <div className="group bg-white rounded-2xl shadow-md hover:shadow-2xl transition-all duration-300 overflow-hidden border border-gray-100 hover:border-teal-300 hover:-translate-y-1">
      <div className="relative h-48 bg-linear-to-br from-teal-500 via-blue-500 to-cyan-500 overflow-hidden">
        <div className="absolute inset-0 opacity-20 bg-[radial-gradient(circle_at_50%_120%,rgba(255,255,255,0.8),transparent)]"></div>

        <div className="absolute top-4 right-4 flex gap-2">
          {worker.is_verified && (
            <div className="bg-white rounded-full px-3 py-1 flex items-center gap-1 shadow-lg">
              <CheckCircle className="w-4 h-4 text-green-500" />
              <span className="text-xs font-semibold text-gray-700">Verified</span>
            </div>
          )}
        </div>

        <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between">
          <div className="bg-white/95 backdrop-blur-sm rounded-xl px-3 py-2 flex items-center gap-2 shadow-lg">
            <CategoryIcon iconName={worker.service_categories?.icon || 'wrench'} className="w-5 h-5 text-teal-600" />
            <span className="font-semibold text-gray-900 text-sm">
              {worker.service_categories?.name || 'Service'}
            </span>
          </div>

          {worker.distance !== undefined && (
            <div className="bg-white/95 backdrop-blur-sm rounded-xl px-3 py-2 flex items-center gap-1 shadow-lg">
              <MapPin className="w-4 h-4 text-red-500" />
              <span className="font-bold text-gray-900 text-sm">
                {worker.distance.toFixed(1)} km
              </span>
            </div>
          )}
        </div>
      </div>

      <div className="p-5">
        <div className="mb-3">
          <h3 className="text-xl font-bold text-gray-900 mb-1">{worker.name}</h3>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1">
              <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
              <span className="font-bold text-gray-900">{worker.rating.toFixed(1)}</span>
            </div>
            <div className="flex items-center gap-1 text-gray-600">
              <Briefcase className="w-4 h-4" />
              <span className="text-sm">{worker.total_jobs} jobs</span>
            </div>
            <div className="flex items-center gap-1 text-teal-600">
              <DollarSign className="w-4 h-4" />
              <span className="text-sm font-semibold">₹{worker.hourly_rate}/hr</span>
            </div>
          </div>
        </div>

        <p className="text-gray-600 text-sm mb-4 line-clamp-2 leading-relaxed">
          {worker.bio || 'Experienced professional ready to help with your service needs.'}
        </p>

        <div className="flex gap-2">
          <button
            onClick={() => handleContact('phone')}
            className="flex-1 bg-teal-600 hover:bg-teal-700 text-white font-semibold py-2.5 px-4 rounded-xl transition-colors duration-200 flex items-center justify-center gap-2 shadow-sm hover:shadow-md"
          >
            <Phone className="w-4 h-4" />
            Call Now
          </button>
          <button
            onClick={() => handleContact('email')}
            className="bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold py-2.5 px-4 rounded-xl transition-colors duration-200 flex items-center justify-center shadow-sm hover:shadow-md"
          >
            <Mail className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="absolute inset-0 pointer-events-none rounded-2xl ring-2 ring-teal-500 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
    </div>
  );
}

export default WorkerCard;
