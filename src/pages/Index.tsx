import React, { useState, useRef, useEffect } from 'react';
import Webcam from 'react-webcam';
import { Button } from '@/components/ui/button';
import { Save, Camera } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { uploadToImgBB, savePhotoStripToFirestore } from '@/services/photoService';
import Customization from '@/components/Customization';
import PhotoStrip from '@/components/PhotoStrip';
import LiveFilters from '@/components/LiveFilters';
import { FilterType, CANVAS_FILTERS } from '@/utils/imageUtils';
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import Gallery from '@/components/Gallery';
import LayoutSelection from '@/components/LayoutSelection';
import UserMenu from '@/components/UserMenu';

const Index = () => {
   // refs
  const webcamRef = useRef<Webcam>(null); // live webcam feed
  const photoStripRef = useRef<HTMLDivElement>(null); // final strip preview element
  
  // state
  const [photos, setPhotos] = useState<string[]>([]); // captured images
  const [text, setText] = useState<string>(''); // custom caption
  const [frameColor, setFrameColor] = useState<string>('#ffffff');
  const [filter, setFilter] = useState<FilterType>('none');
  const [dateStamp, setDateStamp] = useState<string>('');
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [showSavedConfirmation, setShowSavedConfirmation] = useState<boolean>(false);
  const [countdown, setCountdown] = useState<number | null>(null);
  const [activeTab, setActiveTab] = useState<string>("photobooth");
  const [countdownSeconds, setCountdownSeconds] = useState<number>(3);
  const [layoutType, setLayoutType] = useState<string>("layout-3");
  const [locationData, setLocationData] = useState<string>("");
  const [liveFilter, setLiveFilter] = useState<string>("filter-none");
  const [textColor, setTextColor] = useState<string>('#ffffff');
  
  // auth / navigation
  const { currentUser } = useAuth();
  const navigate = useNavigate();
  
  // webcam constraints
  const videoConstraints = {
    width: 480,
    height: 480,
    facingMode: "user"
  };

  // redirect unauthenticated users
  useEffect(() => {
    if (!currentUser) {
      navigate('/login');
    }
  }, [currentUser, navigate]);

  const getMaxPhotos = () => {
    switch (layoutType) {
      case "layout-2": return 2;
      case "layout-4": return 4;
      default: return 3; // layout-3 is default
    }
  };

  const startCountdown = () => {
    setCountdown(countdownSeconds);
  };

  useEffect(() => {
    if (countdown === null) return;
    
    if (countdown > 0) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
      return () => clearTimeout(timer);
    } else if (countdown === 0) {
      capture();
      setCountdown(null);
    }
  }, [countdown]);

  // capture single photo with applied live filter

  const capture = () => {
    const raw = webcamRef.current?.getScreenshot();
    if (!raw) return;
  
    // paint the raw frame onto an off-screen canvas with the current filter
    const img = new Image();
    img.onload = () => {
      const c = document.createElement('canvas');
      c.width = img.width;
      c.height = img.height;
      const ctx = c.getContext('2d');
      if (!ctx) return;
  
      // apply the current live filter from CANVAS_FILTERS map
      ctx.filter = CANVAS_FILTERS[liveFilter as FilterType] ?? 'none';
  
      ctx.drawImage(img, 0, 0);
  
      // convert the canvas to a data URL (jpeg) with the filter applied
      const filteredDataURL = c.toDataURL('image/jpeg');
  
      // add this filtered image to photos
      setPhotos(prev => [...prev, filteredDataURL]);
    };
    img.src = raw;
  };

  

  const resetPhotos = () => {
    setPhotos([]);
  };

  const handleLocationChange = (location: string) => {
    setLocationData(location);
  };

  const savePhotoStrip = async () => {
    if (!photoStripRef.current || !currentUser) return;

    setIsSaving(true);
    try {
      // get the photostrip HTML element
      const photoStripElement = photoStripRef.current;
      
      // find the image element inside the photostrip 
      const imgElement = photoStripElement.querySelector('img');
      if (!imgElement || !imgElement.src) {
        throw new Error('Could not find photo strip image');
      }
      
      // use the image's src as the base64 data
      const imgbbUrl = await uploadToImgBB(imgElement.src);
      
      // save metadata to Firestore
      await savePhotoStripToFirestore({
        userId: currentUser.uid,
        imgbbUrl,
        filter,
        frameColor,
        textColor,
        caption: text,
        createdAt: new Date(),
        dateStamp: dateStamp,
        locationData: locationData,
        layout: layoutType
      });

     
      setShowSavedConfirmation(true);
    } catch (error) {
      console.error('Error saving photo strip:', error);
     
    } finally {
      setIsSaving(false);
    }
  };

  const handleTabChange = (value: string) => {
    setActiveTab(value);
    if (value === "layoutSelection" && photos.length > 0) {
      if (window.confirm("Changing layout will reset your photos. Continue?")) {
        resetPhotos();
      } else {
        setActiveTab("photobooth");
        return;
      }
    }
  };

  const formatLocationForDisplay = () => {
    if (!locationData) return dateStamp;
    return dateStamp ? `${dateStamp} | 📍 ${locationData}` : `📍 ${locationData}`;
  };


  // render the main photobooth interface
  return (
    <div className="min-h-screen p-4 bg-gradient-to-br from-[#9b87f5]/20 to-[#D946EF]/20">
      <div className="max-w-7xl mx-auto">
        <header className="flex justify-between items-center mb-8">
          <div className="text-center flex-1">
            <h1 className="text-5xl md:text-6xl font-bold bg-gradient-to-r from-[#9b87f5] via-[#D946EF] to-[#F97316] bg-clip-text text-transparent font-['Playfair_Display']">
            Capture Moments
            </h1>
            <p className="mt-2 text-gray-600 text-lg">
            Your moment, your memories, captured perfectly.
            </p>
          </div>
          <div className="flex items-center">
            <UserMenu />
          </div>
        </header>
        { /* Tabs for navigation */}
        <Tabs value={activeTab} onValueChange={(value) => setActiveTab(value)} className="w-full">
          <TabsList className="grid grid-cols-5 w-full mb-8 bg-photobooth-primary/10 p-1 rounded-xl">
            <TabsTrigger 
              value="layoutSelection"
              className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-photobooth-primary data-[state=active]:to-photobooth-accent data-[state=active]:text-white font-medium"
            >
              Choose Layout
            </TabsTrigger>
            <TabsTrigger 
              value="photobooth"
              className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-photobooth-primary data-[state=active]:to-photobooth-accent data-[state=active]:text-white font-medium"
            >
              Photobooth
            </TabsTrigger>
            <TabsTrigger 
              value="customize"
              className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-photobooth-accent data-[state=active]:to-photobooth-secondary data-[state=active]:text-white font-medium"
              disabled={photos.length === 0}
            >
              Customize
            </TabsTrigger>
            <TabsTrigger 
              value="preview"
              className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-photobooth-secondary data-[state=active]:to-photobooth-accent data-[state=active]:text-white font-medium"
              disabled={photos.length === 0}
            >
              Preview
            </TabsTrigger>
            <TabsTrigger 
              value="gallery"
              className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-[#F97316] data-[state=active]:to-photobooth-primary data-[state=active]:text-white font-medium"
            >
              Gallery
            </TabsTrigger>
          </TabsList>

          {/* layout selection tab */}
          <TabsContent value="layoutSelection" className="animate-fade-in">
            <LayoutSelection 
              currentLayout={layoutType} 
              onSelectLayout={(layout) => {
                setLayoutType(layout);
                setActiveTab("photobooth");
                resetPhotos();
              }} 
            />
          </TabsContent>

          {/* main photobooth tab */}
          <TabsContent value="photobooth" className="animate-fade-in">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              <div className="lg:col-span-2">
                <div className="camera-container bg-gradient-to-br from-gray-800 to-black p-4 rounded-xl shadow-lg relative">
                  {countdown !== null && (
                    <div className="absolute inset-0 flex items-center justify-center bg-black/70 z-10 rounded-xl">
                      <span className="text-9xl font-bold text-white animate-pulse-scale">{countdown}</span>
                    </div>
                  )}
                  <div className="relative overflow-hidden rounded-lg border-4 border-[#9b87f5] shadow-[0_0_15px_rgba(155,135,245,0.5)]">
                    <Webcam
                      audio={false}
                      ref={webcamRef}
                      screenshotFormat="image/jpeg"
                      videoConstraints={videoConstraints}
                      className={`rounded-lg overflow-hidden aspect-square w-full ${liveFilter}`}
                    />
                    {photos.length < getMaxPhotos() && (
                      <div className="absolute bottom-4 left-0 right-0 flex justify-center">
                        <Button
                          onClick={startCountdown}
                          className="bg-[#D946EF] hover:bg-[#D946EF]/80 text-white font-bold py-2 px-6 rounded-full shadow-lg transform transition-all hover:scale-105 flex items-center space-x-2"
                          disabled={photos.length >= getMaxPhotos() || countdown !== null}
                          size="lg"
                        >
                          <Camera className="mr-2 h-5 w-5" />
                          {photos.length === 0 ? "Take First Photo" : 
                          photos.length === getMaxPhotos() - 1 ? "Take Final Photo" : `Take Photo ${photos.length + 1}`}
                        </Button>
                      </div>
                    )}
                  </div>
                  
                  {/* live filters section */}
                  <div className="mt-4">
                    <LiveFilters 
                      onSelectFilter={setLiveFilter}
                      currentFilter={liveFilter}
                    />
                  </div>
                  {/* countdown and retake options */}
                  <div className="mt-6 flex flex-wrap gap-4 items-center justify-between">
                    <div className="flex gap-4">
                      {photos.length > 0 && (
                        <Button 
                          variant="outline"
                          onClick={resetPhotos}
                          className="flex items-center border-[#9b87f5] text-[#9b87f5] hover:bg-[#9b87f5]/10"
                          disabled={isSaving || countdown !== null}
                        >
                          Retake Photos
                        </Button>
                      )}
                    </div>

                    {/* countdown selector */}
                    <div className="flex items-center gap-2">
                      <label htmlFor="countdown-select" className="text-white text-sm">Countdown:</label>
                      <select 
                        id="countdown-select" 
                        value={countdownSeconds}
                        onChange={(e) => setCountdownSeconds(parseInt(e.target.value))}
                        className="bg-white/20 text-white border border-[#9b87f5]/50 rounded px-2 py-1 backdrop-blur-sm"
                      >
                        <option value={3}>3 seconds</option>
                        <option value={5}>5 seconds</option>
                        <option value={10}>10 seconds</option>
                      </select>
                    </div>
                  </div>
                </div>
                {/* photos grid section */}
                <div className="mt-6">
                  <h3 className="font-medium text-lg mb-2">Photos Taken</h3>
                  <div className="grid grid-cols-4 gap-4">
                    {photos.map((photo, index) => (
                      <div 
                        key={index} 
                        className="border-4 border-white shadow-md rounded-md overflow-hidden bg-gray-100 aspect-square"
                      >
                        <img 
                          src={photo} 
                          alt={`Photo ${index + 1}`} 
                          className={`w-full h-full object-cover ${liveFilter}`}
                        />
                      </div>
                    ))}
                    {[...Array(getMaxPhotos() - photos.length)].map((_, index) => (
                      <div 
                        key={`empty-${index}`} 
                        className="border-4 border-white border-dashed shadow-md rounded-md overflow-hidden bg-gray-100 aspect-square flex items-center justify-center"
                      >
                        <span className="text-gray-400 text-sm">Photo {photos.length + index + 1}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
              {/* right sidebar for instructions and progress */}
              <div className="space-y-6">
                {photos.length === 0 ? (
                  <div className="bg-white/80 backdrop-blur-sm p-6 rounded-xl shadow-lg border border-[#9b87f5]/30">
                    <h2 className="text-2xl font-semibold mb-4 text-[#8B5CF6] font-['Playfair_Display']">How to Use</h2>
                    <ol className="list-decimal pl-5 space-y-4 text-gray-700">
                      <li className="animate-fade-in" style={{ animationDelay: "0.1s" }}>
                        <span className="font-medium">Choose your layout</span> in the Layout tab
                      </li>
                      <li className="animate-fade-in" style={{ animationDelay: "0.2s" }}>
                        <span className="font-medium">Click "Take Photo"</span> to start the countdown
                      </li>
                      <li className="animate-fade-in" style={{ animationDelay: "0.3s" }}>
                        <span className="font-medium">Strike a pose!</span> The camera will capture automatically
                      </li>
                      <li className="animate-fade-in" style={{ animationDelay: "0.4s" }}>
                        <span className="font-medium">Take all {getMaxPhotos()} photos</span> to complete your strip
                      </li>
                      <li className="animate-fade-in" style={{ animationDelay: "0.5s" }}>
                        <span className="font-medium">Customize and save</span> your creation
                      </li>
                    </ol>
                  </div>
                ) : (
                  <div className="bg-white/80 backdrop-blur-sm p-6 rounded-xl shadow-lg border border-[#9b87f5]/30">
                    <h2 className="text-2xl font-semibold mb-4 text-[#8B5CF6] font-['Playfair_Display']">Your Progress</h2>
                    <div className="space-y-4">
                      <div className="flex items-center gap-2">
                        <div className="h-4 w-4 rounded-full bg-green-500 flex items-center justify-center text-white text-xs">✓</div>
                        <p className="text-gray-700">Layout selected: {getMaxPhotos()} photos</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className={`h-4 w-4 rounded-full ${photos.length === getMaxPhotos() ? 'bg-green-500' : 'bg-gray-300'} flex items-center justify-center text-white text-xs`}>
                          {photos.length === getMaxPhotos() ? '✓' : ''}
                        </div>
                        <p className="text-gray-700">Photos taken: {photos.length}/{getMaxPhotos()}</p>
                      </div>
                      {photos.length === getMaxPhotos() && (
                        <>
                          <div className="flex items-center gap-2">
                            <div className="h-4 w-4 rounded-full bg-gray-300"></div>
                            <p className="text-gray-700">Next: Customize your strip</p>
                          </div>
                          <Button
                            onClick={() => setActiveTab("customize")}
                            className="w-full bg-gradient-to-r from-photobooth-accent to-photobooth-secondary text-white"
                          >
                            Go to Customize
                          </Button>
                        </>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </TabsContent>
          {/* customization tab */}
          <TabsContent value="customize" className="animate-fade-in">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-6">
                <Customization 
                  text={text}
                  onTextChange={setText}
                  frameColor={frameColor}
                  onFrameColorChange={setFrameColor}
                  filter={filter}
                  onFilterChange={setFilter}
                  dateStamp={dateStamp}
                  onDateStampChange={setDateStamp}
                  textColor={textColor}
                  onTextColorChange={setTextColor}
                  locationData={locationData}
                  onLocationChange={handleLocationChange}
                />

                <div className="bg-white/80 backdrop-blur-sm p-6 rounded-xl shadow-lg border border-[#9b87f5]/30">
                  <h2 className="text-2xl font-semibold mb-4 text-[#8B5CF6] font-['Playfair_Display']">Next Steps</h2>
                  <div className="space-y-4">
                    <Button
                      onClick={() => setActiveTab("preview")}
                      className="w-full bg-gradient-to-r from-photobooth-secondary to-[#F97316] text-white"
                    >
                      Preview & Save Your Strip
                    </Button>
                  </div>
                </div>
              </div>

              {/* live preview of the photostrip */}
              <div className="flex flex-col justify-center relative">
                <h3 className="text-xl font-medium mb-4 text-center">Live Preview</h3>
                <div className="flex justify-center">
                  <PhotoStrip 
                    photos={photos}
                    filter={filter}
                    text={text}
                    frameColor={frameColor}
                    textColor={textColor}
                    dateStamp={formatLocationForDisplay()}
                    layoutType={layoutType}
                  />
                </div>
              </div>
            </div>
          </TabsContent>
          {/* preview tab */}
          <TabsContent value="preview" className="animate-fade-in">
            <div className="flex flex-col items-center">
              <h2 className="text-3xl font-bold mb-8 text-center bg-gradient-to-r from-[#F97316] to-photobooth-primary bg-clip-text text-transparent">
                Your Photostrip is Ready!
              </h2>
              {/* display the live preview of the photo strip */}
              <div className="flex flex-col md:flex-row gap-10 items-center justify-center">
                <div ref={photoStripRef} className="flex justify-center">
                  <PhotoStrip 
                    photos={photos}
                    filter={filter}
                    text={text}
                    frameColor={frameColor}
                    textColor={textColor}
                    dateStamp={formatLocationForDisplay()}
                    layoutType={layoutType}
                  />
                </div>
                {/* save confirmation and actions */}
                <div className="space-y-6 max-w-xs">
                  <div className="bg-white/80 backdrop-blur-sm p-6 rounded-xl shadow-lg border border-[#9b87f5]/30">
                    <h3 className="text-xl font-medium mb-4 text-center">Save Your Creation</h3>
                    
                    <Button
                      onClick={savePhotoStrip}
                      disabled={isSaving}
                      className="w-full flex items-center justify-center bg-gradient-to-r from-[#F97316] to-photobooth-primary hover:opacity-90 text-white py-3"
                    >
                      {isSaving ? (
                        <>
                          <span className="mr-2 h-4 w-4 border-2 border-current border-t-transparent animate-spin rounded-full"></span>
                          Saving...
                        </>
                      ) : (
                        <>
                          <Save className="mr-2 h-4 w-4" />
                          Save to Gallery
                        </>
                      )}
                    </Button>
                    
                    {showSavedConfirmation && (
                      <div className="mt-4 bg-green-50 border border-green-200 rounded-lg p-4 animate-fade-in shadow-md">
                        <p className="text-green-800 font-medium">Photo strip saved to gallery!</p>
                      </div>
                    )}
                  </div>

                   {/* buttons to go back to edit or start a new strip */} 
                  <div className="flex gap-2">
                    <Button 
                      variant="outline" 
                      onClick={() => setActiveTab("customize")}
                      className="flex-1"
                    >
                      Back to Edit
                    </Button>
                    <Button 
                      variant="outline" 
                      onClick={() => {
                        resetPhotos();
                        setActiveTab("photobooth");
                      }}
                      className="flex-1"
                    >
                      New Strip
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          </TabsContent>
          
          {/* gallery tab */}
          <TabsContent value="gallery" className="animate-fade-in">
            <Gallery userId={currentUser?.uid || ''} />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default Index;
