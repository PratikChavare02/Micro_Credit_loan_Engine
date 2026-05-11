import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShieldCheck, LogOut } from 'lucide-react';

const Navbar = ({ token, setToken, user }) => {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setToken(null);
    navigate('/login');
  };

  return (
    <nav className="bg-white/80 backdrop-blur-md border-b border-gray-200 fixed w-full top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex">
            <Link to="/" className="flex-shrink-0 flex items-center gap-2">
              <ShieldCheck className="h-8 w-8 text-blue-600" />
              <span className="font-bold text-xl text-gray-900">MicroCredit Engine</span>
            </Link>
            {token && (
              <div className="hidden sm:ml-10 sm:flex sm:space-x-8">
                {user.role === 'ADMIN' ? (
                  <Link to="/admin/dashboard" className="border-transparent text-gray-500 hover:text-blue-600 inline-flex items-center px-1 pt-1 text-sm font-medium transition-colors">
                    Review Dashboard
                  </Link>
                ) : (
                  <>
                    <Link to="/dashboard" className="border-transparent text-gray-500 hover:text-blue-600 inline-flex items-center px-1 pt-1 text-sm font-medium transition-colors">
                      My Applications
                    </Link>
                    <Link to="/apply" className="border-transparent text-gray-500 hover:text-blue-600 inline-flex items-center px-1 pt-1 text-sm font-medium transition-colors">
                      Apply Now
                    </Link>
                  </>
                )}
              </div>
            )}
          </div>
          <div className="flex items-center gap-4">
            {token ? (
              <>
                <div className="text-right hidden sm:block">
                  <p className="text-xs text-gray-500 font-medium uppercase">{user.role}</p>
                  <p className="text-sm font-bold text-gray-900">{user.name}</p>
                </div>
                <button
                  onClick={handleLogout}
                  className="inline-flex items-center gap-2 px-4 py-2 border border-transparent text-sm font-medium rounded-xl text-white bg-gray-900 hover:bg-gray-800 transition-all shadow-sm"
                >
                  <LogOut size={16} /> Logout
                </button>
              </>
            ) : (
              <div className="flex gap-4">
                <Link to="/login" className="text-sm font-medium text-gray-600 hover:text-blue-600">Login</Link>
                <Link to="/register" className="text-sm font-medium text-blue-600">Register</Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
