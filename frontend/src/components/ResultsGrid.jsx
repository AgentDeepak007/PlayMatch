import React from 'react';
import Card from './Card';

export default function ResultsGrid({ results, isLoading, hasSearched }) {
  if (isLoading) {
    return (
      <div className="flex justify-center items-center py-20">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-purple-500"></div>
      </div>
    );
  }

  if (hasSearched && (!results || results.length === 0)) {
    return (
      <div className="text-center py-20 text-gray-400">
        <p className="text-xl">No results found.</p>
        <p className="mt-2 text-sm">Try adjusting your search terms.</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-6 py-8">
      {results?.map((item, index) => (
        <Card key={item.id || index} item={item} />
      ))}
    </div>
  );
}
