import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Plus, Edit, Trash2, Users, Briefcase, ChevronRight, X, Check, XCircle, Clock } from 'lucide-react';
import toast from 'react-hot-toast';

const Admin = () => {
  const [jobs, setJobs] = useState([]);
  const [applicants, setApplicants] = useState([]);
  const [view, setView] = useState('jobs'); // 'jobs' or 'applicants'
  const [showJobModal, setShowJobModal] = useState(false);
  const [editingJob, setEditingJob] = useState(null);
  const [jobForm, setJobForm] = useState({
    company_name: '',
    job_role: '',
    salary_package: '',
    location: '',
    latitude: '',
    longitude: '',
    required_technology: '',
    eligibility_criteria: ''
  });

  useEffect(() => {
    fetchJobs();
    fetchApplicants();
  }, []);

  const fetchJobs = async () => {
    try {
      const response = await axios.get('http://localhost:8000/api/jobs.php');
      setJobs(response.data.data || []);
    } catch (error) {
      toast.error("Failed to load jobs");
    }
  };

  const fetchApplicants = async () => {
    // This endpoint would be in a real admin API
    try {
      // For now, I'll mock some admin data or fetch from a general endpoint
      // Let's assume there's an admin endpoint for applicants
      const response = await axios.get('http://localhost:8000/api/admin.php?action=get_applicants');
      setApplicants(response.data.data || []);
    } catch (error) {
      // toast.error("Failed to load applicants");
      // Mocking for demo if endpoint doesn't exist yet
      setApplicants([
        { id: 1, full_name: 'John Doe', job_role: 'Frontend Developer', status: 'test_passed', email: 'john@example.com' },
        { id: 2, full_name: 'Jane Smith', job_role: 'Backend Developer', status: 'applied', email: 'jane@example.com' },
        { id: 3, full_name: 'Mike Johnson', job_role: 'Frontend Developer', status: 'selected', email: 'mike@example.com' }
      ]);
    }
  };

  const handleJobSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingJob) {
        // Update logic
      } else {
        await axios.post('http://localhost:8000/api/jobs.php', jobForm);
        toast.success("Job added successfully");
      }
      setShowJobModal(false);
      fetchJobs();
      setJobForm({ company_name: '', job_role: '', salary_package: '', location: '', latitude: '', longitude: '', required_technology: '', eligibility_criteria: '' });
    } catch (error) {
      toast.error("Operation failed");
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <h1 className="text-xl sm:text-3xl font-extrabold text-slate-900">Admin Dashboard</h1>
        <div className="flex bg-white border border-slate-200 rounded-xl p-1 shadow-sm w-full sm:w-auto">
          <button 
            onClick={() => setView('jobs')}
            className={`flex-1 sm:flex-none px-4 sm:px-6 py-2 rounded-lg font-bold transition-all text-sm sm:text-base ${view === 'jobs' ? 'bg-primary-600 text-white shadow-md' : 'text-slate-500 hover:text-primary-600'}`}
          >
            Manage Jobs
          </button>
          <button 
            onClick={() => setView('applicants')}
            className={`flex-1 sm:flex-none px-4 sm:px-6 py-2 rounded-lg font-bold transition-all text-sm sm:text-base ${view === 'applicants' ? 'bg-primary-600 text-white shadow-md' : 'text-slate-500 hover:text-primary-600'}`}
          >
            Applicants
          </button>
        </div>
      </div>

      {view === 'jobs' ? (
        <div className="space-y-4">
          <div className="flex justify-end">
            <button 
              onClick={() => { setEditingJob(null); setShowJobModal(true); }}
              className="btn-primary"
            >
              <Plus className="w-5 h-5" />
              Add New Job
            </button>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-x-auto">
            <table className="w-full text-left min-w-[480px]">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                  <th className="px-3 sm:px-6 py-3 sm:py-4 font-bold text-slate-700 text-sm">Role</th>
                  <th className="px-3 sm:px-6 py-3 sm:py-4 font-bold text-slate-700 text-sm">Company</th>
                  <th className="px-3 sm:px-6 py-3 sm:py-4 font-bold text-slate-700 text-sm">Location</th>
                  <th className="px-3 sm:px-6 py-3 sm:py-4 font-bold text-slate-700 text-sm">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {jobs.map(job => (
                  <tr key={job.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-3 sm:px-6 py-3 sm:py-4">
                      <div className="font-bold text-slate-900 text-sm">{job.job_role}</div>
                      <div className="text-xs text-slate-400">{job.required_technology}</div>
                    </td>
                    <td className="px-3 sm:px-6 py-3 sm:py-4 text-slate-600 font-medium text-sm">{job.company_name}</td>
                    <td className="px-3 sm:px-6 py-3 sm:py-4 text-slate-600 text-sm">{job.location}</td>
                    <td className="px-3 sm:px-6 py-3 sm:py-4">
                      <div className="flex gap-1">
                        <button className="p-1.5 text-blue-500 hover:bg-blue-50 rounded-lg transition-colors">
                          <Edit className="w-4 h-4" />
                        </button>
                        <button className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg transition-colors">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-x-auto">
          <table className="w-full text-left min-w-[480px]">
            <thead className="bg-slate-50 border-b border-slate-200">
              <tr>
                <th className="px-3 sm:px-6 py-3 sm:py-4 font-bold text-slate-700 text-sm">Applicant</th>
                <th className="px-3 sm:px-6 py-3 sm:py-4 font-bold text-slate-700 text-sm">Job Role</th>
                <th className="px-3 sm:px-6 py-3 sm:py-4 font-bold text-slate-700 text-sm">Status</th>
                <th className="px-3 sm:px-6 py-3 sm:py-4 font-bold text-slate-700 text-sm">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {applicants.map(app => (
                <tr key={app.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-3 sm:px-6 py-3 sm:py-4">
                    <div className="font-bold text-slate-900 text-sm">{app.full_name}</div>
                    <div className="text-xs text-slate-400">{app.email}</div>
                  </td>
                  <td className="px-3 sm:px-6 py-3 sm:py-4 text-slate-600 font-medium text-sm">{app.job_role}</td>
                  <td className="px-3 sm:px-6 py-3 sm:py-4">
                    <span className={`px-2 sm:px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${
                      app.status === 'selected' ? 'bg-emerald-100 text-emerald-700' :
                      app.status === 'rejected' ? 'bg-rose-100 text-rose-700' :
                      'bg-amber-100 text-amber-700'
                    }`}>
                      {app.status.replace('_', ' ')}
                    </span>
                  </td>
                  <td className="px-3 sm:px-6 py-3 sm:py-4 text-blue-600 font-bold hover:underline cursor-pointer text-sm">
                    View
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Add/Edit Job Modal */}
      {showJobModal && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={() => setShowJobModal(false)}></div>
          <div className="bg-white rounded-2xl sm:rounded-3xl shadow-2xl w-full max-w-xl relative overflow-hidden">
            <div className="px-4 sm:px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-primary-50">
              <h2 className="text-base sm:text-xl font-bold text-slate-800">{editingJob ? 'Edit Job' : 'Add New Job'}</h2>
              <button onClick={() => setShowJobModal(false)}><X className="w-5 h-5 sm:w-6 sm:h-6 text-slate-400" /></button>
            </div>
            <form onSubmit={handleJobSubmit} className="p-4 sm:p-8 space-y-3 sm:space-y-4 max-h-[70vh] overflow-y-auto">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                <input required className="input-field" placeholder="Company Name" value={jobForm.company_name} onChange={e => setJobForm({...jobForm, company_name: e.target.value})} />
                <input required className="input-field" placeholder="Job Role" value={jobForm.job_role} onChange={e => setJobForm({...jobForm, job_role: e.target.value})} />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                <input className="input-field" placeholder="Salary (e.g. 10LPA)" value={jobForm.salary_package} onChange={e => setJobForm({...jobForm, salary_package: e.target.value})} />
                <input required className="input-field" placeholder="Location City" value={jobForm.location} onChange={e => setJobForm({...jobForm, location: e.target.value})} />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                <input className="input-field" placeholder="Latitude" value={jobForm.latitude} onChange={e => setJobForm({...jobForm, latitude: e.target.value})} />
                <input className="input-field" placeholder="Longitude" value={jobForm.longitude} onChange={e => setJobForm({...jobForm, longitude: e.target.value})} />
              </div>
              <input className="input-field" placeholder="Required Tech (React, Node...)" value={jobForm.required_technology} onChange={e => setJobForm({...jobForm, required_technology: e.target.value})} />
              <textarea className="input-field h-24" placeholder="Eligibility Criteria" value={jobForm.eligibility_criteria} onChange={e => setJobForm({...jobForm, eligibility_criteria: e.target.value})}></textarea>
              <button type="submit" className="btn-primary w-full py-3 mt-4">Save Job</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Admin;
