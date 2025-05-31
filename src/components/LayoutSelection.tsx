
import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Camera } from 'lucide-react';

interface LayoutSelectionProps {
  currentLayout: string;
  onSelectLayout: (layout: string) => void;
}

const LayoutSelection: React.FC<LayoutSelectionProps> = ({ 
  currentLayout, 
  onSelectLayout 
}) => {
  const layouts = [
    { 
      id: "layout-2", 
      name: "Two Photos", 
      description: "Classic layout with two photos - perfect for before & after", 
      photoCount: 2 
    },
    { 
      id: "layout-3", 
      name: "Three Photos", 
      description: "Traditional photostrip with three moments captured", 
      photoCount: 3 
    },
    { 
      id: "layout-4", 
      name: "Four Photos", 
      description: "Extended layout with four photos for more memories", 
      photoCount: 4 
    }
  ];

  return (
    <div className="container mx-auto animate-fade-in">
      <div className="text-center mb-8">
        <h2 className="text-3xl font-bold bg-gradient-to-r from-photobooth-primary to-photobooth-accent bg-clip-text text-transparent">
          Choose Your Layout
        </h2>
        <p className="text-gray-600 mt-2">
          Select how many photos you'd like in your photostrip
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {layouts.map((layout) => (
          <Card 
            key={layout.id}
            className={`overflow-hidden hover:shadow-lg transition-all duration-300 cursor-pointer ${
              currentLayout === layout.id ? 'ring-2 ring-photobooth-accent ring-offset-4' : ''
            }`}
            onClick={() => onSelectLayout(layout.id)}
          >
            <CardContent className="p-0">
              <div className="aspect-[3/4] w-full relative">
                {/* generate a visual representation of the layout */}
                <div className="absolute inset-0 p-6 flex flex-col justify-center items-center">
                  <div className="w-full">
                    {Array.from({ length: layout.photoCount }).map((_, i) => (
                      <div 
                        key={i}
                        className="w-full aspect-square bg-gradient-to-br from-white/80 to-gray-100 border-4 border-white shadow-md mb-4 rounded-md flex items-center justify-center"
                      >
                        <Camera className="text-gray-400 h-10 w-10" />
                      </div>
                    ))}
                  </div>
                </div>
                
                {/* overlay with info */}
                <div className="absolute inset-0 flex flex-col justify-end bg-gradient-to-t from-black/70 to-transparent p-4 text-white">
                  <h3 className="text-xl font-bold">{layout.name}</h3>
                  <p className="text-sm text-white/80">{layout.description}</p>
                </div>
              </div>
              
              {/* button to select layout */}
              <div className="p-4 bg-white">
                <Button 
                  className={`w-full ${
                    currentLayout === layout.id 
                      ? 'bg-gradient-to-r from-photobooth-primary to-photobooth-accent' 
                      : 'bg-gray-200 text-gray-800 hover:bg-gray-300'
                  }`}
                  onClick={() => onSelectLayout(layout.id)}
                >
                  {currentLayout === layout.id ? 'Selected' : 'Select Layout'}
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
};

export default LayoutSelection;
