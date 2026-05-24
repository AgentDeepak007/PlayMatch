import React, { useState, useEffect } from 'react';
import axios from 'axios';
import SearchBar from '../components/SearchBar';
import ResultsGrid from '../components/ResultsGrid';
import { useAuth } from '../context/AuthContext';

export default function CategoryPage({ title, endpoint, colorClass }) {
  const { addSearch } = useAuth();
  const [results, setResults] = useState([]);
  const [trendingItems, setTrendingItems] = useState([]);
  const [bestItems, setBestItems] = useState([]);
  const [isInitialLoading, setIsInitialLoading] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const [page, setPage] = useState(1);
  const [currentQuery, setCurrentQuery] = useState("");
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(false);

  useEffect(() => {
    const fetchInitialData = async () => {
      setIsInitialLoading(true);
      try {
        const categoryParam = title.toLowerCase();
        
        const [trendingRes, bestRes] = await Promise.all([
          axios.get(`http://localhost:8000/trending/${categoryParam}`),
          axios.get(`http://localhost:8000/best/${categoryParam}`)
        ]);

        setTrendingItems(trendingRes.data);
        setBestItems(bestRes.data);
      } catch (error) {
        console.error("Error fetching initial data:", error);
      } finally {
        setIsInitialLoading(false);
      }
    };

    // Only fetch if we haven't searched yet
    if (!hasSearched) {
      fetchInitialData();
    }
  }, [title, hasSearched]);

  const handleSearch = async (query) => {
    setIsLoading(true);
    setHasSearched(true);
    setCurrentQuery(query);
    setPage(1);
    addSearch(query);
    try {
      const response = await axios.get(`http://localhost:8000${endpoint}?query=${encodeURIComponent(query)}&page=1`);
      setResults(response.data);
      if (response.data.length > 0) {
        setHasMore(true);
      } else {
        setHasMore(false);
      }
    } catch (error) {
      console.error(`Error searching ${title}:`, error);
      setResults([]);
      setHasMore(false);
    } finally {
      setIsLoading(false);
    }
  };

  const handleLoadMore = async () => {
    setIsLoadingMore(true);
    const nextPage = page + 1;
    try {
      const response = await axios.get(`http://localhost:8000${endpoint}?query=${encodeURIComponent(currentQuery)}&page=${nextPage}`);
      const newResults = response.data;
      
      setResults(prev => [...prev, ...newResults]);
      setPage(nextPage);
      
      if (newResults.length === 0) {
        setHasMore(false);
      }
    } catch (error) {
      console.error("Error loading more:", error);
    } finally {
      setIsLoadingMore(false);
    }
  };

  return (
    <div 
      className="min-h-[calc(100vh-64px)] w-full bg-cover bg-center bg-fixed relative"
      style={{ backgroundImage: "url('/Main.png')" }}
    >
      {/* Dark overlay for readability */}
      <div className="absolute inset-0 bg-black/40 pointer-events-none z-0"></div>
      
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-bold mb-6">
            Search <span className={colorClass}>{title}</span>
          </h1>
          <SearchBar placeholder={`Search ${title.toLowerCase()}...`} onSearch={handleSearch} />
        </div>

        {!hasSearched && (
          <div className="mt-16 space-y-16">
            {isInitialLoading ? (
              <div className="text-center text-gray-400">Loading curated collections...</div>
            ) : (
              <>
                {trendingItems.length > 0 && (
                  <div>
                    <div className="flex items-center gap-3 mb-6">
                      <span className="text-3xl">🔥</span>
                      <h2 className="text-3xl font-bold text-white drop-shadow-sm">Trending Now</h2>
                    </div>
                    <ResultsGrid results={trendingItems} isLoading={false} hasSearched={true} />
                  </div>
                )}

                {bestItems.length > 0 && (
                  <div>
                    <div className="flex items-center gap-3 mb-6">
                      <span className="text-3xl">🏆</span>
                      <h2 className="text-3xl font-bold text-white drop-shadow-sm">Best of All Time</h2>
                    </div>
                    <ResultsGrid results={bestItems} isLoading={false} hasSearched={true} />
                  </div>
                )}
              </>
            )}
          </div>
        )}

        <ResultsGrid results={results} isLoading={isLoading} hasSearched={hasSearched} />

        {hasSearched && hasMore && !isLoading && (
          <div className="mt-8 mb-12 flex justify-center">
            <button
              onClick={handleLoadMore}
              disabled={isLoadingMore}
              className={`px-8 py-3 font-bold text-white rounded-full transition-all disabled:opacity-50 disabled:cursor-not-allowed transform hover:-translate-y-1 shadow-[0_0_15px_rgba(255,255,255,0.2)] hover:shadow-[0_0_25px_rgba(255,255,255,0.4)] ${colorClass.replace('text-', 'bg-').replace('400', '600')} hover:brightness-110`}
            >
              {isLoadingMore ? 'Loading...' : 'Load More Results'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
