import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { User, ArrowRight } from 'lucide-react';

// SignupTab component for user registration prompt
export const SignupTab: React.FC = () => {
  const navigate = useNavigate();

  // handle navigation to signup page
  return (
    <div className="text-center space-y-4">
      <div className="w-12 h-12 bg-gradient-to-r from-photobooth-accent to-photobooth-secondary rounded-full flex items-center justify-center mx-auto">
        <User className="w-6 h-6 text-white" />
      </div>
      <div>
        <h3 className="font-semibold text-gray-800 mb-2">Join Pixora</h3>
        <p className="text-sm text-gray-600 mb-6">Create an account to start making photo memories</p>
      </div>
      
      <Button 
        className="w-full h-12 bg-gradient-to-r from-photobooth-accent to-photobooth-secondary hover:from-photobooth-accent/90 hover:to-photobooth-secondary/90 transition-all duration-200 font-medium shadow-lg hover:shadow-xl"
        onClick={() => navigate('/signup')}
      >
        <span className="flex items-center justify-center">
          Create Account
          <ArrowRight className="ml-2 h-4 w-4" />
        </span>
      </Button>
    </div>
  );
};
