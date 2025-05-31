import React from 'react';
import { FilterType } from '@/utils/imageUtils';


interface FiltersProps {
  currentFilter: FilterType;
  onChange: (filter: FilterType) => void;
}

// component to display and select image filters
const Filters: React.FC<FiltersProps> = ({ currentFilter, onChange }) => {
  const filters: { name: string; type: FilterType; description: string }[] = [
    { name: 'Normal', type: 'none', description: 'No filter' },
    { name: 'Grayscale', type: 'grayscale', description: 'Black and white' },
    { name: 'Sepia', type: 'sepia', description: 'Warm brown tones' },
    { name: 'Invert', type: 'invert', description: 'Negative colors' },
    { name: 'Blur', type: 'blur', description: 'Soft focus effect' },
    { name: 'Vintage', type: 'vintage', description: 'Retro film look' },
  ];

  // render filter buttons
  return (
    <div className="p-4">
      <h3 className="font-medium text-lg mb-3">Filters</h3>
      <div className="flex flex-wrap gap-2">
        {filters.map((filter) => (
          <button
            key={filter.type}
            className={`px-3 py-1 rounded-full text-sm transition-all ${
              currentFilter === filter.type
                ? 'bg-photobooth-accent text-white'
                : 'bg-gray-100 hover:bg-gray-200'
            }`}
            onClick={() => onChange(filter.type)}
            title={filter.description}
          >
            {filter.name}
          </button>
        ))}
      </div>
    </div>
  );
};

export default Filters;
