import React from 'react';
import { MapPin, Building2, CircleDollarSign, GraduationCap, Code2, ArrowRight } from 'lucide-react';

const JobCard = ({ job, onApply }) => {
  const distanceKm = job.distance !== undefined && job.distance !== null ? Math.round(job.distance * 10) / 10 : null;

  return (
    <div className="card group hover:border-primary-200 hover:-translate-y-1">
      <div className="p-6 space-y-4">
        <div className="flex items-start justify-between">
          <div className="space-y-1">
            <h3 className="text-xl font-bold text-slate-900 group-hover:text-primary-600 transition-colors">
              {job.job_role}
            </h3>
            <div className="flex items-center gap-2 text-slate-500 font-medium">
              <Building2 className="w-4 h-4" />
              {job.company_name}
            </div>
          </div>
          <div className="bg-primary-50 text-primary-700 text-xs font-bold px-2.5 py-1 rounded-full uppercase tracking-wider">
            Full Time
          </div>
        </div>

        <div className="grid grid-cols-2 gap-y-3 text-sm">
          <div className="flex items-center gap-2 text-slate-600">
            <CircleDollarSign className="w-4 h-4 text-emerald-500" />
            {job.salary_package}
          </div>
          <div className="flex items-center gap-2 text-slate-600">
            <MapPin className="w-4 h-4 text-rose-500" />
            {job.location} {distanceKm !== null && <span className="text-rose-400">({distanceKm} km)</span>}
          </div>
          <div className="flex items-center gap-2 text-slate-600">
            <Code2 className="w-4 h-4 text-blue-500" />
            <span className="truncate">{job.required_technology}</span>
          </div>
          <div className="flex items-center gap-2 text-slate-600">
            <GraduationCap className="w-4 h-4 text-amber-500" />
            <span className="truncate">{job.eligibility_criteria}</span>
          </div>
        </div>

        <div className="pt-4 flex items-center gap-3">
          <button 
            onClick={onApply}
            className="btn-primary w-full group/btn"
          >
            Apply Now
            <ArrowRight className="w-4 h-4 group-hover/btn:translate-x-1 transition-transform" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default JobCard;
