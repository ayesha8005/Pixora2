// bringing in providers and tools needed across the app: tooltip ui, react-query for data fetching, router, and auth context
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "@/contexts/AuthContext";

// importing all the pages used in the app
import Index from "./pages/Index";
import NotFound from "./pages/NotFound";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import Gallery from "./pages/Gallery";
import Profile from "./pages/Profile";
import Settings from "./pages/Settings";
import { BrowserRouter as Router} from "react-router-dom"; // duplicate import – probably not needed
import ChangeEmail from "./pages/ChangeEmail";

// initializing react-query client for data caching and api state management
const queryClient = new QueryClient();

// this is a wrapper for any route that should only be accessible by logged-in users
const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const { currentUser, isLoading } = useAuth();

  // show a loading screen while checking auth status
  if (isLoading) {
    return <div className="flex items-center justify-center h-screen">Loading...</div>;
  }

  // if user is not authenticated, redirect to login
  if (!currentUser) {
    return <Navigate to="/login" />;
  }

  // otherwise, show the protected content
  return <>{children}</>;
};

// defines all the routes in the app, including public and protected pages
const AppRoutes = () => (
  <Routes>
    {/* public routes */}
    <Route path="/login" element={<Login />} />
    <Route path="/signup" element={<Signup />} />

    {/* protected routes – these require the user to be logged in */}
    <Route 
      path="/" 
      element={
        <ProtectedRoute>
          <Index />
        </ProtectedRoute>
      } 
    />
    <Route 
      path="/gallery" 
      element={
        <ProtectedRoute>
          <Gallery />
        </ProtectedRoute>
      } 
    />
    <Route 
      path="/profile" 
      element={
        <ProtectedRoute>
          <Profile />
        </ProtectedRoute>
      } 
    />
    <Route 
      path="/settings" 
      element={
        <ProtectedRoute>
          <Settings />
        </ProtectedRoute>
      } 
    />

    {/* fallback route for anything that doesn't match – shows 404 page */}
    <Route path="*" element={<NotFound />} />
  </Routes>
);

// wraps the entire app in all necessary context providers
const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <BrowserRouter>
        <AuthProvider>
          <AppRoutes />
        </AuthProvider>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
