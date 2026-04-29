import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { MapPin, Search, Filter, Loader2 } from 'lucide-react';
import JobCard from '../components/JobCard';
import ApplicationFlow from '../components/ApplicationFlow';
import toast from 'react-hot-toast';

const Home = ({ user }) => {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [location, setLocation] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedJob, setSelectedJob] = useState(null);
  const [showApplyModal, setShowApplyModal] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [filterTech, setFilterTech] = useState('');

  useEffect(() => {
    // Automatically detect location on initial load
    detectLocation();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      fetchJobs();
    }, 500);

    return () => clearTimeout(delayDebounceFn);
  }, [location, searchQuery]);

  const fetchJobs = async () => {
    setLoading(true);
    try {
      let url = 'http://localhost:8000/api/jobs.php?';
      if (location) url += `lat=${location.lat}&lng=${location.lng}&`;
      if (searchQuery) url += `search=${encodeURIComponent(searchQuery)}`;

      const response = await axios.get(url);
      setJobs(response.data.data || []);
    } catch (error) {
      toast.error("Failed to fetch jobs");
    } finally {
      setLoading(false);
    }
  };

  // Ahmedabad default fallback coordinates (used when permission denied)
  const FALLBACK_LAT = 23.0225;
  const FALLBACK_LNG = 72.5714;

  const detectLocation = () => {
    if ("geolocation" in navigator) {
      toast.loading("Detecting location...", { id: 'geo' });

      navigator.geolocation.getCurrentPosition(
        (position) => {
          // SUCCESS: use real GPS coordinates
          setLocation({
            lat: position.coords.latitude,
            lng: position.coords.longitude
          });
          toast.success("Location detected! Showing nearest jobs.", { id: 'geo' });
        },
        (error) => {
          console.error("Geo Error:", error);
          toast.dismiss('geo');

          // Manual Fallback
          const manual = prompt("Could not detect automatically. Please enter your location (City/Area):", "Ahmedabad");
          if (manual) {
            const manualLower = manual.toLowerCase();
            let coords = null;
            
            if (manualLower.includes('nikol')) coords = { lat: 23.0469, lng: 72.6430 };
            else if (manualLower.includes('iscon')) coords = { lat: 23.0270, lng: 72.5065 };
            else if (manualLower.includes('mumbai')) coords = { lat: 19.0760, lng: 72.8777 };
            else if (manualLower.includes('bangalore')) coords = { lat: 12.9716, lng: 77.5946 };
            else if (manualLower.includes('hyderabad')) coords = { lat: 17.3850, lng: 78.4867 };
            else if (manualLower.includes('chennai')) coords = { lat: 13.0827, lng: 80.2707 };
            else if (manualLower.includes('delhi')) coords = { lat: 28.7041, lng: 77.1025 };
            else if (manualLower.includes('pune')) coords = { lat: 18.5204, lng: 73.8567 };
            else coords = { lat: FALLBACK_LAT, lng: FALLBACK_LNG }; // Default to Ahmedabad

            setLocation(coords);
            toast.success(`Showing jobs near ${manual}`);
          } else {
            toast.error(`Location error: ${error.message}`);
            setLocation({ lat: FALLBACK_LAT, lng: FALLBACK_LNG });
          }
        },
        { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 }
      );
    } else {
      // Browser has no geolocation support — fall back to Ahmedabad
      setLocation({ lat: FALLBACK_LAT, lng: FALLBACK_LNG });
      toast("Geolocation not supported. Showing jobs near Ahmedabad.", { icon: '📍' });
    }
  };

  const handleApply = (job) => {
    if (!user) {
      toast.error("Please login to apply");
      // Redirect logic can be added here
      return;
    }
    setSelectedJob(job);
    setShowApplyModal(true);
  };

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Hero Section */}
      <section className="bg-gradient-to-br from-primary-600 to-primary-800 rounded-2xl sm:rounded-3xl px-4 py-6 sm:p-8 md:p-16 text-white text-center space-y-4 sm:space-y-6 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-full opacity-10 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')]"></div>
        <h1 className="text-2xl sm:text-4xl md:text-6xl font-extrabold tracking-tight">Find Your Dream Job Near You</h1>
        <p className="text-primary-100 text-sm sm:text-lg md:text-xl max-w-2xl mx-auto">
          Discover thousands of job opportunities tailored to your skills and location.
          The smarter way to get hired.
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4 pt-2 sm:pt-4">
          <button
            onClick={detectLocation}
            className="btn-secondary w-full sm:w-auto text-primary-700 py-2.5 sm:py-3 px-6 sm:px-8 text-sm sm:text-base"
          >
            <MapPin className="w-4 h-4 sm:w-5 sm:h-5" />
            Detect My Location
          </button>
          <div className="relative w-full sm:w-80">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4 sm:w-5 sm:h-5" />
            <input
              type="text"
              placeholder="Search role, company, location..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 sm:pl-10 pr-4 py-2.5 sm:py-3 bg-white text-slate-900 rounded-lg focus:ring-2 focus:ring-primary-500 outline-none text-sm sm:text-base"
            />
          </div>
        </div>
      </section>

      {/* Jobs Grid */}
      <section className="space-y-6">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-lg sm:text-2xl font-bold text-slate-800 truncate">
            {location ? "Nearest Job Vacancies" : "Latest Job Vacancies"}
          </h2>
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={`flex items-center gap-1.5 sm:gap-2 font-medium px-3 sm:px-4 py-2 rounded-lg transition-colors text-sm flex-shrink-0 ${showFilters ? 'bg-primary-100 text-primary-700' : 'text-slate-500 hover:bg-slate-100'}`}
          >
            <Filter className="w-4 h-4" />
            <span className="hidden sm:inline">Filters</span>
          </button>
        </div>

        {showFilters && (
          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm animate-fade-in flex flex-col sm:flex-row gap-4 items-end">
            <div className="flex-1 space-y-1 w-full">
              <label className="text-sm font-semibold text-slate-700">Filter by Technology</label>
              <select
                value={filterTech}
                onChange={(e) => setFilterTech(e.target.value)}
                className="input-field"
              >
                <option value="">All Technologies</option>
                <option value="react">React / Frontend</option>
                <option value="node">Node.js / Backend</option>
                <option value="php">PHP</option>
                <option value="python">Python</option>
              </select>
            </div>
            <button
              onClick={() => { setFilterTech(''); setSearchQuery(''); setLocation(null); setShowFilters(false); }}
              className="px-4 py-3 bg-slate-100 text-slate-600 rounded-lg hover:bg-slate-200 font-medium w-full sm:w-auto"
            >
              Clear Filters
            </button>
          </div>
        )}

        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 text-slate-400">
            <Loader2 className="w-12 h-12 animate-spin mb-4" />
            <p>Searching for the best opportunities...</p>
          </div>
        ) : jobs.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {jobs.filter(job => {
              if (!filterTech) return true;
              const tech = (job.required_technology || '').toLowerCase() + ' ' + (job.job_role || '').toLowerCase();
              return tech.includes(filterTech.toLowerCase());
            }).map(job => (
              <JobCard key={job.id} job={job} onApply={() => handleApply(job)} />
            ))}
          </div>
        ) : (
          <div className="text-center py-20 bg-white rounded-2xl border border-dashed border-slate-300">
            <p className="text-slate-500 text-lg">No jobs found in your area. Try searching globally.</p>
          </div>
        )}
      </section>

      {showApplyModal && selectedJob && (
        <ApplicationFlow
          job={selectedJob}
          user={user}
          onClose={() => setShowApplyModal(false)}
        />
      )}
    </div>
  );
};

export default Home;
