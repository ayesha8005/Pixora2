import React from 'react';
import { Camera } from 'lucide-react';

// LoginHeader component for the login page
export const LoginHeader: React.FC = () => {
  return (
    <div className="text-center mb-8">
      <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gradient-to-r from-photobooth-primary to-photobooth-accent mb-4 shadow-lg">
        <Camera className="w-8 h-8 text-white" />
      </div>
      <h1 className="text-4xl font-bold bg-gradient-to-r from-photobooth-primary via-photobooth-accent to-photobooth-secondary bg-clip-text text-transparent font-['Playfair_Display'] mb-2">
        Pixora
      </h1>
      <p className="text-gray-600 text-sm"> Crafted for your moments.</p>
    </div>
  );
};
