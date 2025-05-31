import React, { useEffect, useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { getUserPhotoStrips, PhotoStripData, deletePhotoStrip } from '@/services/photoService';
import { formatDistanceToNow } from 'date-fns';
import { Image, Trash, Share, Download } from 'lucide-react';
import { downloadImage } from '@/utils/imageUtils';

interface GalleryProps {
  userId: string;
}

// gallery component to display user's photo strips
const Gallery: React.FC<GalleryProps> = ({ userId }) => {
  const [photoStrips, setPhotoStrips] = useState<PhotoStripData[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [sortOrder, setSortOrder] = useState<'newest' | 'oldest'>('newest');
  const [filterLayout, setFilterLayout] = useState<string>('all');
  
  // fetch user's photo strips from firestore
  useEffect(() => {
    if (!userId) return;

    async function fetchPhotoStrips() {
      try {
        setIsLoading(true);
        const strips = await getUserPhotoStrips(userId);
        console.log("Fetched strips:", strips);
        setPhotoStrips(strips);
      } catch (error) {
        console.error('Error fetching photostrips:', error);
      } finally {
        setIsLoading(false);
      }
    }

    fetchPhotoStrips();
  }, [userId]);

  // sort and filter photo strips based on user preferences
  const sortedAndFilteredPhotoStrips = [...photoStrips]
    .filter(strip => filterLayout === 'all' || strip.layout === filterLayout)
    .sort((a, b) => {
      const dateA = new Date(a.createdAt).getTime();
      const dateB = new Date(b.createdAt).getTime();
      return sortOrder === 'newest' ? dateB - dateA : dateA - dateB;
    });

  const handleShareStrip = (url: string) => {
    if (navigator.share) {
      navigator.share({
        title: 'Check out my photo strip!',
        text: 'I created this cool photo strip with Fun Photobooth!',
        url: url
      }).catch(err => console.error('Error sharing:', err));
    } else {
      // fallback for browsers that don't support Web Share API
      navigator.clipboard.writeText(url);
      
    }
  };

  // delete a photo strip by ID
  const handleDeleteStrip = async (id: string) => {
    try {
      await deletePhotoStrip(id);
      setPhotoStrips(photoStrips.filter(strip => strip.id !== id));
      
    } catch (error) {
      console.error('Error deleting photo strip:', error);
      
    }
  };

  // download a photo strip image
  const handleDownload = (url: string, caption: string) => {
    const filename = caption ? 
      `photostrip-${caption.replace(/\s+/g, '-').toLowerCase()}.jpg` : 
      `photostrip-${new Date().getTime()}.jpg`;
    
    downloadImage(url, filename);
  };

  // show loading state while fetching
  if (isLoading) {
    return (
      <div className="min-h-64 flex items-center justify-center">
        <div className="text-center">
          <div className="mt-4 w-12 h-12 border-4 border-photobooth-accent border-t-transparent rounded-full animate-spin mx-auto"></div>
          <h2 className="text-xl font-semibold text-gray-700 mt-4">Loading your gallery...</h2>
        </div>
      </div>
    );
  }

  // render the gallery
  return (
    <div className="container mx-auto">
      <div className="flex flex-wrap justify-between items-center mb-6 gap-4">
        <h2 className="text-3xl font-bold bg-gradient-to-r from-[#F97316] to-photobooth-primary bg-clip-text text-transparent">
          Your Photo Gallery
        </h2>
        
        {/* filter and sort controls */}
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex items-center gap-2">
            <label className="text-sm text-gray-600">Layout:</label>
            <select 
              value={filterLayout}
              onChange={(e) => setFilterLayout(e.target.value)}
              className="border border-gray-300 rounded-md px-3 py-1 text-sm"
            >
              <option value="all">All layouts</option>
              <option value="layout-2">2 photos</option>
              <option value="layout-3">3 photos</option>
              <option value="layout-4">4 photos</option>
            </select>
          </div>

          {/* sort order control */}
          <div className="flex items-center gap-2">
            <label className="text-sm text-gray-600">Sort by:</label>
            <select 
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value as 'newest' | 'oldest')}
              className="border border-gray-300 rounded-md px-3 py-1 text-sm"
            >
              <option value="newest">Newest first</option>
              <option value="oldest">Oldest first</option>
            </select>
          </div>
        </div>
      </div>

      {/* display message if no photo strips found */}
      {photoStrips.length === 0 ? (
        <div className="text-center p-12 bg-white/80 rounded-lg shadow-sm border animate-fade-in">
          <div className="flex justify-center mb-6">
            <Image size={80} className="text-gray-300" />
          </div>
          <h2 className="text-2xl font-semibold text-gray-700">No photos yet</h2>
          <p className="mt-3 text-gray-500 max-w-md mx-auto">
            Capture some memories at the photobooth to see them here! Your saved photo strips will appear in this gallery.
          </p>
        </div>
      ) : (
        <>
          <p className="text-sm text-gray-500 mb-4">
            Showing {sortedAndFilteredPhotoStrips.length} of {photoStrips.length} photo strips
          </p>
          
          {/* grid of photo strips */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {sortedAndFilteredPhotoStrips.map((strip) => (
              <Card key={strip.id} className="overflow-hidden hover:shadow-lg transition-all duration-300 transform hover:-translate-y-1 animate-fade-in">
                <CardContent className="p-4">
                  <div className="aspect-[9/16] w-full overflow-hidden rounded-md mb-3 group relative">
                    <img 
                      src={strip.imgbbUrl} 
                      alt="Photostrip" 
                      className="w-full h-full object-cover transition-transform group-hover:scale-105 duration-500"
                      loading="lazy"
                    />
                    <div className="absolute inset-0 bg-gradient-to-b from-transparent to-black/60 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end justify-between p-3">
                      <Button 
                        variant="outline" 
                        size="icon" 
                        className="bg-white/90 hover:bg-white"
                        onClick={() => handleShareStrip(strip.imgbbUrl)}
                        title="Share"
                      >
                        <Share className="h-4 w-4 text-gray-800" />
                      </Button>
                      
                      <div className="flex gap-2">
                        <Button 
                          variant="outline" 
                          size="icon" 
                          className="bg-white/90 hover:bg-white"
                          onClick={() => handleDownload(strip.imgbbUrl, strip.caption)}
                          title="Download"
                        >
                          <Download className="h-4 w-4 text-gray-800" />
                        </Button>
                        
                        <Button 
                          variant="outline" 
                          size="icon" 
                          className="bg-white/90 hover:bg-red-100 hover:text-red-600"
                          onClick={() => handleDeleteStrip(strip.id!)}
                          title="Delete"
                        >
                          <Trash className="h-4 w-4 text-gray-800 hover:text-red-600" />
                        </Button>
                      </div>
                    </div>
                  </div>

                  {/* photo strip details */}
                  <div>
                    {strip.caption && (
                      <p className="font-medium text-gray-800 truncate">{strip.caption}</p>
                    )}
                    {strip.dateStamp && (
                      <p className="text-sm text-gray-600 mt-1">{strip.dateStamp}</p>
                    )}
                    <div className="flex items-center justify-between mt-1">
                      <p className="text-sm text-gray-500">
                        {formatDistanceToNow(strip.createdAt, { addSuffix: true })}
                      </p>
                      
                      {strip.locationData && (
                        <p className="text-xs text-gray-500 truncate ml-2 max-w-[180px]" title={strip.locationData}>
                          📍 {strip.locationData}
                        </p>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
          
          {/* message if no photo strips match filter */}
          {photoStrips.length > 0 && sortedAndFilteredPhotoStrips.length === 0 && (
            <div className="text-center p-8 bg-white/80 rounded-lg shadow-sm border mt-4">
              <p className="text-gray-600">No photo strips match your current filter settings.</p>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default Gallery;
