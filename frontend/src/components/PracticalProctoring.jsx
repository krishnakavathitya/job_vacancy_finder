import React, { useState, useEffect, useRef } from 'react';
import { Camera, Monitor, AlertCircle, Clock, CheckCircle2 } from 'lucide-react';
import toast from 'react-hot-toast';

const PracticalProctoring = ({ job, testResult, onComplete }) => {
  const [started, setStarted] = useState(false);
  const [permissions, setPermissions] = useState({ camera: false, screen: false });
  const [timeLeft, setTimeLeft] = useState(2700); // 45 mins = 45 * 60 = 2700
  const [answers, setAnswers] = useState({ q1: '', q2: '' });
  const [questions] = useState(() => {
    const tech = job?.job_role?.toLowerCase() || '';
    const isFrontend = tech.includes('frontend') || tech.includes('react') || tech.includes('web');
    
    if (isFrontend) {
      return [
        "Write a React component that fetches data from an API and displays it in a list. Include loading and error states.",
        "Implement a responsive navigation bar using HTML, CSS, and JavaScript that turns into a hamburger menu on mobile."
      ];
    } else {
      return [
        "Create a RESTful API endpoint in PHP/Node.js that accepts user data (name, email) and saves it to a database. Include validation.",
        "Write a function to connect to a MySQL/PostgreSQL database and retrieve all records from a 'users' table joined with 'orders'."
      ];
    }
  });
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const screenStreamRef = useRef(null);

  useEffect(() => {
    let timer;
    if (started && timeLeft > 0) {
      timer = setInterval(() => {
        setTimeLeft(prev => prev - 1);
      }, 1000);
    } else if (started && timeLeft === 0) {
      submitTest();
    }
    return () => clearInterval(timer);
  }, [started, timeLeft]);

  useEffect(() => {
    if (started && streamRef.current && videoRef.current) {
      videoRef.current.srcObject = streamRef.current;
    }
  }, [started]);

  useEffect(() => {
    return () => {
      stopStreams();
    };
  }, []);

  const stopStreams = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    if (screenStreamRef.current) {
      screenStreamRef.current.getTracks().forEach(track => track.stop());
      screenStreamRef.current = null;
    }
  };

  const requestPermissions = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      streamRef.current = stream; 
      const screenStream = await navigator.mediaDevices.getDisplayMedia({ video: true });
      screenStreamRef.current = screenStream; 

      setPermissions({ camera: true, screen: true });
      toast.success("All permissions granted! Starting Practical Round.");
      setStarted(true);
    } catch (error) {
      toast.error("Permissions required to start the test");
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setAnswers(prev => ({ ...prev, [name]: value }));
  };

  const submitTest = () => {
    if (answers.q1.trim().length < 10 || answers.q2.trim().length < 10) {
      if (timeLeft > 0) {
         toast.error("Please provide meaningful solutions before submitting!");
         return;
      }
    }

    const isQ1Valid = answers.q1.trim().length > 20;
    const isQ2Valid = answers.q2.trim().length > 20;
    
    let score = 0;
    if (isQ1Valid) score += 50;
    if (isQ2Valid) score += 50;

    const success = score >= 75; 
    
    stopStreams();
    onComplete(success, score);
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  if (!started) {
    return (
      <div className="space-y-6 py-4 animate-fade-in text-center pb-24">
        <div className="bg-emerald-50 border border-emerald-200 p-6 rounded-xl flex flex-col items-center gap-3 text-emerald-800">
          <CheckCircle2 className="w-12 h-12 text-emerald-600 mb-2" />
          <h3 className="text-2xl font-bold">Congratulations!</h3>
          <p className="font-medium">You cleared the Aptitude Round.</p>
          <p className="text-sm">Score: {testResult?.correctCount}/30 ({testResult?.score}%)</p>
        </div>

        <div className="bg-amber-50 border border-amber-200 p-4 rounded-xl flex gap-3 text-amber-800 text-left">
          <AlertCircle className="w-6 h-6 flex-shrink-0" />
          <div className="text-sm">
            <p className="font-bold mb-1">Practical Round Terms & Conditions:</p>
            <ul className="list-disc list-inside space-y-1">
              <li>Camera must be ON at all times.</li>
              <li>Screen sharing must be ENABLED.</li>
              <li>2 Coding Tasks.</li>
              <li>Time Limit: 45 Minutes.</li>
              <li>You need at least 75% to clear this round.</li>
            </ul>
          </div>
        </div>
        <button onClick={requestPermissions} className="btn-primary w-full py-3 shadow-lg">
          Accept & Start Practical Round
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-[650px] animate-fade-in relative bg-white rounded-2xl overflow-hidden border border-slate-200">
      {/* Proctoring View */}
      <div className="fixed bottom-3 right-3 w-28 h-20 sm:w-48 sm:h-36 bg-black rounded-lg overflow-hidden border-2 border-primary-500 shadow-2xl z-50">
        <video ref={videoRef} autoPlay muted playsInline className="w-full h-full object-cover"></video>
      </div>

      {/* Header */}
      <div className="flex-none flex items-center justify-between bg-slate-900 text-white px-3 py-3 sm:p-4 shadow-lg gap-2">
        <div className="flex items-center gap-1.5 sm:gap-2 flex-shrink-0">
          <Clock className="w-4 h-4 sm:w-5 sm:h-5 text-primary-400" />
          <span className="font-mono text-base sm:text-xl">{formatTime(timeLeft)}</span>
        </div>
        <div className="text-xs sm:text-sm font-bold truncate">
          Practical Assessment
        </div>
      </div>

      {/* Scrollable Questions Area */}
      <div className="flex-1 overflow-y-auto p-3 sm:p-6 space-y-6 sm:space-y-8 bg-slate-50 border-x border-slate-200 pb-32">
        <div className="space-y-6">
          {questions.map((qText, index) => {
            const q = index + 1;
            return (
            <div key={q} className="p-3 sm:p-4 bg-white border border-slate-200 rounded-xl space-y-2 sm:space-y-3 shadow-sm">
              <h3 className="font-bold text-slate-800 text-base sm:text-lg">Task {q}:</h3>
              <p className="text-slate-600 text-sm sm:text-base">
                {qText}
              </p>
              <textarea 
                name={`q${q}`}
                value={answers[`q${q}`]}
                onChange={handleInputChange}
                onPaste={(e) => {
                  e.preventDefault();
                  toast.error("Pasting code is not allowed!");
                }}
                className="input-field h-64 font-mono text-sm w-full p-4 bg-slate-50 border-slate-300 focus:bg-white" 
                placeholder="Write your code here..."
              ></textarea>
            </div>
          )})}
        </div>
        
        <div className="pt-6 pb-20">
          <button onClick={submitTest} className="btn-primary w-full py-4 text-lg font-bold shadow-xl bg-emerald-600 hover:bg-emerald-700">
            Submit Solutions
          </button>
          <p className="text-center text-slate-400 text-sm mt-3">Make sure your code is complete before submitting.</p>
        </div>
      </div>
    </div>
  );
};

export default PracticalProctoring;
