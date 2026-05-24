import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { LogOut, ChevronDown, History, Sparkles } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import LoginModal from './LoginModal';

export default function Navbar() {
  const { user, logout, history } = useAuth();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const navigate = useNavigate();

  const location = useLocation();

  const handleHistoryClick = (query) => {
    setShowHistory(false);
    navigate(`/?query=${encodeURIComponent(query)}`);
  };

  return (
    <>
      <nav className="bg-[#1a1c29] sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          
          {/* Logo on the extreme left - fixed position */}
          <div className="flex items-center">
            <Link to="/" className="text-xl font-bold text-[#c87bff] flex items-center gap-2">
              <Sparkles size={20} />
              PlayMatch
            </Link>
          </div>

          {/* Auth and Navigation on the right */}
          <div className="flex items-center gap-8">
            <div className="hidden md:flex space-x-6 text-sm font-medium">
              <Link to="/" className={`pb-1 ${location.pathname === '/' ? 'text-white border-b-2 border-white' : 'text-gray-300 hover:text-white transition-colors'}`}>
                Home
              </Link>
              <span className="text-gray-300 cursor-default">Categories:</span>
              <Link to="/games" className={`pb-1 ${location.pathname === '/games' ? 'text-white border-b-2 border-white' : 'text-gray-300 hover:text-white transition-colors'}`}>
                Games
              </Link>
              <Link to="/anime" className={`pb-1 ${location.pathname === '/anime' ? 'text-white border-b-2 border-white' : 'text-gray-300 hover:text-white transition-colors'}`}>
                Anime
              </Link>
              <Link to="/movies" className={`pb-1 ${location.pathname === '/movies' ? 'text-white border-b-2 border-white' : 'text-gray-300 hover:text-white transition-colors'}`}>
                Movies
              </Link>
            </div>

            {!user ? (
              <button 
                onClick={() => setIsModalOpen(true)}
                className="bg-gradient-to-r from-purple-500 to-pink-500 hover:opacity-90 text-white px-5 py-2 rounded-md text-sm font-semibold transition-opacity"
              >
                Login / Sign Up
              </button>
            ) : (
              <div className="flex items-center gap-4">
                <span className="text-sm text-gray-300">
                  Welcome, <span className="font-bold text-white">{user}</span>
                </span>
                
                <div className="relative">
                  <button 
                    onClick={() => setShowHistory(!showHistory)}
                    className="flex items-center gap-1 text-xs bg-gray-800 hover:bg-gray-700 border border-gray-700 px-3 py-1.5 rounded-lg transition-colors"
                  >
                    <History size={14} /> Recent Searches <ChevronDown size={14} />
                  </button>
                  
                  {showHistory && (
                    <div className="absolute top-full mt-2 w-48 bg-gray-800 border border-gray-700 rounded-xl shadow-xl overflow-hidden py-1">
                      {history.length === 0 ? (
                        <div className="px-4 py-3 text-xs text-gray-400">No recent searches</div>
                      ) : (
                        history.map((query, idx) => (
                          <div key={idx} className="px-4 py-2 text-sm text-gray-200 hover:bg-gray-700 cursor-default">
                            {query}
                          </div>
                        ))
                      )}
                    </div>
                  )}
                </div>

                <button onClick={logout} className="text-gray-400 hover:text-red-400 transition-colors" title="Logout">
                  <LogOut size={18} />
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
      </nav>
      <LoginModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />
    </>
  );
}
