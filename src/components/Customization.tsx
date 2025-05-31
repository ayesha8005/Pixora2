import React, { useState, useEffect, useCallback } from 'react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { FilterType } from '@/utils/imageUtils';
import { format } from 'date-fns';
import Filters from './Filters';
import { MapPin } from 'lucide-react';
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";

interface CustomizationProps {
  text: string;
  onTextChange: (text: string) => void;
  frameColor: string;
  onFrameColorChange: (color: string) => void;
  filter: FilterType;
  onFilterChange: (filter: FilterType) => void;
  dateStamp: string;
  onDateStampChange: (date: string) => void;
  textColor: string;
  onTextColorChange: (color: string) => void;
  locationData?: string;
  onLocationChange: (location: string) => void;
}

const Customization: React.FC<CustomizationProps> = ({
  text,
  onTextChange,
  frameColor,
  onFrameColorChange,
  filter,
  onFilterChange,
  dateStamp,
  onDateStampChange,
  textColor,
  onTextColorChange,
  locationData = '',
  onLocationChange
}) => {
  const [showDate, setShowDate] = useState(!!dateStamp);
  const [dateFormat, setDateFormat] = useState('MMM d, yyyy');
  const [activeTab, setActiveTab] = useState('style');
  const [localText, setLocalText] = useState(text);
  const [localLocation, setLocalLocation] = useState(locationData);
  
  // debounce function
  const debounce = useCallback((func: Function, delay: number) => {
    let timeoutId: NodeJS.Timeout;
    return (...args: any[]) => {
      clearTimeout(timeoutId);
      timeoutId = setTimeout(() => func.apply(null, args), delay);
    };
  }, []);

  const debouncedTextChange = useCallback(
    debounce((value: string) => onTextChange(value), 800),
    [onTextChange, debounce]
  );

  const debouncedLocationChange = useCallback(
    debounce((value: string) => onLocationChange(value), 800),
    [onLocationChange, debounce]
  );

  // handle local text changes
  const handleTextChange = (value: string) => {
    setLocalText(value);
    debouncedTextChange(value);
  };

  // handle local location changes
  const handleLocationChange = (value: string) => {
    setLocalLocation(value);
    debouncedLocationChange(value);
  };

  // update local state when props change
  useEffect(() => {
    setLocalText(text);
  }, [text]);

  useEffect(() => {
    setLocalLocation(locationData);
  }, [locationData]);

  // color options
  const frameColors = [
    { name: 'White', value: '#ffffff' },
    { name: 'Black', value: '#000000' },
    { name: 'Blue', value: '#3b82f6' },
    { name: 'Pink', value: '#ec4899' },
    { name: 'Purple', value: '#8b5cf6' },
    { name: 'Green', value: '#10b981' },
  ];
  
  const textColors = [
    { name: 'White', value: '#ffffff' },
    { name: 'Black', value: '#000000' },
    { name: 'Blue', value: '#3b82f6' },
    { name: 'Pink', value: '#ec4899' },
    { name: 'Purple', value: '#8b5cf6' },
    { name: 'Green', value: '#10b981' },
    { name: 'Gold', value: '#d4af37' },
  ];
  
  const dateFormats = [
    { name: format(new Date(), 'MMM d, yyyy'), value: 'MMM d, yyyy' },
    { name: format(new Date(), 'MM/dd/yyyy'), value: 'MM/dd/yyyy' },
    { name: format(new Date(), 'yyyy-MM-dd'), value: 'yyyy-MM-dd' },
    { name: format(new Date(), 'EEEE, MMM do'), value: 'EEEE, MMM do' },
    { name: format(new Date(), 'd MMM yyyy'), value: 'd MMM yyyy' }
  ];
  
  // handle frame color change
  const handleDateToggle = (checked: boolean) => {
    setShowDate(checked);
    if (checked) {
      const formattedDate = format(new Date(), dateFormat);
      onDateStampChange(formattedDate);
    } else {
      onDateStampChange('');
    }
  };
  
  const handleDateFormatChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newFormat = e.target.value;
    setDateFormat(newFormat);
    if (showDate) {
      const formattedDate = format(new Date(), newFormat);
      onDateStampChange(formattedDate);
    }
  };

  
  return (
    <div className="space-y-6 p-6 bg-white/80 backdrop-blur-sm rounded-xl shadow-lg border border-gray-100">
      <h2 className="text-2xl font-semibold text-photobooth-primary font-['Playfair_Display'] mb-4">
        Customize Your Photostrip
      </h2>

      {/* tabs for style and filters */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid grid-cols-2 mb-4">
          <TabsTrigger value="style">Style</TabsTrigger>
          <TabsTrigger value="filters">Filters</TabsTrigger>
        </TabsList>
        
        <TabsContent value="style" className="space-y-4">
          <div>
            <Label htmlFor="caption">Add Caption</Label>
            <Input
              id="caption"
              type="text"
              placeholder="Add a caption to your photo strip"
              value={localText}
              onChange={(e) => handleTextChange(e.target.value)}
              className="mt-1"
            />
          </div>

          {/* frame and text color selection */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label className="block mb-2">Frame Color</Label>
              <div className="flex flex-wrap gap-2">
                {frameColors.map((color) => (
                  <button
                    key={color.value}
                    className={`w-8 h-8 rounded-full transition-all ${
                      frameColor === color.value
                        ? 'ring-2 ring-photobooth-accent ring-offset-2'
                        : ''
                    }`}
                    style={{ backgroundColor: color.value }}
                    onClick={() => onFrameColorChange(color.value)}
                    title={color.name}
                  />
                ))}
                <Input
                  type="color"
                  value={frameColor}
                  onChange={(e) => onFrameColorChange(e.target.value)}
                  className="w-8 h-8 p-0 rounded-full overflow-hidden"
                />
              </div>
            </div>

            {/* text color selection */}
            <div>
              <Label className="block mb-2">Text Color</Label>
              <div className="flex flex-wrap gap-2">
                {textColors.map((color) => (
                  <button
                    key={color.value}
                    className={`w-8 h-8 rounded-full transition-all ${
                      textColor === color.value
                        ? 'ring-2 ring-photobooth-accent ring-offset-2'
                        : ''
                    }`}
                    style={{ backgroundColor: color.value }}
                    onClick={() => onTextColorChange(color.value)}
                    title={color.name}
                  />
                ))}
                <Input
                  type="color"
                  value={textColor}
                  onChange={(e) => onTextColorChange(e.target.value)}
                  className="w-8 h-8 p-0 rounded-full overflow-hidden"
                />
              </div>
            </div>
          </div>

          {/* date and location options */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <Label htmlFor="date-toggle">Add Date</Label>
              <Switch 
                id="date-toggle" 
                checked={showDate} 
                onCheckedChange={handleDateToggle} 
              />
            </div>
            
            {/* date format selection */}
            {showDate && (
              <div className="grid grid-cols-1 gap-4">
                <div>
                  <Label htmlFor="date-format">Date Format</Label>
                  <select
                    id="date-format"
                    value={dateFormat}
                    onChange={handleDateFormatChange}
                    className="w-full px-3 py-2 mt-1 border rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-photobooth-accent"
                  >
                    {dateFormats.map(formatOption => (
                      <option key={formatOption.value} value={formatOption.value}>
                        {formatOption.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            )}

            {/* location input */}
            <div>
              <Label htmlFor="location" className="flex items-center mb-2">
                <MapPin className="mr-2 h-4 w-4" />
                Add Location
              </Label>
              <Input
                id="location"
                type="text"
                placeholder="Enter your location (e.g., New York, USA)"
                value={localLocation}
                onChange={(e) => handleLocationChange(e.target.value)}
                className="mt-1"
              />
              {localLocation && (
                <p className="text-xs text-green-600 mt-1">
                  📍 {localLocation}
                </p>
              )}
            </div>
          </div>
        </TabsContent>
        
        {/* filters tab content */}
        <TabsContent value="filters">
          <div>
            <Filters currentFilter={filter} onChange={onFilterChange} />
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default Customization;
