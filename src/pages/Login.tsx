
import React from 'react';
import { Link } from 'react-router-dom';
import { Card, CardFooter } from '@/components/ui/card';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { LoginHeader } from '@/components/auth/LoginHeader';
import { LoginForm } from '@/components/auth/LoginForm';
import { SignupTab } from '@/components/auth/SignupTab';
;

// auth entry page (Login / Signup)
// renders a card with tabbed interface for switching between sign‑in and sign‑up
const Login = () => {
  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-photobooth-primary/10 via-photobooth-accent/5 to-photobooth-secondary/15">
      <div className="w-full max-w-md">
        <LoginHeader />
        {/* Card component for the login/signup form */}
        <Card className="border-0 shadow-2xl bg-white/90 backdrop-blur-md">
          <Tabs defaultValue="login" className="w-full">
            <TabsList className="grid grid-cols-2 w-full bg-gray-50/80 p-1 rounded-t-lg">
              <TabsTrigger 
                value="login"
                className="data-[state=active]:bg-white data-[state=active]:shadow-sm font-medium transition-all duration-200"
              >
                Sign In
              </TabsTrigger>
              <TabsTrigger 
                value="signup"
                className="data-[state=active]:bg-white data-[state=active]:shadow-sm font-medium transition-all duration-200"
              >
                Sign Up
              </TabsTrigger>
            </TabsList>
            
            <TabsContent value="login" className="p-6 space-y-6">
              <LoginForm />
            
            </TabsContent>
            
            <TabsContent value="signup" className="p-6">
              <SignupTab />
            </TabsContent>
          </Tabs>

          {/* footer with terms and privacy policy links */}
          <CardFooter className="px-6 py-4 border-t border-gray-100 bg-gray-50/50">
            <p className="text-xs text-gray-500 text-center w-full">
              By continuing, you agree to our{' '}
              <Link to="#" className="text-photobooth-primary hover:underline">Terms</Link>
              {' '}and{' '}
              <Link to="#" className="text-photobooth-primary hover:underline">Privacy Policy</Link>
            </p>
          </CardFooter>
        </Card>
        
        {/* footer with copyright notice */}
        <div className="text-center mt-6">
          <p className="text-xs text-gray-500">© 2025 Pixora. Snap. Share. Smile.</p>
        </div>
      </div>
    </div>
  );
};

export default Login;
