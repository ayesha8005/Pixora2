
import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { User, ArrowRight, Eye, EyeOff } from 'lucide-react';

// LoginForm component for user authentication
export const LoginForm: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  // handle form submission for login
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      setIsLoading(true);
      await login(email, password);
      
      navigate('/');
    } catch (error) {
      console.error('Login error:', error);
      
    } finally {
      setIsLoading(false);
    }
  };

  // render the login form
  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="email" className="text-sm font-medium text-gray-700">Email Address</Label>
        <div className="relative">
          <Input 
            id="email" 
            type="email" 
            value={email} 
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Enter your email"
            className="pl-10 h-12 border-gray-200 focus:border-photobooth-primary focus:ring-photobooth-primary/20 transition-all duration-200"
            required
          />
          <User className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
        </div>
      </div>
      
      {/* password field */}
      <div className="space-y-2">
        <div className="flex justify-between items-center">
          <Label htmlFor="password" className="text-sm font-medium text-gray-700">Password</Label>
          <Link to="#" className="text-xs text-photobooth-primary hover:text-photobooth-accent transition-colors">
            Forgot password?
          </Link>
        </div>
        <div className="relative">
          <Input 
            id="password" 
            type={showPassword ? "text" : "password"}
            value={password} 
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter your password"
            className="pr-10 h-12 border-gray-200 focus:border-photobooth-primary focus:ring-photobooth-primary/20 transition-all duration-200"
            required
          />
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
          >
            {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </button>
        </div>
      </div>
      
      {/* sign in button */}
      <Button 
        type="submit"
        className="w-full h-12 bg-gradient-to-r from-photobooth-primary to-photobooth-accent hover:from-photobooth-primary/90 hover:to-photobooth-accent/90 transition-all duration-200 font-medium shadow-lg hover:shadow-xl"
        disabled={isLoading}
      >
        {isLoading ? (
          <div className="flex items-center">
            <div className="mr-2 h-4 w-4 border-2 border-current border-t-transparent animate-spin rounded-full"></div>
            Signing in...
          </div>
        ) : (
          <div className="flex items-center justify-center">
            Sign In 
            <ArrowRight className="ml-2 h-4 w-4" />
          </div>
        )}
      </Button>
    </form>
  );
};
