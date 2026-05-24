import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { Gamepad2, Swords, Clapperboard, ArrowRight } from 'lucide-react';
import SearchBar from '../components/SearchBar';
import ResultsGrid from '../components/ResultsGrid';

export default function Home() {
  const [results, setResults] = useState({ games: [], anime: [], movies: [] });
  const [isLoading, setIsLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const [pages, setPages] = useState({ games: 1, anime: 1, movies: 1 });
  const [currentQuery, setCurrentQuery] = useState("");
  const [isLoadingMore, setIsLoadingMore] = useState({ games: false, anime: false, movies: false });
  const [hasMore, setHasMore] = useState({ games: false, anime: false, movies: false });

  const handleSearch = async (query) => {
    setIsLoading(true);
    setHasSearched(true);
    setCurrentQuery(query);
    setPages({ games: 1, anime: 1, movies: 1 });
    try {
      const response = await axios.get(`http://localhost:8000/search?query=${encodeURIComponent(query)}&page=1`);
      const searchData = response.data.search_results || { games: [], anime: [], movies: [] };
      setResults(searchData);
      
      setHasMore({
        games: (searchData.games?.length || 0) > 0,
        anime: (searchData.anime?.length || 0) > 0,
        movies: (searchData.movies?.length || 0) > 0
      });
    } catch (error) {
      console.error("Error searching:", error);
      setResults({ games: [], anime: [], movies: [] });
      setHasMore({ games: false, anime: false, movies: false });
    } finally {
      setIsLoading(false);
    }
  };

  const handleLoadMore = async (category) => {
    setIsLoadingMore(prev => ({ ...prev, [category]: true }));
    const nextPage = pages[category] + 1;
    try {
      const response = await axios.get(`http://localhost:8000/search/${category}?query=${encodeURIComponent(currentQuery)}&page=${nextPage}&limit=5`);
      const newResults = response.data || [];
      
      setResults(prev => ({
        ...prev,
        [category]: [...prev[category], ...newResults]
      }));
      setPages(prev => ({ ...prev, [category]: nextPage }));
      
      if (newResults.length === 0) {
        setHasMore(prev => ({ ...prev, [category]: false }));
      }
    } catch (error) {
      console.error(`Error loading more ${category}:`, error);
    } finally {
      setIsLoadingMore(prev => ({ ...prev, [category]: false }));
    }
  };

  return (
    <div 
      className="min-h-[calc(100vh-64px)] w-full bg-cover bg-center bg-fixed relative"
      style={{ backgroundImage: "url('/Main.png')" }}
    >
      {/* Dark overlay for readability */}
      <div className="absolute inset-0 bg-black/40 pointer-events-none z-0"></div>
      
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-white mb-4 tracking-tight drop-shadow-md">
            Discover Your Next Favorite
          </h1>
          <p className="text-lg text-gray-200 mb-8 max-w-2xl mx-auto drop-shadow">
            Explore personalized recommendations for Games, Anime, and Movies
          </p>
          <SearchBar placeholder="Search games, anime, movies..." onSearch={handleSearch} />
        </div>

        {!hasSearched && (
          <div className="mt-24">
            <div className="text-center mb-10">
              <h2 className="text-3xl font-bold text-white mb-2 drop-shadow-sm">Browse Categories</h2>
              <p className="text-gray-300 drop-shadow-sm">Find recommendations tailored to your interests</p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto">
              {/* Games Card */}
              <Link to="/games" className="group rounded-2xl bg-[#1e2336]/80 backdrop-blur-md border border-gray-700 hover:border-gray-500 transition-colors p-6 flex flex-col justify-between min-h-[220px]">
                <div>
                  <Gamepad2 size={32} className="text-purple-400 mb-4" />
                  <h3 className="text-xl font-bold text-white mb-2">Games</h3>
                  <p className="text-sm text-gray-400">Latest and greatest gaming experiences</p>
                </div>
                <div className="text-purple-500 mt-4 group-hover:translate-x-1 transition-transform">
                  <ArrowRight size={16} />
                </div>
              </Link>

              {/* Anime Card */}
              <Link to="/anime" className="group rounded-2xl bg-[#1e2336]/80 backdrop-blur-md border border-gray-700 hover:border-gray-500 transition-colors p-6 flex flex-col justify-between min-h-[220px]">
                <div>
                  <Swords size={32} className="text-purple-400 mb-4" />
                  <h3 className="text-xl font-bold text-white mb-2">Anime</h3>
                  <p className="text-sm text-gray-400">Epic stories from the anime universe</p>
                </div>
                <div className="text-purple-500 mt-4 group-hover:translate-x-1 transition-transform">
                  <ArrowRight size={16} />
                </div>
              </Link>

              {/* Movies Card */}
              <Link to="/movies" className="group rounded-2xl bg-[#1e2336]/80 backdrop-blur-md border border-gray-700 hover:border-gray-500 transition-colors p-6 flex flex-col justify-between min-h-[220px]">
                <div>
                  <Clapperboard size={32} className="text-purple-400 mb-4" />
                  <h3 className="text-xl font-bold text-white mb-2">Movies</h3>
                  <p className="text-sm text-gray-400">Cinematic masterpieces and hidden gems</p>
                </div>
                <div className="text-purple-500 mt-4 group-hover:translate-x-1 transition-transform">
                  <ArrowRight size={16} />
                </div>
              </Link>
            </div>
          </div>
        )}

        {hasSearched && (
          <div className="mt-8 space-y-12">
            {(!isLoading && results.games?.length > 0) && (
              <div>
                <h2 className="text-2xl font-bold mb-4 text-green-400">Games</h2>
                <ResultsGrid results={results.games} isLoading={false} hasSearched={true} />
                {hasMore.games && (
                  <div className="mt-6 flex justify-center">
                    <button
                      onClick={() => handleLoadMore('games')}
                      disabled={isLoadingMore.games}
                      className="px-6 py-2 bg-green-600 hover:bg-green-500 text-white font-bold rounded-full transition-all shadow-[0_0_15px_rgba(74,222,128,0.3)] hover:shadow-[0_0_25px_rgba(74,222,128,0.5)] disabled:opacity-50 disabled:cursor-not-allowed transform hover:-translate-y-1"
                    >
                      {isLoadingMore.games ? 'Loading...' : 'Load More Games'}
                    </button>
                  </div>
                )}
              </div>
            )}

            {(!isLoading && results.anime?.length > 0) && (
              <div>
                <h2 className="text-2xl font-bold mb-4 text-orange-400">Anime</h2>
                <ResultsGrid results={results.anime} isLoading={false} hasSearched={true} />
                {hasMore.anime && (
                  <div className="mt-6 flex justify-center">
                    <button
                      onClick={() => handleLoadMore('anime')}
                      disabled={isLoadingMore.anime}
                      className="px-6 py-2 bg-orange-600 hover:bg-orange-500 text-white font-bold rounded-full transition-all shadow-[0_0_15px_rgba(251,146,60,0.3)] hover:shadow-[0_0_25px_rgba(251,146,60,0.5)] disabled:opacity-50 disabled:cursor-not-allowed transform hover:-translate-y-1"
                    >
                      {isLoadingMore.anime ? 'Loading...' : 'Load More Anime'}
                    </button>
                  </div>
                )}
              </div>
            )}

            {(!isLoading && results.movies?.length > 0) && (
              <div>
                <h2 className="text-2xl font-bold mb-4 text-blue-400">Movies</h2>
                <ResultsGrid results={results.movies} isLoading={false} hasSearched={true} />
                {hasMore.movies && (
                  <div className="mt-6 flex justify-center">
                    <button
                      onClick={() => handleLoadMore('movies')}
                      disabled={isLoadingMore.movies}
                      className="px-6 py-2 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-full transition-all shadow-[0_0_15px_rgba(96,165,250,0.3)] hover:shadow-[0_0_25px_rgba(96,165,250,0.5)] disabled:opacity-50 disabled:cursor-not-allowed transform hover:-translate-y-1"
                    >
                      {isLoadingMore.movies ? 'Loading...' : 'Load More Movies'}
                    </button>
                  </div>
                )}
              </div>
            )}

            {isLoading && (
              <div>
                <h2 className="text-2xl font-bold mb-4">Searching...</h2>
                <ResultsGrid results={[]} isLoading={true} hasSearched={true} />
              </div>
            )}

            {(!isLoading && (!results.games?.length && !results.anime?.length && !results.movies?.length)) && (
              <div>
                <h2 className="text-2xl font-bold mb-4">Search Results</h2>
                <ResultsGrid results={[]} isLoading={false} hasSearched={true} />
              </div>
            )}


          </div>
        )}
      </div>
    </div>
  );
}
