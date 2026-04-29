import React from 'react';
import { Link } from 'react-router-dom';
import { Briefcase, User, LogOut, LayoutDashboard } from 'lucide-react';

const Navbar = ({ user, onLogout }) => {
  return (
    <nav className="bg-white border-b border-slate-200 sticky top-0 z-50">
      <div className="w-full px-3 sm:px-4 h-16 flex items-center justify-between gap-2 overflow-hidden">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-1.5 text-xl sm:text-2xl font-bold text-primary-600 flex-shrink-0 min-w-0">
          <Briefcase className="w-6 h-6 sm:w-8 sm:h-8 flex-shrink-0" />
          <span className="truncate">JobFinder</span>
        </Link>

        {/* Right Side */}
        <div className="flex items-center gap-2 sm:gap-4 flex-shrink-0">
          <Link to="/" className="hidden xs:block text-slate-600 hover:text-primary-600 font-medium transition-colors text-sm sm:text-base">Jobs</Link>
          {user ? (
            <div className="flex items-center gap-1.5 sm:gap-3">
              {user.role === 'admin' && (
                <Link to="/admin" className="flex items-center gap-1 text-slate-600 hover:text-primary-600 font-medium text-sm">
                  <LayoutDashboard className="w-4 h-4 flex-shrink-0" />
                  <span className="hidden sm:inline">Admin</span>
                </Link>
              )}
              <div className="flex items-center gap-1.5 text-slate-700 font-medium">
                <div className="w-7 h-7 sm:w-8 sm:h-8 bg-primary-100 text-primary-600 rounded-full flex items-center justify-center flex-shrink-0">
                  <User className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                </div>
                <span className="hidden sm:block truncate max-w-[80px] text-sm">{user.name}</span>
              </div>
              <button 
                onClick={onLogout}
                className="text-slate-500 hover:text-red-500 transition-colors p-1"
                title="Logout"
              >
                <LogOut className="w-4 h-4 sm:w-5 sm:h-5" />
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-1.5 sm:gap-3">
              <Link to="/login" className="btn-secondary py-1 px-3 text-sm">Login</Link>
              <Link to="/register" className="btn-primary py-1 px-3 text-sm">Register</Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
