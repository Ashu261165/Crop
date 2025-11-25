import { useState, useEffect } from 'react';
import { getAllActivities, Activity } from '../utils/api';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { Avatar } from './ui/avatar';
import { ScrollArea } from './ui/scroll-area';
import { 
  FileCheck, 
  CheckCircle, 
  XCircle, 
  UserPlus, 
  Upload, 
  Activity as ActivityIcon,
  Loader2,
  Truck,
  Package,
  Leaf,
  MapPin,
  Clock,
  TrendingUp,
  RefreshCw,
  Navigation,
  Flag
} from 'lucide-react';
import { toast } from 'sonner@2.0.3';

export function ActivityFeed() {
  const [activities, setActivities] = useState<Activity[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);

  useEffect(() => {
    loadActivities();
    
    // Auto-refresh every 30 seconds
    const interval = setInterval(() => {
      loadActivities(true);
    }, 30000);

    return () => clearInterval(interval);
  }, []);

  const loadActivities = async (silent = false) => {
    if (!silent) setIsLoading(true);
    else setIsRefreshing(true);
    
    try {
      const data = await getAllActivities();
      setActivities(data);
    } catch (error: any) {
      console.error('Error loading activities:', error);
      if (!silent) {
        toast.error(error.message || 'Failed to load activity feed');
      }
    } finally {
      if (!silent) setIsLoading(false);
      else setIsRefreshing(false);
    }
  };

  const handleRefresh = () => {
    loadActivities();
    toast.success('Activity feed refreshed');
  };

  const getActivityIcon = (type: string) => {
    switch (type) {
      case 'document_submitted':
        return <Upload className="w-5 h-5 text-blue-500" />;
      case 'document_verified':
        return <CheckCircle className="w-5 h-5 text-green-500" />;
      case 'document_rejected':
        return <XCircle className="w-5 h-5 text-red-500" />;
      case 'user_registered':
        return <UserPlus className="w-5 h-5 text-purple-500" />;
      case 'delivery_scheduled':
        return <Clock className="w-5 h-5 text-blue-500" />;
      case 'delivery_picked_up':
        return <Package className="w-5 h-5 text-orange-500" />;
      case 'delivery_in_transit':
        return <Truck className="w-5 h-5 text-blue-600" />;
      case 'delivery_completed':
        return <CheckCircle className="w-5 h-5 text-green-600" />;
      case 'delivery_cancelled':
        return <XCircle className="w-5 h-5 text-red-500" />;
      case 'batch_created':
        return <Leaf className="w-5 h-5 text-green-500" />;
      case 'batch_growing':
        return <TrendingUp className="w-5 h-5 text-green-600" />;
      case 'batch_ready':
        return <CheckCircle className="w-5 h-5 text-yellow-500" />;
      case 'batch_harvested':
        return <Package className="w-5 h-5 text-green-700" />;
      case 'batch_delivered':
        return <Truck className="w-5 h-5 text-blue-500" />;
      case 'tracking_started':
        return <Navigation className="w-5 h-5 text-green-500" />;
      case 'tracking_completed':
        return <Flag className="w-5 h-5 text-blue-600" />;
      default:
        return <ActivityIcon className="w-5 h-5 text-gray-500" />;
    }
  };

  const getRoleBadgeColor = (role: string) => {
    switch (role) {
      case 'farmer':
        return 'bg-green-500';
      case 'driver':
        return 'bg-blue-500';
      case 'technician':
        return 'bg-orange-500';
      case 'warehouse_manager':
        return 'bg-purple-500';
      case 'admin':
        return 'bg-red-500';
      default:
        return 'bg-gray-500';
    }
  };

  const formatTimestamp = (timestamp: string) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);

    if (diffInSeconds < 60) {
      return 'Just now';
    } else if (diffInSeconds < 3600) {
      const minutes = Math.floor(diffInSeconds / 60);
      return `${minutes} minute${minutes > 1 ? 's' : ''} ago`;
    } else if (diffInSeconds < 86400) {
      const hours = Math.floor(diffInSeconds / 3600);
      return `${hours} hour${hours > 1 ? 's' : ''} ago`;
    } else if (diffInSeconds < 604800) {
      const days = Math.floor(diffInSeconds / 86400);
      return `${days} day${days > 1 ? 's' : ''} ago`;
    } else {
      return date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: date.getFullYear() !== now.getFullYear() ? 'numeric' : undefined,
      });
    }
  };

  const formatFullTimestamp = (timestamp: string) => {
    const date = new Date(timestamp);
    return date.toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    });
  };

  return (
    <Card className="h-full">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <ActivityIcon className="w-5 h-5" />
              Activity Feed
            </CardTitle>
            <CardDescription>
              Real-time updates from all users in the system
            </CardDescription>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={handleRefresh}
            disabled={isLoading || isRefreshing}
          >
            <RefreshCw className={`w-4 h-4 mr-2 ${isRefreshing ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="flex items-center justify-center h-64">
            <Loader2 className="w-8 h-8 animate-spin text-gray-400" />
          </div>
        ) : activities.length === 0 ? (
          <div className="text-center py-12 text-gray-500">
            <ActivityIcon className="w-16 h-16 mx-auto mb-4 text-gray-300" />
            <p>No activities yet</p>
            <p className="text-sm mt-2">Activity updates will appear here</p>
          </div>
        ) : (
          <ScrollArea className="h-[600px] pr-4">
            <div className="space-y-4">
              {activities.map((activity) => (
                <div
                  key={activity.id}
                  className="flex gap-4 p-4 rounded-lg border bg-white hover:bg-gray-50 transition-colors"
                >
                  <div className="flex-shrink-0">
                    <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center">
                      {getActivityIcon(activity.type)}
                    </div>
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-medium text-gray-900 truncate">
                        {activity.userName}
                      </span>
                      <Badge className={`${getRoleBadgeColor(activity.userRole)} text-xs`}>
                        {activity.userRole}
                      </Badge>
                    </div>
                    
                    <p className="text-gray-700 text-sm mb-2">
                      {activity.description}
                    </p>
                    
                    {activity.metadata && Object.keys(activity.metadata).length > 0 && (
                      <div className="flex flex-wrap gap-2 mb-2">
                        {activity.metadata.farmerName && (
                          <span className="text-xs px-2 py-1 bg-gray-100 rounded text-gray-600">
                            Farmer: {activity.metadata.farmerName}
                          </span>
                        )}
                        {activity.metadata.documentCount && (
                          <span className="text-xs px-2 py-1 bg-blue-100 rounded text-blue-700">
                            {activity.metadata.documentCount} documents
                          </span>
                        )}
                        {activity.metadata.role && (
                          <span className="text-xs px-2 py-1 bg-purple-100 rounded text-purple-700">
                            Role: {activity.metadata.role}
                          </span>
                        )}
                        {activity.metadata.pickupLocation && (
                          <span className="text-xs px-2 py-1 bg-orange-100 rounded text-orange-700 flex items-center gap-1">
                            <MapPin className="w-3 h-3" />
                            From: {activity.metadata.pickupLocation}
                          </span>
                        )}
                        {activity.metadata.deliveryLocation && (
                          <span className="text-xs px-2 py-1 bg-blue-100 rounded text-blue-700 flex items-center gap-1">
                            <MapPin className="w-3 h-3" />
                            To: {activity.metadata.deliveryLocation}
                          </span>
                        )}
                        {activity.metadata.currentLocation && (
                          <span className="text-xs px-2 py-1 bg-cyan-100 rounded text-cyan-700 flex items-center gap-1">
                            <MapPin className="w-3 h-3" />
                            At: {activity.metadata.currentLocation}
                          </span>
                        )}
                        {activity.metadata.timeTaken && (
                          <span className="text-xs px-2 py-1 bg-green-100 rounded text-green-700 flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            Time: {activity.metadata.timeTaken}
                          </span>
                        )}
                        {activity.metadata.distance && (
                          <span className="text-xs px-2 py-1 bg-indigo-100 rounded text-indigo-700">
                            Distance: {activity.metadata.distance} km
                          </span>
                        )}
                        {activity.metadata.vehicleNumber && (
                          <span className="text-xs px-2 py-1 bg-gray-100 rounded text-gray-600 flex items-center gap-1">
                            <Truck className="w-3 h-3" />
                            {activity.metadata.vehicleNumber}
                          </span>
                        )}
                        {activity.metadata.batchId && (
                          <span className="text-xs px-2 py-1 bg-green-100 rounded text-green-700">
                            Batch: {activity.metadata.batchId}
                          </span>
                        )}
                        {activity.metadata.cropType && (
                          <span className="text-xs px-2 py-1 bg-green-100 rounded text-green-700 flex items-center gap-1">
                            <Leaf className="w-3 h-3" />
                            {activity.metadata.cropType}
                          </span>
                        )}
                        {activity.metadata.fieldLocation && (
                          <span className="text-xs px-2 py-1 bg-emerald-100 rounded text-emerald-700 flex items-center gap-1">
                            <MapPin className="w-3 h-3" />
                            {activity.metadata.fieldLocation}
                          </span>
                        )}
                        {activity.metadata.areaSize && (
                          <span className="text-xs px-2 py-1 bg-teal-100 rounded text-teal-700">
                            {activity.metadata.areaSize} hectares
                          </span>
                        )}
                        {activity.metadata.quantity && (
                          <span className="text-xs px-2 py-1 bg-yellow-100 rounded text-yellow-700 flex items-center gap-1">
                            <Package className="w-3 h-3" />
                            {activity.metadata.quantity} kg
                          </span>
                        )}
                      </div>
                    )}
                    
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-gray-500">
                        {formatTimestamp(activity.timestamp)}
                      </span>
                      <span className="text-xs text-gray-400">•</span>
                      <span className="text-xs text-gray-400">
                        {formatFullTimestamp(activity.timestamp)}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </ScrollArea>
        )}
      </CardContent>
    </Card>
  );
}
