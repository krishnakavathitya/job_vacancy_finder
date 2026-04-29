import React, { useState } from 'react';
import axios from 'axios';
import { X, CheckCircle2, AlertCircle, Camera, Monitor, Clock, Send, Trophy, Upload, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';
import TestProctoring from './TestProctoring';
import PracticalProctoring from './PracticalProctoring';

const ApplicationFlow = ({ job, user, onClose }) => {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    full_name: user?.name || '',
    email: user?.email || '',
    mobile: '',
    resume: null,
    skills: ''
  });
  const [appId, setAppId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [testResult, setTestResult] = useState(null);
  const [practicalAnswers, setPracticalAnswers] = useState({ q1: '', q2: '' });

  const handleInputChange = (e) => {
    const { name, value, files } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: files ? files[0] : value
    }));
  };

  const handlePracticalInputChange = (e) => {
    const { name, value } = e.target;
    setPracticalAnswers(prev => ({ ...prev, [name]: value }));
  };

  const submitDetails = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    const data = new FormData();
    data.append('user_id', user.id);
    data.append('job_id', job.id);
    data.append('full_name', formData.full_name);
    data.append('email', formData.email);
    data.append('mobile', formData.mobile);
    data.append('resume', formData.resume);

    try {
      const response = await axios.post('http://localhost:8000/api/apply.php?action=submit_details', data);
      setAppId(response.data.data.application_id);
      setStep(2);
      checkEligibility(response.data.data.application_id);
    } catch (error) {
      toast.error("Submission failed");
    } finally {
      setLoading(false);
    }
  };

  const checkEligibility = async (id) => {
    setLoading(true);
    try {
      const skillsArr = formData.skills.split(',').map(s => s.trim());
      const response = await axios.post('http://localhost:8000/api/apply.php?action=check_eligibility', {
        application_id: id,
        skills: skillsArr
      });
      
      if (response.data.data.eligible) {
        toast.success("You are eligible! Proceeding to test.");
        setStep(3);
      } else {
        setStep(2.5); // Not eligible screen
      }
    } catch (error) {
      toast.error("Eligibility check failed");
    } finally {
      setLoading(false);
    }
  };

  const handleTestComplete = async (score, correctCount) => {
    setLoading(true);
    try {
      const isPassed = score >= 75;
      
      setTestResult({
        score: score,
        correctCount: correctCount,
        passed: isPassed
      });

      await axios.post('http://localhost:8000/api/test.php?action=submit_test', {
        application_id: appId,
        score: score,
        correct_count: correctCount,
        passed: isPassed
      });
      
      if (isPassed) {
        toast.success(`Congratulations! You got ${correctCount}/30 correct (${score}%).`);
        setStep(4);
      } else {
        setStep(3.5); // Failed test screen
      }
    } catch (error) {
      toast.error("Failed to submit test");
    } finally {
      setLoading(false);
    }
  };

  const handlePracticalComplete = async (success) => {
    setLoading(true);
    try {
      await axios.post('http://localhost:8000/api/practical.php', {
        application_id: appId,
        all_correct: success
      });
      
      if (success) {
        setStep(5);
      } else {
        setStep(4.5); // Failed practical
      }
    } catch (error) {
      toast.error("Failed to submit practical results");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] overflow-y-auto bg-slate-900/60 backdrop-blur-sm flex items-start justify-center p-4 py-8" onClick={onClose}>
      <div className={`bg-white rounded-3xl shadow-2xl w-full relative flex flex-col max-h-[90vh] overflow-hidden animate-slide-up transition-all duration-500 ${
        (step === 3 || step === 4) ? 'max-w-5xl' : 'max-w-2xl'
      }`} onClick={e => e.stopPropagation()}>
        {/* Header */}
        <div className="px-3 sm:px-6 py-4 border-b border-slate-100 flex items-center justify-between gap-2 bg-primary-50 flex-none overflow-hidden">
          <div className="min-w-0">
            <h2 className="text-base sm:text-xl font-bold text-slate-800 truncate">Applying for {job.job_role}</h2>
            <p className="text-xs sm:text-sm text-slate-500 truncate">{job.company_name}</p>
          </div>
          <button onClick={onClose} className="p-1.5 sm:p-2 hover:bg-white rounded-full transition-colors flex-shrink-0">
            <X className="w-5 h-5 sm:w-6 sm:h-6 text-slate-400" />
          </button>
        </div>

        <div className="p-6 overflow-hidden flex flex-col flex-1">
          {/* Progress Bar */}
          <div className="flex items-center justify-between mb-4 sm:mb-6 flex-none px-1 sm:px-4">
            {[1, 2, 3, 4, 5].map(s => (
              <div key={s} className="flex items-center flex-1 last:flex-none">
                <div className={`w-6 h-6 sm:w-8 sm:h-8 rounded-full flex items-center justify-center font-bold text-xs sm:text-sm flex-shrink-0 ${
                  step >= s ? 'bg-primary-600 text-white' : 'bg-slate-100 text-slate-400'
                }`}>
                  {s}
                </div>
                {s < 5 && (
                  <div className={`h-1 flex-1 mx-1 sm:mx-2 rounded ${
                    step > s ? 'bg-primary-600' : 'bg-slate-100'
                  }`}></div>
                )}
              </div>
            ))}
          </div>

          {/* Scrollable Content Area */}
          <div className={`flex-1 overflow-y-auto px-4 custom-scrollbar`}>
            {/* Step 1: Form */}
            {step === 1 && (
              <form onSubmit={submitDetails} className="space-y-4 pb-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-sm font-semibold text-slate-700">Full Name</label>
                    <input name="full_name" required value={formData.full_name} onChange={handleInputChange} className="input-field" placeholder="John Doe" />
                  </div>
                  <div className="space-y-1">
                    <label className="text-sm font-semibold text-slate-700">Email Address</label>
                    <input name="email" type="email" required value={formData.email} onChange={handleInputChange} className="input-field" placeholder="john@example.com" />
                  </div>
                </div>
                <div className="space-y-1">
                  <label className="text-sm font-semibold text-slate-700">Mobile Number</label>
                  <input name="mobile" required value={formData.mobile} onChange={handleInputChange} className="input-field" placeholder="+91 9876543210" />
                </div>
                <div className="space-y-1">
                  <label className="text-sm font-semibold text-slate-700">Skills (comma separated)</label>
                  <input name="skills" required value={formData.skills} onChange={handleInputChange} className="input-field" placeholder="React, JavaScript, Node.js" />
                </div>
                <div className="space-y-1">
                  <label className="text-sm font-semibold text-slate-700">Resume (PDF/DOC)</label>
                  <div className="relative">
                    <input name="resume" type="file" required onChange={handleInputChange} className="hidden" id="resume-upload" />
                    <label htmlFor="resume-upload" className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-slate-200 rounded-xl hover:border-primary-400 cursor-pointer transition-colors bg-slate-50">
                      <Upload className="w-8 h-8 text-slate-400 mb-2" />
                      <span className="text-sm text-slate-500 text-center px-4">
                        {formData.resume ? formData.resume.name : "Click to upload or drag and drop"}
                      </span>
                    </label>
                  </div>
                </div>
                <button type="submit" disabled={loading} className="btn-primary w-full py-4 mt-2 shadow-lg">
                  {loading ? <Loader2 className="w-5 h-5 animate-spin mx-auto" /> : "Submit & Check Eligibility"}
                </button>
              </form>
            )}

            {/* Step 2.5: Not Eligible */}
            {step === 2.5 && (
              <div className="text-center space-y-4 py-8 animate-fade-in">
                <div className="w-20 h-20 bg-red-100 text-red-600 rounded-full flex items-center justify-center mx-auto">
                  <AlertCircle className="w-12 h-12" />
                </div>
                <h3 className="text-2xl font-bold text-slate-800">Not Eligible</h3>
                <p className="text-slate-600">
                  ❌ You are not eligible for this job. Your skills do not match the required technology for this role.
                </p>
                <button onClick={onClose} className="btn-secondary w-full">Close</button>
              </div>
            )}

            {/* Step 3: Online Test */}
            {step === 3 && (
              <div className="pb-4">
                <TestProctoring job={job} onComplete={handleTestComplete} />
              </div>
            )}

            {/* Step 3.5: Failed Test */}
            {step === 3.5 && (
              <div className="text-center space-y-4 py-8 animate-fade-in">
                <div className="w-20 h-20 bg-red-100 text-red-600 rounded-full flex items-center justify-center mx-auto">
                  <AlertCircle className="w-12 h-12" />
                </div>
                <h3 className="text-2xl font-bold text-slate-800">Test Not Cleared</h3>
                <p className="text-slate-600">
                  ❌ You got <strong>{testResult?.correctCount}/30</strong> correct answers ({testResult?.score}%). 
                  A minimum of 75% is required to pass.
                </p>
                <button onClick={onClose} className="btn-secondary w-full">Close</button>
              </div>
            )}

            {/* Step 4: Practical Round */}
            {step === 4 && (
              <div className="pb-4">
                <PracticalProctoring job={job} testResult={testResult} onComplete={handlePracticalComplete} />
              </div>
            )}

            {/* Step 4.5: Failed Practical */}
            {step === 4.5 && (
              <div className="text-center space-y-4 py-8 animate-fade-in">
                <div className="w-20 h-20 bg-red-100 text-red-600 rounded-full flex items-center justify-center mx-auto">
                  <AlertCircle className="w-12 h-12" />
                </div>
                <h3 className="text-2xl font-bold text-slate-800">Practical Round Not Cleared</h3>
                <p className="text-slate-600">
                  ❌ You did not meet the 75% passing criteria for the practical coding round.
                </p>
                <button onClick={onClose} className="btn-secondary w-full">Close</button>
              </div>
            )}

            {/* Step 5: HR Round */}
            {step === 5 && (
              <div className="text-center space-y-6 py-8 animate-fade-in">
                <div className="w-20 h-20 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto animate-bounce">
                  <Trophy className="w-12 h-12" />
                </div>
                <div className="space-y-2">
                  <h3 className="text-3xl font-extrabold text-slate-800">Congratulations!</h3>
                  <p className="text-emerald-600 font-bold text-lg">You are Selected</p>
                </div>
                <div className="bg-slate-50 p-6 rounded-2xl border border-slate-100 text-left space-y-4 shadow-sm">
                  <h4 className="font-bold text-slate-700">HR Round Details</h4>
                  <div className="space-y-2 text-sm text-slate-600">
                    <p><strong>Interview Date:</strong> 28th April, 2026</p>
                    <p><strong>Mode:</strong> Google Meet (Link sent to email)</p>
                  </div>
                </div>
                <button onClick={onClose} className="btn-primary w-full py-3">Finish</button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ApplicationFlow;
