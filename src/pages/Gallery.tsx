
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { getUserPhotoStrips, PhotoStripData } from '@/services/photoService';
import { formatDistanceToNow } from 'date-fns';
import { Image } from 'lucide-react';


const Gallery = () => {
  const [photoStrips, setPhotoStrips] = useState<PhotoStripData[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { currentUser } = useAuth();
  const navigate = useNavigate();

  // redirect to login if user is not authenticated
  useEffect(() => {
    if (!currentUser) {
      navigate('/login');
      return;
    }

    // fetch user's photostrips from firestore
    async function fetchPhotoStrips() {
      try {
        const strips = await getUserPhotoStrips(currentUser.uid);
        console.log("Fetched strips:", strips);
        setPhotoStrips(strips);
      } catch (error) {
        console.error('Error fetching photostrips:', error);
        
      } finally {
        setIsLoading(false);
      }
    }

    fetchPhotoStrips();
  }, [currentUser, navigate]);

  // show loading state while fetching
  if (isLoading) {
    return (
      <div className="min-h-screen p-4 md:p-8 bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-semibold text-gray-700">Loading your gallery...</h2>
          <div className="mt-4 w-16 h-16 border-4 border-photobooth-accent border-t-transparent rounded-full animate-spin mx-auto"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen p-4 md:p-8 bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50">
      <div className="max-w-5xl mx-auto">
        <header className="text-center mb-8">
          <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-photobooth-primary via-photobooth-accent to-photobooth-secondary bg-clip-text text-transparent">
            Your Photo Gallery
          </h1>
          <p className="mt-2 text-gray-600">
            View all your saved photostrips
          </p>
        </header>

        <div className="flex justify-between items-center mb-6">
          <Button variant="outline" onClick={() => navigate('/')}>
            Back to Photobooth
          </Button>
        </div>

        {photoStrips.length === 0 ? (
          <div className="text-center p-8 bg-white rounded-lg shadow-sm border">
            <div className="flex justify-center mb-4">
              <Image size={64} className="text-gray-300" />
            </div>
            <h2 className="text-2xl font-semibold text-gray-700">No photos yet</h2>
            <p className="mt-2 text-gray-500">
              Capture some memories at the photobooth to see them here!
            </p>
            <Button 
              /* button to go back to photobooth */
              className="mt-4 bg-photobooth-accent hover:bg-photobooth-accent/80"
              onClick={() => navigate('/')}
            >
              Go to Photobooth
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {photoStrips.map((strip) => (
              <Card key={strip.id} className="overflow-hidden hover:shadow-md transition-shadow animate-fade-in">
                <CardContent className="p-4">
                  <div className="aspect-[9/16] w-full overflow-hidden rounded-md mb-3">
                    <img 
                      src={strip.imgbbUrl} 
                      alt="Photostrip" 
                      className="w-full h-full object-cover"
                      loading="lazy"
                    />
                  </div>
                  <div className="flex justify-between items-start">
                    <div>
                      {strip.caption && (
                        <p className="font-medium text-gray-800">{strip.caption}</p>
                      )}
                      {strip.dateStamp && (
                        <p className="text-sm text-gray-600">{strip.dateStamp}</p>
                      )}
                      <p className="text-sm text-gray-500">
                        {formatDistanceToNow(strip.createdAt, { addSuffix: true })}
                      </p>
                    </div>
                    <a 
                      href={strip.imgbbUrl} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="text-sm text-photobooth-accent hover:underline"
                    >
                      View full size
                    </a>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Gallery;
