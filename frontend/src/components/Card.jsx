import React from 'react';
import { Gamepad2, Tv, Film } from 'lucide-react';

export default function Card({ item }) {
  // Determine icon and color based on type
  const getTypeConfig = (type) => {
    switch (type?.toLowerCase()) {
      case 'game':
        return { icon: <Gamepad2 size={16} />, color: 'bg-green-500/10 text-green-400 border-green-500/20' };
      case 'anime':
        return { icon: <Tv size={16} />, color: 'bg-orange-500/10 text-orange-400 border-orange-500/20' };
      case 'movie':
        return { icon: <Film size={16} />, color: 'bg-blue-500/10 text-blue-400 border-blue-500/20' };
      default:
        return { icon: null, color: 'bg-gray-500/10 text-gray-400 border-gray-500/20' };
    }
  };

  const getExternalLink = (type, title) => {
    const encodedTitle = encodeURIComponent(title);
    switch (type?.toLowerCase()) {
      case 'game':
        return `https://store.steampowered.com/search/?term=${encodedTitle}`;
      case 'anime':
        return `https://www.crunchyroll.com/search?q=${encodedTitle}`;
      case 'movie':
        return `https://www.netflix.com/search?q=${encodedTitle}`;
      default:
        return '#';
    }
  };

  const { icon, color } = getTypeConfig(item.type);
  const link = getExternalLink(item.type, item.title);

  return (
    <a 
      href={link}
      target="_blank"
      rel="noopener noreferrer"
      className="bg-gray-800/80 backdrop-blur-sm border border-gray-700 rounded-2xl overflow-hidden card-hover flex flex-col h-full block cursor-pointer transition-transform duration-300 hover:-translate-y-1"
    >
      <div className="relative aspect-[3/4] w-full overflow-hidden bg-gray-900">
        {item.image ? (
          <img 
            src={item.image} 
            alt={item.title} 
            className="w-full h-full object-cover transition-transform duration-500 hover:scale-110"
            loading="lazy"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-gray-600">
            No Image
          </div>
        )}
        <div className={`absolute top-3 right-3 px-3 py-1 rounded-full text-xs font-semibold flex items-center gap-1.5 border backdrop-blur-md ${color}`}>
          {icon} {item.type}
        </div>
      </div>
      <div className="p-4 flex-1 flex flex-col justify-between">
        <h3 className="text-lg font-bold text-white line-clamp-2 mb-2" title={item.title}>
          {item.title}
        </h3>
        {item.year && item.year !== 'N/A' && (
          <p className="text-sm text-gray-400 font-medium">{item.year}</p>
        )}
      </div>
    </a>
  );
}
