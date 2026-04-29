import React, { useState, useEffect, useRef } from 'react';
import { Camera, Monitor, AlertCircle, Clock } from 'lucide-react';
import toast from 'react-hot-toast';

const TestProctoring = ({ job, onComplete }) => {
  const [started, setStarted] = useState(false);
  const [permissions, setPermissions] = useState({ camera: false, screen: false });
  const [timeLeft, setTimeLeft] = useState(1800); // 30 mins
  const [answers, setAnswers] = useState(new Array(30).fill(null));
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const screenStreamRef = useRef(null);

  // Shuffler Helper
  const shuffleArray = (array) => {
    const arr = [...array];
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  };

  const [questions] = useState(() => {
    const tech = job.job_role.toLowerCase();
    const isFrontend = tech.includes('frontend') || tech.includes('react') || tech.includes('web');
    
    const frontendPool = [
      { q: "What is the Virtual DOM?", a: ["A lightweight copy of real DOM", "A CSS framework", "A browser extension", "A server-side tool"] },
      { q: "Which hook handles side effects?", a: ["useEffect", "useState", "useRef", "useMemo"] },
      { q: "What does JSX stand for?", a: ["JavaScript XML", "JSON Extension", "Java Syntax", "JS X-platform"] },
      { q: "How to pass data to children?", a: ["Props", "State", "Context API", "Redux"] },
      { q: "What is 'lifting state up'?", a: ["Moving state to a common parent", "Increasing performance", "Deleting state", "Using global variables"] },
      { q: "Purpose of React.memo?", a: ["Prevent unnecessary re-renders", "Store data in cache", "Create a new component", "Handle API calls"] },
      { q: "What is a React Fragment?", a: ["A way to group children without extra nodes", "A broken component", "A type of hook", "A CSS selector"] },
      { q: "What is the use of useRef?", a: ["To access DOM elements directly", "To trigger re-renders", "To style components", "To handle routes"] },
      { q: "What is Redux?", a: ["A state management library", "A database", "A server framework", "A testing tool"] },
      { q: "What is the purpose of keys in lists?", a: ["To identify which items changed", "To sort the list", "To style items", "To add unique IDs"] },
      { q: "What is a 'controlled component'?", a: ["Form element controlled by state", "A secure component", "A fixed-size component", "A parent component"] },
      { q: "What does HTML stand for?", a: ["HyperText Markup Language", "HighText Machine Language", "HyperTool Multi Language", "HyperText Main Line"] },
      { q: "What is the purpose of 'alt' in img?", a: ["Alternative text for accessibility", "Image alignment", "Image size", "Image border"] },
      { q: "What is a CSS box model?", a: ["Content, Padding, Border, Margin", "Header, Main, Footer", "Grid, Flex, Table", "Color, Font, Space"] },
      { q: "Which property makes text bold?", a: ["font-weight", "font-style", "text-decoration", "bold"] },
      { q: "What is 'z-index'?", a: ["Stack order of elements", "Horizontal position", "Vertical position", "Zoom level"] },
      { q: "What is a CSS media query?", a: ["For responsive design", "For playing videos", "For querying databases", "For changing fonts"] },
      { q: "What is flexbox?", a: ["A layout model for items in a row/column", "A 3D box effect", "A type of animation", "A JavaScript library"] },
      { q: "What is the spread operator in JS?", a: ["...", "&&", "||", "??"] },
      { q: "What is a Promise in JS?", a: ["Represents eventual completion of async task", "A guarantee of speed", "A type of variable", "A loop structure"] },
      { q: "What is 'Strict Mode' in JS?", a: ["A way to opt into a restricted variant", "A fast mode", "A mode for seniors", "A debugging tool"] },
      { q: "What is a callback function?", a: ["Function passed as an argument", "A function that calls itself", "A function in a class", "A function that returns null"] },
      { q: "What is 'event bubbling'?", a: ["Events propagating up the DOM tree", "Events disappearing", "Events repeating", "Events being blocked"] },
      { q: "What is 'this' keyword in JS?", a: ["Refers to the current object", "Refers to the previous object", "A reserved variable", "A loop counter"] },
      { q: "What is an arrow function?", a: ["A shorter syntax for functions", "A function that points to data", "A mathematical function", "A recursive function"] },
      { q: "What is 'localStorage'?", a: ["Storage that persists across sessions", "Temporary session storage", "Server-side storage", "A database tool"] },
      { q: "What is NPM?", a: ["Node Package Manager", "New Project Model", "Node Project Main", "Network Path Manager"] },
      { q: "What is a 'closure'?", a: ["A function with its lexical environment", "A closed loop", "A private variable", "A file closer"] },
      { q: "What is 'async/await'?", a: ["Syntax to handle promises gracefully", "A way to slow down code", "A timer function", "A loop type"] },
      { q: "What is TypeScript?", a: ["A typed superset of JavaScript", "A new language", "A script for types", "A font style"] }
    ];

    const backendPool = [
      { q: "What does PHP stand for?", a: ["Hypertext Preprocessor", "Personal Home Page", "Private Host", "Program Host"] },
      { q: "How to start a PHP session?", a: ["session_start()", "start_session()", "begin_session()", "session()"] },
      { q: "What is an MVC?", a: ["Model-View-Controller", "Main-View-Class", "Mode-Var-Control", "Map-Value-Core"] },
      { q: "What is a SQL Join?", a: ["Combining rows from two tables", "Deleting two tables", "Updating a table", "Creating a index"] },
      { q: "What is an API endpoint?", a: ["A specific URL for a resource", "A file end", "A project limit", "A data type"] },
      { q: "What is Node.js?", a: ["A JS runtime built on V8", "A JS framework", "A database", "A browser"] },
      { q: "What is Express.js?", a: ["A web framework for Node.js", "A fast database", "A CSS library", "A JS compiler"] },
      { q: "What is MongoDB?", a: ["A NoSQL database", "A SQL database", "A JS library", "A CSS tool"] },
      { q: "What is a REST API?", a: ["REpresentational State Transfer", "Real Estate System", "Run Every Simple Task", "Remote Entry System"] },
      { q: "What is the purpose of 'composer'?", a: ["Dependency manager for PHP", "A code editor", "A server", "A music tool"] },
      { q: "What is a 'foreign key'?", a: ["A link between two tables", "A password", "A primary key", "A unique ID"] },
      { q: "What is the difference between GET and POST?", a: ["GET shows data in URL, POST does not", "POST is faster", "GET is for updates", "They are the same"] },
      { q: "What is a 'try...catch' block?", a: ["For error handling", "For loops", "For styling", "For database queries"] },
      { q: "What is an Index in a database?", a: ["Improves search speed", "Stores more data", "Deletes data", "Changes data type"] },
      { q: "What is 'Laravel'?", a: ["A PHP framework", "A JS library", "A CSS tool", "A database"] },
      { q: "What is a 'Middleware'?", a: ["A layer between request and response", "A database middle", "A UI component", "A server hardware"] },
      { q: "What is 'CORS'?", a: ["Cross-Origin Resource Sharing", "Core Object Resource", "Common Origin Resource", "Code Object Real System"] },
      { q: "What is 'authentication'?", a: ["Verifying who a user is", "Verifying what a user can do", "Encrypting data", "Sending emails"] },
      { q: "What is 'authorization'?", a: ["Verifying what a user can do", "Verifying who a user is", "Creating a user", "Deleting a user"] },
      { q: "What is a 'Webhook'?", a: ["An HTTP callback", "A type of hook in React", "A fishing tool", "A server port"] },
      { q: "What is 'Redis'?", a: ["In-memory data structure store", "A relational database", "A CSS framework", "A Node library"] },
      { q: "What is 'Docker'?", a: ["A containerization platform", "A server", "A code editor", "A database"] },
      { q: "What is 'GIT'?", a: ["A version control system", "A programming language", "A web server", "A browser"] },
      { q: "What is 'Microservices'?", a: ["Architectural style of small services", "Tiny computers", "Small code files", "A type of API"] },
      { q: "What is 'Environment Variable'?", a: ["Value outside of code", "A variable in a function", "A global variable", "A loop counter"] },
      { q: "What is 'Encryption'?", a: ["Converting data into code", "Deleting data", "Copying data", "Sending data"] },
      { q: "What is 'Hashing'?", a: ["One-way transformation of data", "Two-way transformation", "Compressing data", "Sorting data"] },
      { q: "What is 'Unit Testing'?", a: ["Testing individual parts of code", "Testing the whole app", "Testing the UI", "Testing the server"] },
      { q: "What is 'Sanitization'?", a: ["Cleaning user input", "Cleaning the server", "Cleaning the database", "Cleaning the UI"] },
      { q: "What is 'Scalability'?", a: ["Ability to handle growth", "Size of the code", "Speed of the developer", "Cost of the project"] }
    ];

    const pool = isFrontend ? frontendPool : backendPool;
    return pool.slice(0, 30).map((iPool, i) => {
      const options = shuffleArray(iPool.a);
      return {
        id: i,
        question: iPool.q,
        options: options,
        correctIndex: options.indexOf(iPool.a[0]) // Find where the correct answer landed
      };
    });
  });

  useEffect(() => {
    let timer;
    if (started && timeLeft > 0) {
      timer = setInterval(() => {
        setTimeLeft(prev => prev - 1);
      }, 1000);
    } else if (timeLeft === 0) {
      submitTest();
    }
    return () => clearInterval(timer);
  }, [started, timeLeft]);

  // Sync camera when started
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
      toast.success("All permissions granted!");
      setStarted(true);
    } catch (error) {
      toast.error("Permissions required to start the test");
    }
  };

  const submitTest = () => {
    const answeredCount = answers.filter(a => a !== null).length;
    if (answeredCount < 10) {
      toast.error("Please answer at least 10 questions before submitting!");
      return;
    }

    // Calculate REAL Score
    let correctCount = 0;
    questions.forEach((q, index) => {
      if (answers[index] === q.correctIndex) {
        correctCount++;
      }
    });

    const scorePercentage = Math.round((correctCount / 30) * 100);
    
    stopStreams(); 
    onComplete(scorePercentage, correctCount);
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  if (!started) {
    return (
      <div className="space-y-6 py-4 animate-fade-in text-center">
        <div className="bg-amber-50 border border-amber-200 p-4 rounded-xl flex gap-3 text-amber-800 text-left">
          <AlertCircle className="w-6 h-6 flex-shrink-0" />
          <div className="text-sm">
            <p className="font-bold mb-1">Mandatory Test Rules:</p>
            <ul className="list-disc list-inside space-y-1">
              <li>Camera must be ON at all times.</li>
              <li>Screen sharing must be ENABLED.</li>
              <li>30 Questions in 30 Minutes.</li>
            </ul>
          </div>
        </div>
        <button onClick={requestPermissions} className="btn-primary w-full py-3 shadow-lg">
          Enable Monitoring & Start Test
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-[550px] animate-fade-in relative bg-white rounded-2xl overflow-hidden">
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
          {answers.filter(a => a !== null).length}/30 Answered
        </div>
      </div>

      {/* Scrollable Questions Area */}
      <div className="flex-1 overflow-y-auto p-3 sm:p-4 space-y-6 sm:space-y-8 bg-slate-50 border-x border-slate-200 pb-32">
        {questions.map((q, qIndex) => (
          <div key={q.id} className="p-3 sm:p-6 bg-white border border-slate-200 rounded-xl sm:rounded-2xl space-y-3 sm:space-y-4 shadow-sm">
            <h3 className="text-md font-bold text-slate-800">Q{qIndex + 1}: {q.question}</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {q.options.map((opt, i) => (
                <button 
                  key={i}
                  onClick={() => {
                    const newAnswers = [...answers];
                    newAnswers[qIndex] = i;
                    setAnswers(newAnswers);
                  }}
                  className={`p-3 text-left rounded-xl border-2 transition-all text-sm ${
                    answers[qIndex] === i 
                      ? 'border-primary-500 bg-primary-50 text-primary-700' 
                      : 'border-slate-100 bg-slate-50 text-slate-600 hover:border-slate-200'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center text-[10px] font-bold ${
                      answers[qIndex] === i ? 'border-primary-500 bg-primary-500 text-white' : 'border-slate-300'
                    }`}>
                      {String.fromCharCode(65 + i)}
                    </div>
                    {opt}
                  </div>
                </button>
              ))}
            </div>
          </div>
        ))}

        {/* Submit Button at the end */}
        <div className="pt-8 pb-32">
          <button onClick={submitTest} className="btn-primary w-full py-4 text-lg font-bold shadow-xl bg-emerald-600 hover:bg-emerald-700">
            Finish and Submit Test
          </button>
          <p className="text-center text-slate-400 text-sm mt-4">Review your answers before submitting.</p>
        </div>
      </div>
    </div>
  );
};

export default TestProctoring;
