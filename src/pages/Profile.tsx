
import React, { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { User, Mail, Calendar, LogOut, Camera, Shield, BarChart3 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { getUserPhotoStrips } from '@/services/photoService';


const Profile = () => {
  const { currentUser, logout } = useAuth();
  const navigate = useNavigate();
  const [isEditing, setIsEditing] = useState(false);
  const [displayName, setDisplayName] = useState(currentUser?.displayName || '');
  const [stats, setStats] = useState({
    photosTaken: 0,
    stripsCreated: 0,
    filtersUsed: 0
  });
  const [isLoadingStats, setIsLoadingStats] = useState(true);


  useEffect(() => {
    const fetchUserStats = async () => {
      if (!currentUser) return;
      
      setIsLoadingStats(true);
      try {
        // fetch user's photostrips to calculate statistics
        const photoStrips = await getUserPhotoStrips(currentUser.uid);
        
        let totalPhotos = 0;
        const filtersUsed = new Set();
        
        photoStrips.forEach(strip => {
          // estimate photos per strip based on layout
          const layout = strip.layout || 'layout-3';
          if (layout === 'layout-2') totalPhotos += 2;
          else if (layout === 'layout-4') totalPhotos += 4;
          else totalPhotos += 3;
          
          // track unique filters used
          if (strip.filter && strip.filter !== 'none') {
            filtersUsed.add(strip.filter);
          }
        });
        
        setStats({
          photosTaken: totalPhotos,
          stripsCreated: photoStrips.length,
          filtersUsed: filtersUsed.size
        });
        
        
      } catch (error) {
        console.error('Error fetching user stats:', error);
       
      } finally {
        setIsLoadingStats(false);
      }
    };

    fetchUserStats();
  }, [currentUser]);

  // redirect to login if user is not authenticated
  const handleLogout = async () => {
    try {
      await logout();

      navigate('/login');
    } catch (error) {
      console.error('Logout error:', error);

    }
  };

  // handle saving profile changes
  const handleSaveProfile = () => {
    setIsEditing(false);

  };
  
  // redirect to gallery
  return (
    <div className="min-h-screen bg-gradient-to-br from-photobooth-primary/10 to-photobooth-secondary/20 p-6">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-full bg-photobooth-primary/10">
              <User className="w-6 h-6 text-photobooth-primary" />
            </div>
            <h1 className="text-3xl font-bold text-gray-800">My Profile</h1>
          </div>
          <div className="flex gap-2">
            <Button
              onClick={() => navigate('/')}
              variant="outline"
              className="border-photobooth-primary text-photobooth-primary hover:bg-photobooth-primary hover:text-white"
            >
              <Camera className="w-4 h-4 mr-2" />
              Back to Photobooth
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

          {/* profile info card */}
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <User className="w-5 h-5" />
                Profile Information
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center justify-center mb-6">
                <div className="w-24 h-24 rounded-full bg-gradient-to-r from-photobooth-primary to-photobooth-accent flex items-center justify-center text-white text-2xl font-bold">
                  {currentUser?.email?.charAt(0).toUpperCase() || 'U'}
                </div>
              </div>

              {/* display name */}
              <div className="space-y-4">
                <div>
                  <Label htmlFor="email">Email</Label>
                  <div className="flex items-center mt-1">
                    <Mail className="w-4 h-4 mr-2 text-gray-400" />
                    <Input
                      id="email"
                      value={currentUser?.email || ''}
                      disabled
                      className="bg-gray-50"
                    />
                  </div>
                </div>

                {/* display name input */}
                <div>
                  <Label htmlFor="displayName">Display Name</Label>
                  <Input
                    id="displayName"
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    disabled={!isEditing}
                    className={!isEditing ? "bg-gray-50" : ""}
                    placeholder="Enter your display name"
                  />
                </div>

                {/* join date */}
                <div>
                  <Label htmlFor="joinDate">Member Since</Label>
                  <div className="flex items-center mt-1">
                    <Calendar className="w-4 h-4 mr-2 text-gray-400" />
                    <Input
                      id="joinDate"
                      value={currentUser?.metadata?.creationTime ? new Date(currentUser.metadata.creationTime).toLocaleDateString() : 'Unknown'}
                      disabled
                      className="bg-gray-50"
                    />
                  </div>
                </div>
              </div>

              {/* action buttons */}
              <div className="flex gap-3">
                {isEditing ? (
                  <>
                    <Button onClick={handleSaveProfile} className="bg-photobooth-primary hover:bg-photobooth-primary/90">
                      Save Changes
                    </Button>
                    <Button onClick={() => setIsEditing(false)} variant="outline">
                      Cancel
                    </Button>
                  </>
                ) : (
                  <Button onClick={() => setIsEditing(true)} variant="outline">
                    Edit Profile
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>

          {/* quick actions card */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Quick Actions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Button
                  onClick={() => navigate('/gallery')}
                  className="w-full bg-photobooth-accent hover:bg-photobooth-accent/90"
                >
                  View My Gallery
                </Button>
                <Button
                  onClick={() => navigate('/')}
                  variant="outline"
                  className="w-full"
                >
                  Create New Photos
                </Button>
                <Separator />
                <Button
                  onClick={handleLogout}
                  variant="destructive"
                  className="w-full"
                >
                  <LogOut className="w-4 h-4 mr-2" />
                  Sign Out
                </Button>
              </CardContent>
            </Card>

              {/* statistics card */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BarChart3 className="w-5 h-5" />
                  Statistics
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {isLoadingStats ? (
                  <div className="flex items-center justify-center py-4">
                    <div className="animate-spin h-6 w-6 border-2 border-photobooth-primary border-t-transparent rounded-full"></div>
                  </div>
                ) : (
                  <>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Photos Taken:</span>
                      <span className="font-semibold">{stats.photosTaken}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Strips Created:</span>
                      <span className="font-semibold">{stats.stripsCreated}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Filters Used:</span>
                      <span className="font-semibold">{stats.filtersUsed}</span>
                    </div>
                  </>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
