import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import CategoryPage from './pages/CategoryPage';
import { AuthProvider } from './context/AuthContext';

function App() {
  return (
    <AuthProvider>
      <Router>
      <div className="min-h-screen flex flex-col relative bg-gray-950 text-gray-100 font-sans">
        <Navbar />
        
        <main className="flex-1 relative z-10">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route 
              path="/games" 
              element={
                <CategoryPage 
                  title="Games" 
                  endpoint="/search/games" 
                  colorClass="text-green-400" 
                />
              } 
            />
            <Route 
              path="/anime" 
              element={
                <CategoryPage 
                  title="Anime" 
                  endpoint="/search/anime" 
                  colorClass="text-orange-400" 
                />
              } 
            />
            <Route 
              path="/movies" 
              element={
                <CategoryPage 
                  title="Movies" 
                  endpoint="/search/movies" 
                  colorClass="text-blue-400" 
                />
              } 
            />
          </Routes>
        </main>

        <footer className="bg-[#151720] py-6 relative z-10">
          <div className="max-w-7xl mx-auto px-4 text-center text-gray-300 text-sm">
            &copy; 2026 PlayMatch. All rights reserved.
          </div>
        </footer>
      </div>
      </Router>
    </AuthProvider>
  );
}

export default App;
