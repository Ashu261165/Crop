import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { Badge } from './ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from './ui/dialog';
import {
  Camera, Edit, MapPin, Phone, Mail, Calendar, Award,
  Users, TrendingUp, Leaf, Package, Star, Clock, MessageCircle
} from 'lucide-react';
import { toast } from 'sonner@2.0.3';
import { apiRequest, getCurrentUser } from '../utils/api';
import ChatWindow from './ChatWindow';

interface FarmerProfileData {
  id: string;
  userId: string;
  profilePhoto: string | null;
  coverPhoto: string | null;
  bio: string;
  specialization: string;
  yearsOfExperience: number;
  totalFarmArea: number;
  certifications: string[];
  achievements: string[];
  social: {
    facebook?: string;
    twitter?: string;
    instagram?: string;
  };
  statistics: {
    totalBatches: number;
    totalProduction: number;
    averageQuality: string;
    verificationStatus: string;
  };
  createdAt: string;
  updatedAt: string;
}

interface FarmerProfileProps {
  userId: string;
  userName: string;
  userEmail: string;
}

export function FarmerProfile({ userId, userName, userEmail }: FarmerProfileProps) {
  const [profile, setProfile] = useState<FarmerProfileData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [editMode, setEditMode] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [showChat, setShowChat] = useState(false);
  
  const currentUser = getCurrentUser();
  const isOwnProfile = currentUser?.id === userId;
  
  const [formData, setFormData] = useState({
    bio: '',
    specialization: '',
    yearsOfExperience: 0,
    totalFarmArea: 0,
    facebook: '',
    twitter: '',
    instagram: '',
  });

  useEffect(() => {
    // Only load profile if authenticated
    const token = localStorage.getItem('authToken');
    if (token) {
      loadProfile();
    } else {
      setIsLoading(false);
    }
  }, [userId]);

  const loadProfile = async () => {
    try {
      setIsLoading(true);
      const response = await apiRequest('/farmer/profile', {});
      setProfile(response.profile);
      if (response.profile) {
        setFormData({
          bio: response.profile.bio || '',
          specialization: response.profile.specialization || '',
          yearsOfExperience: response.profile.yearsOfExperience || 0,
          totalFarmArea: response.profile.totalFarmArea || 0,
          facebook: response.profile.social?.facebook || '',
          twitter: response.profile.social?.twitter || '',
          instagram: response.profile.social?.instagram || '',
        });
      }
    } catch (error: any) {
      console.error('Error loading profile:', error);
      // Profile might not exist yet, that's okay
    } finally {
      setIsLoading(false);
    }
  };

  const handleUpdateProfile = async () => {
    try {
      const response = await apiRequest('/farmer/profile', {
        method: 'PUT',
        body: JSON.stringify({
          bio: formData.bio,
          specialization: formData.specialization,
          yearsOfExperience: formData.yearsOfExperience,
          totalFarmArea: formData.totalFarmArea,
          social: {
            facebook: formData.facebook,
            twitter: formData.twitter,
            instagram: formData.instagram,
          },
        }),
      });
      
      setProfile(response.profile);
      setEditMode(false);
      toast.success('Profile updated successfully');
    } catch (error: any) {
      console.error('Error updating profile:', error);
      toast.error(error.message || 'Failed to update profile');
    }
  };

  const handlePhotoUpload = async (type: 'profile' | 'cover', file: File) => {
    try {
      setUploadingPhoto(true);
      
      // Convert to base64
      const reader = new FileReader();
      reader.onload = async () => {
        const base64Data = reader.result as string;
        
        const response = await apiRequest('/farmer/profile/photo', {
          method: 'POST',
          body: JSON.stringify({
            type,
            photo: base64Data,
            fileName: file.name,
          }),
        });
        
        setProfile(response.profile);
        toast.success(`${type === 'profile' ? 'Profile' : 'Cover'} photo updated successfully`);
      };
      
      reader.readAsDataURL(file);
    } catch (error: any) {
      console.error('Error uploading photo:', error);
      toast.error(error.message || 'Failed to upload photo');
    } finally {
      setUploadingPhoto(false);
    }
  };

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Cover Photo Section */}
      <div className="relative h-48 bg-gradient-to-r from-green-600 to-green-800 rounded-lg overflow-hidden">
        {profile?.coverPhoto && (
          <img
            src={profile.coverPhoto}
            alt="Cover"
            className="w-full h-full object-cover"
          />
        )}
        <div className="absolute top-4 right-4">
          <label htmlFor="cover-upload" className="cursor-pointer">
            <Button size="sm" variant="secondary" disabled={uploadingPhoto}>
              <Camera className="w-4 h-4 mr-2" />
              Change Cover
            </Button>
            <input
              id="cover-upload"
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) handlePhotoUpload('cover', file);
              }}
            />
          </label>
        </div>
      </div>

      {/* Profile Info Section */}
      <div className="relative -mt-16 px-6">
        <div className="flex flex-col md:flex-row gap-6 items-start">
          {/* Avatar */}
          <div className="relative">
            <Avatar className="w-32 h-32 border-4 border-white shadow-lg">
              <AvatarImage src={profile?.profilePhoto || ''} />
              <AvatarFallback className="text-2xl bg-green-600 text-white">
                {getInitials(userName)}
              </AvatarFallback>
            </Avatar>
            <label
              htmlFor="profile-upload"
              className="absolute bottom-0 right-0 cursor-pointer"
            >
              <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center shadow-lg border-2 border-gray-200 hover:bg-gray-50">
                <Camera className="w-5 h-5 text-gray-600" />
              </div>
              <input
                id="profile-upload"
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) handlePhotoUpload('profile', file);
                }}
              />
            </label>
          </div>

          {/* User Info */}
          <div className="flex-1 mt-16 md:mt-8">
            <div className="flex items-center justify-between mb-2">
              <div>
                <h2 className="text-gray-900 text-2xl">{userName}</h2>
                <div className="flex items-center gap-2 text-gray-600 mt-1">
                  <Mail className="w-4 h-4" />
                  <span className="text-sm">{userEmail}</span>
                </div>
              </div>
              <div className="flex gap-2">
                {!isOwnProfile && (
                  <Button
                    variant="default"
                    className="bg-blue-600 hover:bg-blue-700"
                    onClick={() => setShowChat(true)}
                  >
                    <MessageCircle className="w-4 h-4 mr-2" />
                    Message
                  </Button>
                )}
                {isOwnProfile && (
                  <Button
                    variant={editMode ? 'default' : 'outline'}
                    onClick={() => {
                      if (editMode) {
                        handleUpdateProfile();
                      } else {
                        setEditMode(true);
                      }
                    }}
                  >
                    <Edit className="w-4 h-4 mr-2" />
                    {editMode ? 'Save Profile' : 'Edit Profile'}
                  </Button>
                )}
              </div>
            </div>

            {editMode ? (
              <div className="space-y-4 mt-4">
                <div>
                  <Label>Bio</Label>
                  <Textarea
                    value={formData.bio}
                    onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                    placeholder="Tell us about yourself and your farming experience..."
                    rows={3}
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>Specialization</Label>
                    <Input
                      value={formData.specialization}
                      onChange={(e) =>
                        setFormData({ ...formData, specialization: e.target.value })
                      }
                      placeholder="e.g., Tobacco, Organic Farming"
                    />
                  </div>
                  <div>
                    <Label>Years of Experience</Label>
                    <Input
                      type="number"
                      value={formData.yearsOfExperience}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          yearsOfExperience: parseInt(e.target.value) || 0,
                        })
                      }
                    />
                  </div>
                  <div>
                    <Label>Total Farm Area (acres)</Label>
                    <Input
                      type="number"
                      value={formData.totalFarmArea}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          totalFarmArea: parseFloat(e.target.value) || 0,
                        })
                      }
                    />
                  </div>
                </div>
              </div>
            ) : (
              <div className="mt-4">
                <p className="text-gray-700 mb-4">
                  {profile?.bio || 'No bio added yet. Click "Edit Profile" to add one.'}
                </p>
                <div className="flex flex-wrap gap-3">
                  {profile?.specialization && (
                    <Badge className="bg-green-100 text-green-800">
                      <Leaf className="w-3 h-3 mr-1" />
                      {profile.specialization}
                    </Badge>
                  )}
                  {profile?.yearsOfExperience && (
                    <Badge className="bg-blue-100 text-blue-800">
                      <Clock className="w-3 h-3 mr-1" />
                      {profile.yearsOfExperience} years experience
                    </Badge>
                  )}
                  {profile?.totalFarmArea && (
                    <Badge className="bg-purple-100 text-purple-800">
                      <MapPin className="w-3 h-3 mr-1" />
                      {profile.totalFarmArea} acres
                    </Badge>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 px-6">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total Batches</p>
                <p className="text-2xl text-gray-900">
                  {profile?.statistics?.totalBatches || 0}
                </p>
              </div>
              <Package className="w-8 h-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total Production</p>
                <p className="text-2xl text-gray-900">
                  {profile?.statistics?.totalProduction || 0} kg
                </p>
              </div>
              <TrendingUp className="w-8 h-8 text-green-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Avg. Quality</p>
                <p className="text-2xl text-gray-900">
                  {profile?.statistics?.averageQuality || 'N/A'}
                </p>
              </div>
              <Star className="w-8 h-8 text-yellow-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Verification</p>
                <p className="text-sm text-gray-900">
                  {profile?.statistics?.verificationStatus || 'Pending'}
                </p>
              </div>
              <Award className="w-8 h-8 text-purple-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Certifications & Achievements */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 px-6">
        <Card>
          <CardHeader>
            <CardTitle>Certifications</CardTitle>
            <CardDescription>Your farming certifications and credentials</CardDescription>
          </CardHeader>
          <CardContent>
            {profile?.certifications && profile.certifications.length > 0 ? (
              <div className="space-y-2">
                {profile.certifications.map((cert, index) => (
                  <div
                    key={index}
                    className="flex items-center gap-3 p-3 bg-green-50 rounded-lg"
                  >
                    <Award className="w-5 h-5 text-green-600" />
                    <span className="text-gray-900">{cert}</span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-500 text-center py-8">
                No certifications added yet
              </p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Achievements</CardTitle>
            <CardDescription>Your farming achievements and milestones</CardDescription>
          </CardHeader>
          <CardContent>
            {profile?.achievements && profile.achievements.length > 0 ? (
              <div className="space-y-2">
                {profile.achievements.map((achievement, index) => (
                  <div
                    key={index}
                    className="flex items-center gap-3 p-3 bg-yellow-50 rounded-lg"
                  >
                    <Star className="w-5 h-5 text-yellow-600" />
                    <span className="text-gray-900">{achievement}</span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-500 text-center py-8">
                No achievements added yet
              </p>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Chat Window */}
      {showChat && (
        <ChatWindow
          recipientId={userId}
          recipientName={userName}
          recipientRole="farmer"
          onClose={() => setShowChat(false)}
        />
      )}
    </div>
  );
}
