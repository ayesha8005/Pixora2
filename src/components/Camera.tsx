
import React, { useRef, useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Camera as CameraIcon, CameraOff } from 'lucide-react';

interface CameraProps {
  onCapture: (imageSrc: string) => void;
  showCountdown?: boolean;
}

const Camera: React.FC<CameraProps> = ({ onCapture, showCountdown = false }) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [isActive, setIsActive] = useState(false);
  const [countdown, setCountdown] = useState<number | null>(null);
  const [flashActive, setFlashActive] = useState(false);

  // initialize camera
  const initCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user' },
        audio: false,
      });

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        streamRef.current = stream;
        setIsActive(true);
      }
    } catch (error) {
      console.error('Error accessing camera:', error);
      
    }
  };

  // stop camera
  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
      setIsActive(false);
      
    }
  };

  // toggle camera
  const toggleCamera = () => {
    if (isActive) {
      stopCamera();
    } else {
      initCamera();
    }
  };

  // capture photo
  const capturePhoto = () => {
    if (!isActive) return;
    
    const video = videoRef.current;
    const canvas = canvasRef.current;
    
    if (!video || !canvas) return;
    
    const context = canvas.getContext('2d');
    if (!context) return;
    
    // set canvas dimensions to match video
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    
    // draw video frame to canvas
    context.drawImage(video, 0, 0, canvas.width, canvas.height);
    
    // get data URL from canvas
    const imageSrc = canvas.toDataURL('image/png');
    
    // show flash effect
    setFlashActive(true);
    setTimeout(() => setFlashActive(false), 300);
    
    onCapture(imageSrc);
  };

  // start countdown
  const startCountdown = () => {
    setCountdown(3);

    const countdownInterval = setInterval(() => {
      setCountdown(prev => {
        if (prev === null || prev <= 1) {
          clearInterval(countdownInterval);
          capturePhoto();
          return null;
        }
        return prev - 1;
      });
    }, 1000);
  };

  // clean up on unmount
  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, []);

  return (
    <div className="camera-container aspect-video relative">
      {/* flash effect */}
      {flashActive && (
        <div className="absolute inset-0 bg-white opacity-75 z-10" />
      )}
      
      {/* video element */}
      <video
        ref={videoRef}
        className="w-full h-full object-cover"
        autoPlay
        playsInline
        muted
      />
      
      {/* countdown overlay */}
      {countdown && (
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-8xl font-bold text-white animate-pulse-scale">
            {countdown}
          </span>
        </div>
      )}
      
      {/* controls */}
      <div className="absolute bottom-4 left-0 right-0 flex justify-center gap-4">
        <Button
          variant="outline"
          className="bg-white/80 hover:bg-white"
          onClick={toggleCamera}
        >
          {isActive ? <CameraOff /> : <CameraIcon />}
        </Button>
        
        {isActive && (
          <Button
            className="bg-photobooth-primary hover:bg-photobooth-primary/90"
            onClick={showCountdown ? startCountdown : capturePhoto}
            disabled={countdown !== null}
          >
            {showCountdown ? 'Start Countdown' : 'Take Photo'}
          </Button>
        )}
      </div>
      
      {/* hidden canvas for capturing */}
      <canvas ref={canvasRef} className="hidden" />
    </div>
  );
};

export default Camera;
