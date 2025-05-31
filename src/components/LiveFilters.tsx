import React, { useState } from 'react';
import { Button } from '@/components/ui/button';

interface LiveFiltersProps {
  onSelectFilter: (filterClass: string) => void;
  currentFilter: string;
}

// live filters component to display and apply live filters
const LiveFilters: React.FC<LiveFiltersProps> = ({ onSelectFilter, currentFilter }) => {
  const filters = [
    { name: 'Normal', class: 'filter-none', preview: 'none' },
    { name: 'Warm', class: 'filter-warm', preview: 'sepia(0.3) saturate(1.5) hue-rotate(-15deg)' },
    { name: 'Cool', class: 'filter-cool', preview: 'saturate(1.5) hue-rotate(15deg) brightness(1.1)' },
    { name: 'Vintage', class: 'filter-vintage', preview: 'sepia(0.4) contrast(1.2) saturate(0.8)' },
    { name: 'Noir', class: 'filter-noir', preview: 'grayscale(1) contrast(1.2) brightness(0.9)' },
    { name: 'Dreamy', class: 'filter-dreamy', preview: 'contrast(0.9) brightness(1.1) saturate(1.3) blur(0.5px)' },
    { name: 'Summer', class: 'filter-summer', preview: 'brightness(1.2) saturate(1.4) hue-rotate(5deg)' },
    { name: 'Winter', class: 'filter-winter', preview: 'brightness(1.1) saturate(0.8) hue-rotate(-10deg) contrast(1.1)' }
  ];

  // render live filter buttons
  return (
    <div className="p-3 backdrop-blur-sm bg-white/40 rounded-lg shadow-sm">
      <h3 className="font-medium text-sm mb-3 text-gray-800">Live Filters</h3>
      <div className="flex flex-wrap gap-2 justify-center">
        {filters.map((filter) => (
          <Button 
            key={filter.class}
            variant={currentFilter === filter.class ? "default" : "outline"}
            size="sm"
            className={`relative overflow-hidden group ${currentFilter === filter.class ? 'bg-photobooth-accent text-white' : 'bg-white/80 hover:bg-white/95'} transition-all`}
            onClick={() => onSelectFilter(filter.class)}
          >
            <div 
              className="absolute inset-0 opacity-40 rounded-sm overflow-hidden group-hover:opacity-60 transition-opacity"
              style={{ filter: filter.preview }}
            >
              <div className="w-full h-full bg-gradient-to-br from-purple-300 to-pink-200"></div>
            </div>
            <span className="relative z-10">{filter.name}</span>
            
            {currentFilter === filter.class && (
              <span className="absolute bottom-0 left-0 right-0 h-1 bg-white opacity-70"></span>
            )}
          </Button>
        ))}
      </div>
    </div>
  );
};

export default LiveFilters;
