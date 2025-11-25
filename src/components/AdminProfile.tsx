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
  User,
  Mail,
  Phone,
  Shield,
  MapPin,
  Calendar,
  Edit,
  Save,
  X,
  Award,
  Settings,
  Activity,
  Clock,
  MessageCircle,
  Camera,
  Facebook,
  Twitter,
  Instagram,
  Linkedin,
  Users,
  TrendingUp,
  CheckCircle,
} from 'lucide-react';
import { toast } from 'sonner@2.0.3';
import { apiRequest, getCurrentUser } from '../utils/api';
import ChatWindow from './ChatWindow';

interface AdminProfileProps {
  userId: string;
  userName: string;
  userEmail: string;
}

interface AdminProfileData {
  id: string;
  fullName: string;
  email: string;
  phone?: string;
  role: string;
  status: string;
  department?: string;
  position?: string;
  location?: string;
  bio?: string;
  profilePhoto?: string | null;
  coverPhoto?: string | null;
  yearsOfExperience?: number;
  certifications?: string[];
  achievements?: string[];
  social?: {
    facebook?: string;
    twitter?: string;
    instagram?: string;
    linkedin?: string;
  };
  permissions?: string[];
  createdAt: string;
  lastLogin?: string;
  stats?: {
    totalUsers: number;
    pendingApprovals: number;
    systemActions: number;
    activeSessions: number;
  };
}

export function AdminProfile({ userId, userName, userEmail }: AdminProfileProps) {
  const [profile, setProfile] = useState<AdminProfileData | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [showChat, setShowChat] = useState(false);
  const [showAddCertification, setShowAddCertification] = useState(false);
  const [showAddAchievement, setShowAddAchievement] = useState(false);
  const [newCertification, setNewCertification] = useState('');
  const [newAchievement, setNewAchievement] = useState('');
  
  const [editedProfile, setEditedProfile] = useState<Partial<AdminProfileData>>({});
  
  const currentUser = getCurrentUser();
  const isOwnProfile = currentUser?.id === userId;

  useEffect(() => {
    // Only load profile if we have authentication
    const token = localStorage.getItem('authToken');
    if (token && userId) {
      loadProfile();
    } else {
      // Set default profile data without API call
      setProfile({
        id: userId,
        fullName: userName,
        email: userEmail,
        role: 'admin',
        status: 'active',
        createdAt: new Date().toISOString(),
        certifications: [],
        achievements: [],
        social: {},
      });
    }
  }, [userId]);

  const loadProfile = async () => {
    try {
      setIsLoading(true);
      const response = await apiRequest(`/admin/profile/${userId}`, {});
      setProfile(response.profile);
      setEditedProfile({
        fullName: response.profile.fullName,
        phone: response.profile.phone,
        department: response.profile.department,
        position: response.profile.position,
        location: response.profile.location,
        bio: response.profile.bio,
        yearsOfExperience: response.profile.yearsOfExperience,
        social: response.profile.social || {},
      });
    } catch (error: any) {
      console.error('Error loading admin profile:', error);
      // Initialize with default data if API fails
      setProfile({
        id: userId,
        fullName: userName,
        email: userEmail,
        role: 'admin',
        status: 'active',
        createdAt: new Date().toISOString(),
        certifications: [],
        achievements: [],
        social: {},
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleEdit = () => {
    setEditedProfile({
      fullName: profile?.fullName,
      phone: profile?.phone,
      department: profile?.department,
      position: profile?.position,
      location: profile?.location,
      bio: profile?.bio,
      yearsOfExperience: profile?.yearsOfExperience,
      social: profile?.social || {},
    });
    setIsEditing(true);
  };

  const handleCancel = () => {
    setEditedProfile({});
    setIsEditing(false);
  };

  const handleSave = async () => {
    try {
      setIsLoading(true);
      await apiRequest(`/admin/profile/${userId}`, {
        method: 'PUT',
        body: JSON.stringify(editedProfile),
      });
      toast.success('Profile updated successfully');
      setIsEditing(false);
      loadProfile();
    } catch (error: any) {
      console.error('Error updating profile:', error);
      toast.error(error.message || 'Failed to update profile');
    } finally {
      setIsLoading(false);
    }
  };

  const handlePhotoUpload = async (type: 'profile' | 'cover', file: File) => {
    try {
      setUploadingPhoto(true);
      
      // Convert to base64
      const reader = new FileReader();
      reader.onload = async () => {
        const base64Data = reader.result as string;
        
        const response = await apiRequest('/admin/profile/photo', {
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

  const handleAddCertification = async () => {
    if (!newCertification.trim()) return;
    
    try {
      const updatedCertifications = [...(profile?.certifications || []), newCertification];
      await apiRequest(`/admin/profile/${userId}`, {
        method: 'PUT',
        body: JSON.stringify({ certifications: updatedCertifications }),
      });
      toast.success('Certification added');
      setNewCertification('');
      setShowAddCertification(false);
      loadProfile();
    } catch (error: any) {
      toast.error(error.message || 'Failed to add certification');
    }
  };

  const handleAddAchievement = async () => {
    if (!newAchievement.trim()) return;
    
    try {
      const updatedAchievements = [...(profile?.achievements || []), newAchievement];
      await apiRequest(`/admin/profile/${userId}`, {
        method: 'PUT',
        body: JSON.stringify({ achievements: updatedAchievements }),
      });
      toast.success('Achievement added');
      setNewAchievement('');
      setShowAddAchievement(false);
      loadProfile();
    } catch (error: any) {
      toast.error(error.message || 'Failed to add achievement');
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

  if (isLoading && !profile) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-red-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Cover Photo Section */}
      <div className="relative h-48 bg-gradient-to-r from-red-600 to-red-800 rounded-lg overflow-hidden">
        {profile?.coverPhoto && (
          <img
            src={profile.coverPhoto}
            alt="Cover"
            className="w-full h-full object-cover"
          />
        )}
        {isOwnProfile && (
          <div className="absolute top-4 right-4">
            <label htmlFor="cover-upload" className="cursor-pointer">
              <Button size="sm" variant="secondary" disabled={uploadingPhoto}>
                <Camera className="w-4 h-4 mr-2" />
                Change Cover
              </Button>
            </label>
            <input
              id="cover-upload"
              type="file"
              className="hidden"
              accept="image/*"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) handlePhotoUpload('cover', file);
              }}
            />
          </div>
        )}
      </div>

      {/* Profile Header */}
      <div className="relative -mt-20 px-6">
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
          <div className="flex flex-col md:flex-row md:items-end gap-4">
            {/* Profile Photo */}
            <div className="relative">
              <Avatar className="w-32 h-32 border-4 border-white shadow-lg">
                <AvatarImage src={profile?.profilePhoto || undefined} />
                <AvatarFallback className="bg-red-100 text-red-600 text-3xl">
                  {profile?.fullName ? getInitials(profile.fullName) : <Shield className="w-12 h-12" />}
                </AvatarFallback>
              </Avatar>
              {isOwnProfile && (
                <label
                  htmlFor="profile-upload"
                  className="absolute bottom-0 right-0 cursor-pointer"
                >
                  <div className="bg-red-600 text-white rounded-full p-2 shadow-lg hover:bg-red-700">
                    <Camera className="w-4 h-4" />
                  </div>
                </label>
              )}
              <input
                id="profile-upload"
                type="file"
                className="hidden"
                accept="image/*"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) handlePhotoUpload('profile', file);
                }}
              />
            </div>

            {/* Profile Info */}
            <div className="pb-2">
              <h1 className="text-gray-900 mb-1">{profile?.fullName}</h1>
              <p className="text-gray-600 mb-2">
                {profile?.position || 'Administrator'} {profile?.department && `• ${profile.department}`}
              </p>
              <div className="flex flex-wrap gap-2">
                <Badge className="bg-red-500">
                  <Shield className="w-3 h-3 mr-1" />
                  Administrator
                </Badge>
                <Badge className={profile?.status === 'active' ? 'bg-green-500' : 'bg-gray-500'}>
                  {profile?.status}
                </Badge>
                {profile?.yearsOfExperience && (
                  <Badge variant="outline">
                    {profile.yearsOfExperience} years experience
                  </Badge>
                )}
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-2 pb-2">
            {!isOwnProfile && (
              <Button
                onClick={() => setShowChat(true)}
                variant="outline"
                size="sm"
              >
                <MessageCircle className="w-4 h-4 mr-2" />
                Message
              </Button>
            )}
            {isOwnProfile && !isEditing && (
              <Button onClick={handleEdit} variant="outline" size="sm">
                <Edit className="w-4 h-4 mr-2" />
                Edit Profile
              </Button>
            )}
            {isEditing && (
              <>
                <Button onClick={handleSave} size="sm" disabled={isLoading}>
                  <Save className="w-4 h-4 mr-2" />
                  Save
                </Button>
                <Button onClick={handleCancel} variant="outline" size="sm">
                  <X className="w-4 h-4 mr-2" />
                  Cancel
                </Button>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Profile Content */}
      <Tabs defaultValue="about" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4 lg:w-auto">
          <TabsTrigger value="about">About</TabsTrigger>
          <TabsTrigger value="stats">Statistics</TabsTrigger>
          <TabsTrigger value="certifications">Certifications</TabsTrigger>
          <TabsTrigger value="activity">Activity</TabsTrigger>
        </TabsList>

        {/* About Tab */}
        <TabsContent value="about" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* About Me */}
            <Card>
              <CardHeader>
                <CardTitle>About Me</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {isEditing ? (
                  <Textarea
                    value={editedProfile.bio || ''}
                    onChange={(e) => setEditedProfile({ ...editedProfile, bio: e.target.value })}
                    placeholder="Tell us about yourself..."
                    rows={4}
                  />
                ) : (
                  <p className="text-gray-700">
                    {profile?.bio || 'No bio provided yet.'}
                  </p>
                )}

                <div className="space-y-3 pt-4 border-t">
                  <div className="flex items-center gap-3 text-gray-700">
                    <Mail className="w-4 h-4 text-gray-400" />
                    <span className="text-sm">{profile?.email}</span>
                  </div>
                  {profile?.phone && (
                    <div className="flex items-center gap-3 text-gray-700">
                      <Phone className="w-4 h-4 text-gray-400" />
                      <span className="text-sm">{profile.phone}</span>
                    </div>
                  )}
                  {profile?.location && (
                    <div className="flex items-center gap-3 text-gray-700">
                      <MapPin className="w-4 h-4 text-gray-400" />
                      <span className="text-sm">{profile.location}</span>
                    </div>
                  )}
                  {profile?.createdAt && (
                    <div className="flex items-center gap-3 text-gray-700">
                      <Calendar className="w-4 h-4 text-gray-400" />
                      <span className="text-sm">
                        Joined {new Date(profile.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Contact & Social */}
            <Card>
              <CardHeader>
                <CardTitle>Contact & Social</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Personal Details */}
                <div className="space-y-3">
                  <div>
                    <Label>Phone Number</Label>
                    {isEditing ? (
                      <Input
                        value={editedProfile.phone || ''}
                        onChange={(e) => setEditedProfile({ ...editedProfile, phone: e.target.value })}
                        placeholder="+91 XXXXX XXXXX"
                      />
                    ) : (
                      <p className="text-gray-700">{profile?.phone || 'Not provided'}</p>
                    )}
                  </div>

                  <div>
                    <Label>Location</Label>
                    {isEditing ? (
                      <Input
                        value={editedProfile.location || ''}
                        onChange={(e) => setEditedProfile({ ...editedProfile, location: e.target.value })}
                        placeholder="City, Country"
                      />
                    ) : (
                      <p className="text-gray-700">{profile?.location || 'Not specified'}</p>
                    )}
                  </div>

                  <div>
                    <Label>Years of Experience</Label>
                    {isEditing ? (
                      <Input
                        type="number"
                        value={editedProfile.yearsOfExperience || ''}
                        onChange={(e) => setEditedProfile({ ...editedProfile, yearsOfExperience: parseInt(e.target.value) })}
                        placeholder="0"
                      />
                    ) : (
                      <p className="text-gray-700">{profile?.yearsOfExperience || 'Not specified'}</p>
                    )}
                  </div>
                </div>

                {/* Social Media Links */}
                <div className="pt-4 border-t space-y-3">
                  <Label>Social Media</Label>
                  
                  <div className="flex items-center gap-2">
                    <Facebook className="w-4 h-4 text-blue-600" />
                    {isEditing ? (
                      <Input
                        value={editedProfile.social?.facebook || ''}
                        onChange={(e) =>
                          setEditedProfile({
                            ...editedProfile,
                            social: { ...editedProfile.social, facebook: e.target.value },
                          })
                        }
                        placeholder="Facebook profile URL"
                        className="flex-1"
                      />
                    ) : profile?.social?.facebook ? (
                      <a
                        href={profile.social.facebook}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-600 hover:underline text-sm"
                      >
                        Facebook Profile
                      </a>
                    ) : (
                      <span className="text-gray-500 text-sm">Not linked</span>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    <Twitter className="w-4 h-4 text-blue-400" />
                    {isEditing ? (
                      <Input
                        value={editedProfile.social?.twitter || ''}
                        onChange={(e) =>
                          setEditedProfile({
                            ...editedProfile,
                            social: { ...editedProfile.social, twitter: e.target.value },
                          })
                        }
                        placeholder="Twitter profile URL"
                        className="flex-1"
                      />
                    ) : profile?.social?.twitter ? (
                      <a
                        href={profile.social.twitter}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-400 hover:underline text-sm"
                      >
                        Twitter Profile
                      </a>
                    ) : (
                      <span className="text-gray-500 text-sm">Not linked</span>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    <Linkedin className="w-4 h-4 text-blue-700" />
                    {isEditing ? (
                      <Input
                        value={editedProfile.social?.linkedin || ''}
                        onChange={(e) =>
                          setEditedProfile({
                            ...editedProfile,
                            social: { ...editedProfile.social, linkedin: e.target.value },
                          })
                        }
                        placeholder="LinkedIn profile URL"
                        className="flex-1"
                      />
                    ) : profile?.social?.linkedin ? (
                      <a
                        href={profile.social.linkedin}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-700 hover:underline text-sm"
                      >
                        LinkedIn Profile
                      </a>
                    ) : (
                      <span className="text-gray-500 text-sm">Not linked</span>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    <Instagram className="w-4 h-4 text-pink-600" />
                    {isEditing ? (
                      <Input
                        value={editedProfile.social?.instagram || ''}
                        onChange={(e) =>
                          setEditedProfile({
                            ...editedProfile,
                            social: { ...editedProfile.social, instagram: e.target.value },
                          })
                        }
                        placeholder="Instagram profile URL"
                        className="flex-1"
                      />
                    ) : profile?.social?.instagram ? (
                      <a
                        href={profile.social.instagram}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-pink-600 hover:underline text-sm"
                      >
                        Instagram Profile
                      </a>
                    ) : (
                      <span className="text-gray-500 text-sm">Not linked</span>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Professional Information */}
          <Card>
            <CardHeader>
              <CardTitle>Professional Information</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div>
                  <Label>Department</Label>
                  {isEditing ? (
                    <Input
                      value={editedProfile.department || ''}
                      onChange={(e) => setEditedProfile({ ...editedProfile, department: e.target.value })}
                      placeholder="e.g., Operations"
                    />
                  ) : (
                    <p className="text-gray-700">{profile?.department || 'Not specified'}</p>
                  )}
                </div>

                <div>
                  <Label>Position</Label>
                  {isEditing ? (
                    <Input
                      value={editedProfile.position || ''}
                      onChange={(e) => setEditedProfile({ ...editedProfile, position: e.target.value })}
                      placeholder="e.g., System Administrator"
                    />
                  ) : (
                    <p className="text-gray-700">{profile?.position || 'Not specified'}</p>
                  )}
                </div>

                <div>
                  <Label>Account Status</Label>
                  <div className="flex items-center gap-2 mt-1">
                    <Badge className={profile?.status === 'active' ? 'bg-green-500' : 'bg-gray-500'}>
                      {profile?.status}
                    </Badge>
                    {profile?.lastLogin && (
                      <span className="text-xs text-gray-500">
                        Last: {new Date(profile.lastLogin).toLocaleDateString()}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Statistics Tab */}
        <TabsContent value="stats" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center gap-4">
                  <div className="bg-blue-100 rounded-full p-3">
                    <Users className="w-6 h-6 text-blue-600" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Total Users</p>
                    <p className="text-2xl text-gray-900">{profile?.stats?.totalUsers || 0}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center gap-4">
                  <div className="bg-yellow-100 rounded-full p-3">
                    <Clock className="w-6 h-6 text-yellow-600" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Pending Approvals</p>
                    <p className="text-2xl text-gray-900">{profile?.stats?.pendingApprovals || 0}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center gap-4">
                  <div className="bg-green-100 rounded-full p-3">
                    <Activity className="w-6 h-6 text-green-600" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">System Actions</p>
                    <p className="text-2xl text-gray-900">{profile?.stats?.systemActions || 0}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center gap-4">
                  <div className="bg-purple-100 rounded-full p-3">
                    <Shield className="w-6 h-6 text-purple-600" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Active Sessions</p>
                    <p className="text-2xl text-gray-900">{profile?.stats?.activeSessions || 0}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Permissions */}
          {profile?.permissions && profile.permissions.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Permissions & Access</CardTitle>
                <CardDescription>Your system permissions</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2">
                  {profile.permissions.map((permission, index) => (
                    <Badge key={index} variant="outline" className="text-sm">
                      <CheckCircle className="w-3 h-3 mr-1" />
                      {permission}
                    </Badge>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        {/* Certifications Tab */}
        <TabsContent value="certifications" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Certifications */}
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>Certifications</CardTitle>
                  {isOwnProfile && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setShowAddCertification(true)}
                    >
                      <Award className="w-4 h-4 mr-2" />
                      Add
                    </Button>
                  )}
                </div>
              </CardHeader>
              <CardContent>
                {profile?.certifications && profile.certifications.length > 0 ? (
                  <div className="space-y-2">
                    {profile.certifications.map((cert, index) => (
                      <div key={index} className="flex items-start gap-2 p-3 bg-gray-50 rounded-lg">
                        <Award className="w-4 h-4 text-red-600 mt-1 flex-shrink-0" />
                        <span className="text-sm text-gray-700">{cert}</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-gray-500 text-center py-4">No certifications added yet</p>
                )}
              </CardContent>
            </Card>

            {/* Achievements */}
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>Achievements</CardTitle>
                  {isOwnProfile && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setShowAddAchievement(true)}
                    >
                      <TrendingUp className="w-4 h-4 mr-2" />
                      Add
                    </Button>
                  )}
                </div>
              </CardHeader>
              <CardContent>
                {profile?.achievements && profile.achievements.length > 0 ? (
                  <div className="space-y-2">
                    {profile.achievements.map((achievement, index) => (
                      <div key={index} className="flex items-start gap-2 p-3 bg-gray-50 rounded-lg">
                        <TrendingUp className="w-4 h-4 text-green-600 mt-1 flex-shrink-0" />
                        <span className="text-sm text-gray-700">{achievement}</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-gray-500 text-center py-4">No achievements added yet</p>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Activity Tab */}
        <TabsContent value="activity">
          <Card>
            <CardHeader>
              <CardTitle>Recent Activity</CardTitle>
              <CardDescription>Your recent actions and updates</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-gray-500 text-center py-8">Activity feed coming soon...</p>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Add Certification Dialog */}
      <Dialog open={showAddCertification} onOpenChange={setShowAddCertification}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add Certification</DialogTitle>
            <DialogDescription>Add a new certification to your profile</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>Certification Name</Label>
              <Input
                value={newCertification}
                onChange={(e) => setNewCertification(e.target.value)}
                placeholder="e.g., System Administrator Certification"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowAddCertification(false)}>
              Cancel
            </Button>
            <Button onClick={handleAddCertification}>Add</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Add Achievement Dialog */}
      <Dialog open={showAddAchievement} onOpenChange={setShowAddAchievement}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add Achievement</DialogTitle>
            <DialogDescription>Add a new achievement to your profile</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>Achievement Description</Label>
              <Textarea
                value={newAchievement}
                onChange={(e) => setNewAchievement(e.target.value)}
                placeholder="e.g., Successfully managed 1000+ user accounts"
                rows={3}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowAddAchievement(false)}>
              Cancel
            </Button>
            <Button onClick={handleAddAchievement}>Add</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Chat Window */}
      {showChat && !isOwnProfile && (
        <ChatWindow
          recipientId={userId}
          recipientName={profile?.fullName || userName}
          onClose={() => setShowChat(false)}
        />
      )}
    </div>
  );
}
