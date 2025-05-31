import React, { useEffect, useState, forwardRef } from 'react';
import {
  createPhotoStrip,
  downloadImage,
  FilterType,
  CANVAS_FILTERS, 
} from '@/utils/imageUtils';
import { Button } from '@/components/ui/button';
import { Download, Printer } from 'lucide-react';

interface PhotoStripProps {
  photos: string[];
  filter: FilterType;
  text: string;
  frameColor: string;
  textColor: string;
  dateStamp?: string;
  className?: string;
  layoutType?: 'layout-2' | 'layout-3' | 'layout-4';
}

// component to generate and display a photo strip
const PhotoStrip = forwardRef<HTMLDivElement, PhotoStripProps>(
  (
    {
      photos,
      filter,
      text,
      frameColor,
      textColor,
      dateStamp = '',
      className = '',
      layoutType = 'layout-3',
    },
    ref,
  ) => {
    const [src, setSrc] = useState('');
    const [isGenerating, setGenerating] = useState(false);
    const [isPrinting, setPrinting] = useState(false);
    const [isPrinted, setPrinted] = useState(false);

    /* generate every change */
    useEffect(() => {
      if (photos.length === 0) return;

      const run = async () => {
        setGenerating(true);
        try {
          const out = await createPhotoStrip(
            photos,
            filter,
            text,
            frameColor,
            textColor,
            dateStamp,
            layoutType,
          );
          setSrc(out);

          // fake printer animation
          setTimeout(() => {
            setPrinting(true);
            setTimeout(() => setPrinted(true), 2800);
          }, 500);
        } catch (e) {
          console.error('createPhotoStrip failed:', e);
        } finally {
          setGenerating(false);
        }
      };

      run();
    }, [photos, filter, text, frameColor, textColor, dateStamp, layoutType]);

    /* dim helpers */
    const dims =
      layoutType === 'layout-2'
        ? { w: 'w-[280px]', h: 'h-[400px]' }
        : layoutType === 'layout-4'
        ? { w: 'w-[300px]', h: 'h-[720px]' }
        : { w: 'w-[280px]', h: 'h-[560px]' };

    if (photos.length === 0) return null;

    /* render */
    return (
      <div ref={ref} className={`flex flex-col items-center ${className}`}>
        {isGenerating ? (
          <div className="flex flex-col items-center justify-center p-8">
            <div className="animate-spin h-8 w-8 border-4 border-photobooth-primary border-t-transparent rounded-full mb-4" />
            <p className="text-sm text-gray-500">Generating photo strip…</p>
          </div>
        ) : (
          <>
            {/* printer top */}
            <div
              className={`relative ${dims.w} h-16 bg-gradient-to-b from-gray-700 to-gray-900 rounded-t-lg mb-1 overflow-hidden flex justify-center items-center`}
            >
              <div className="absolute bottom-0 w-[85%] h-1 bg-black" />
              <div className="h-4 w-24 bg-gray-800 rounded-md flex items-center justify-center">
                <div className="h-1 w-16 bg-gray-600 rounded-full" />
              </div>
            </div>

            {/* photo strip */}
            {src && (
              <div
                className={`border-8 border-white shadow-xl rounded ${dims.w} ${dims.h} ${
                  isPrinting ? 'animate-print-out' : 'opacity-0 h-0'
                } relative overflow-hidden`}
              >
                <div className="absolute inset-0 bg-white opacity-10 animate-flash" />
                <img
                  src={src}
                  alt="Photo Strip"
                  className="w-full h-full object-cover z-10"
                  style={{ filter: CANVAS_FILTERS[filter] ?? 'none' }} // ← LIVE FILTER
                />
              </div>
            )}

            {/* buttons */}
            <div className={`mt-6 space-y-2 ${isPrinted ? 'animate-fade-in' : 'opacity-0'}`}>
              <Button
                className="bg-photobooth-primary hover:bg-photobooth-primary/90 w-full"
                disabled={!src || !isPrinted}
                onClick={() => downloadImage(src, `photostrip-${Date.now()}.jpg`)}
              >
                <Download className="mr-2 h-4 w-4" />
                Download
              </Button>
              <Button
                variant="outline"
                className="w-full border-dashed border-photobooth-accent text-photobooth-accent"
                disabled={!src || !isPrinted}
              >
                <Printer className="mr-2 h-4 w-4" /> Print
              </Button>
            </div>
          </>
        )}
      </div>
    );
  },
);

PhotoStrip.displayName = 'PhotoStrip';
export default PhotoStrip;
