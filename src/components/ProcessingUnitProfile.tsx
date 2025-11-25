import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { Separator } from './ui/separator';
import { 
  Factory, 
  Mail, 
  Phone, 
  MapPin, 
  Calendar, 
  CheckCircle2,
  Edit,
  User
} from 'lucide-react';
import { getCurrentUser } from '../utils/api';

interface ProcessingUnitProfileProps {
  userId: string;
  userName: string;
  userEmail: string;
}

export function ProcessingUnitProfile({ userId, userName, userEmail }: ProcessingUnitProfileProps) {
  const user = getCurrentUser();

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-gray-900 mb-1">Processing Unit Profile</h2>
        <p className="text-gray-600">
          Manage your processing unit information and settings
        </p>
      </div>

      {/* Profile Header Card */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col md:flex-row items-start md:items-center gap-6">
            {/* Avatar */}
            <Avatar className="w-24 h-24">
              <AvatarImage src={`https://api.dicebear.com/7.x/initials/svg?seed=${userName}`} />
              <AvatarFallback className="text-2xl bg-gradient-to-br from-indigo-500 to-purple-600 text-white">
                {getInitials(userName)}
              </AvatarFallback>
            </Avatar>

            {/* Profile Info */}
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-2">
                <h2 className="text-gray-900">{userName}</h2>
                <Badge className="bg-indigo-600">
                  <Factory className="w-3 h-3 mr-1" />
                  Processing Unit
                </Badge>
                <Badge variant="outline" className="border-green-500 text-green-700">
                  <CheckCircle2 className="w-3 h-3 mr-1" />
                  Active
                </Badge>
              </div>
              <p className="text-gray-600 mb-4">
                Processing Unit Operator - Tobacco Processing & Quality Management
              </p>
              <Button variant="outline" size="sm">
                <Edit className="w-4 h-4 mr-2" />
                Edit Profile
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Contact Information */}
      <Card>
        <CardHeader>
          <CardTitle>Contact Information</CardTitle>
          <CardDescription>Your contact details and location</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
            <Mail className="w-5 h-5 text-gray-600" />
            <div>
              <p className="text-sm text-gray-600">Email</p>
              <p className="text-gray-900">{userEmail}</p>
            </div>
          </div>

          <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
            <Phone className="w-5 h-5 text-gray-600" />
            <div>
              <p className="text-sm text-gray-600">Phone</p>
              <p className="text-gray-900">{user?.phoneNumber || 'Not provided'}</p>
            </div>
          </div>

          <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
            <MapPin className="w-5 h-5 text-gray-600" />
            <div>
              <p className="text-sm text-gray-600">Address</p>
              <p className="text-gray-900">{user?.address || 'Not provided'}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Account Details */}
      <Card>
        <CardHeader>
          <CardTitle>Account Details</CardTitle>
          <CardDescription>Information about your account</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
            <div className="flex items-center gap-3">
              <User className="w-5 h-5 text-gray-600" />
              <div>
                <p className="text-sm text-gray-600">User ID</p>
                <p className="text-gray-900 text-sm font-mono">{userId}</p>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
            <div className="flex items-center gap-3">
              <Calendar className="w-5 h-5 text-gray-600" />
              <div>
                <p className="text-sm text-gray-600">Member Since</p>
                <p className="text-gray-900">
                  {user?.createdAt 
                    ? new Date(user.createdAt).toLocaleDateString('en-US', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric'
                      })
                    : 'N/A'}
                </p>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
            <div className="flex items-center gap-3">
              <CheckCircle2 className="w-5 h-5 text-green-600" />
              <div>
                <p className="text-sm text-gray-600">Account Status</p>
                <p className="text-gray-900">{user?.status || 'active'}</p>
              </div>
            </div>
            <Badge className="bg-green-600">Verified</Badge>
          </div>
        </CardContent>
      </Card>

      {/* Processing Unit Information */}
      <Card>
        <CardHeader>
          <CardTitle>Processing Unit Information</CardTitle>
          <CardDescription>Details about your processing operations</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 bg-indigo-50 rounded-lg border border-indigo-200">
              <p className="text-sm text-indigo-800 mb-1">Processing Capacity</p>
              <p className="text-gray-900">Not configured</p>
              <p className="text-xs text-gray-600 mt-1">Daily processing capacity</p>
            </div>

            <div className="p-4 bg-purple-50 rounded-lg border border-purple-200">
              <p className="text-sm text-purple-800 mb-1">Active Equipment</p>
              <p className="text-gray-900">0 units</p>
              <p className="text-xs text-gray-600 mt-1">Processing machinery</p>
            </div>

            <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
              <p className="text-sm text-blue-800 mb-1">Quality Standards</p>
              <p className="text-gray-900">Standard</p>
              <p className="text-xs text-gray-600 mt-1">Certification level</p>
            </div>

            <div className="p-4 bg-green-50 rounded-lg border border-green-200">
              <p className="text-sm text-green-800 mb-1">Processing Staff</p>
              <p className="text-gray-900">Not specified</p>
              <p className="text-xs text-gray-600 mt-1">Number of operators</p>
            </div>
          </div>

          <Separator />

          <div className="text-center py-4">
            <p className="text-sm text-gray-600 mb-3">
              Configure your processing unit settings to unlock advanced features
            </p>
            <Button className="bg-indigo-600 hover:bg-indigo-700">
              <Factory className="w-4 h-4 mr-2" />
              Configure Processing Unit
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
