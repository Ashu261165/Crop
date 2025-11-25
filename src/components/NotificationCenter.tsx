import React, { useState, useEffect } from 'react';
import { Bell, Check, Package, Truck, CheckCircle, MapPin, AlertCircle } from 'lucide-react';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "./ui/popover";
import { ScrollArea } from './ui/scroll-area';
import { Card } from './ui/card';
import { toast } from 'sonner@2.0.3';
import { apiRequest } from '../utils/api';

interface Notification {
  id: string;
  userId: string;
  type: string;
  title: string;
  message: string;
  metadata: any;
  read: boolean;
  createdAt: string;
  readAt?: string;
}

export function NotificationCenter() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    // Only load notifications if authenticated
    const token = localStorage.getItem('authToken');
    if (token) {
      loadNotifications();
      // Auto-refresh every 30 seconds
      const interval = setInterval(loadNotifications, 30000);
      return () => clearInterval(interval);
    } else {
      setLoading(false);
    }
  }, []);

  const loadNotifications = async () => {
    try {
      const token = localStorage.getItem('authToken');
      if (!token) {
        setLoading(false);
        return;
      }
      const data = await apiRequest('/notifications');
      setNotifications(data.notifications || []);
    } catch (error) {
      console.error('Error loading notifications:', error);
    } finally {
      setLoading(false);
    }
  };

  const markAsRead = async (notificationId: string) => {
    try {
      await apiRequest(`/notifications/${notificationId}/read`, {
        method: 'POST'
      });

      setNotifications(prev =>
        prev.map(n => n.id === notificationId ? { ...n, read: true } : n)
      );
    } catch (error) {
      console.error('Error marking notification as read:', error);
    }
  };

  const markAllAsRead = async () => {
    try {
      const unreadNotifications = notifications.filter(n => !n.read);
      
      await Promise.all(
        unreadNotifications.map(n => 
          apiRequest(`/notifications/${n.id}/read`, { method: 'POST' })
        )
      );
      
      setNotifications(prev => prev.map(n => ({ ...n, read: true })));
      toast.success('All notifications marked as read');
    } catch (error) {
      console.error('Error marking all notifications as read:', error);
      toast.error('Failed to mark notifications as read');
    }
  };

  const getNotificationIcon = (type: string) => {
    const iconMap: Record<string, React.ReactNode> = {
      procurement_request: <Package className="h-4 w-4" />,
      batch_created: <Package className="h-4 w-4" />,
      delivery_available: <Truck className="h-4 w-4" />,
      driver_assigned: <Truck className="h-4 w-4" />,
      batch_picked_up: <CheckCircle className="h-4 w-4" />,
      batch_delivered: <CheckCircle className="h-4 w-4" />,
      assignment_cancelled: <AlertCircle className="h-4 w-4" />
    };

    return iconMap[type] || <Bell className="h-4 w-4" />;
  };

  const getNotificationColor = (type: string) => {
    const colorMap: Record<string, string> = {
      procurement_request: 'text-blue-600 bg-blue-50',
      batch_created: 'text-green-600 bg-green-50',
      delivery_available: 'text-purple-600 bg-purple-50',
      driver_assigned: 'text-indigo-600 bg-indigo-50',
      batch_picked_up: 'text-orange-600 bg-orange-50',
      batch_delivered: 'text-green-600 bg-green-50',
      assignment_cancelled: 'text-red-600 bg-red-50'
    };

    return colorMap[type] || 'text-gray-600 bg-gray-50';
  };

  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button variant="outline" size="icon" className="relative">
          <Bell className="h-5 w-5" />
          {unreadCount > 0 && (
            <Badge 
              variant="destructive" 
              className="absolute -top-1 -right-1 h-5 w-5 flex items-center justify-center p-0 text-xs"
            >
              {unreadCount > 9 ? '9+' : unreadCount}
            </Badge>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-96 p-0" align="end">
        <div className="flex items-center justify-between p-4 border-b">
          <h3 className="flex items-center gap-2">
            <Bell className="h-4 w-4" />
            Notifications
          </h3>
          {unreadCount > 0 && (
            <Button variant="ghost" size="sm" onClick={markAllAsRead}>
              <Check className="h-4 w-4 mr-2" />
              Mark all read
            </Button>
          )}
        </div>

        <ScrollArea className="h-[400px]">
          {loading ? (
            <div className="flex items-center justify-center p-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900"></div>
            </div>
          ) : notifications.length === 0 ? (
            <div className="flex flex-col items-center justify-center p-8 text-center">
              <Bell className="h-12 w-12 text-gray-400 mb-3" />
              <p className="text-gray-500">No notifications yet</p>
              <p className="text-sm text-gray-400 mt-1">
                You'll be notified about important updates
              </p>
            </div>
          ) : (
            <div className="divide-y">
              {notifications.map((notification) => (
                <div
                  key={notification.id}
                  className={`p-4 hover:bg-gray-50 cursor-pointer transition-colors ${
                    !notification.read ? 'bg-blue-50/50' : ''
                  }`}
                  onClick={() => {
                    if (!notification.read) {
                      markAsRead(notification.id);
                    }
                  }}
                >
                  <div className="flex gap-3">
                    <div className={`p-2 rounded-full h-fit ${getNotificationColor(notification.type)}`}>
                      {getNotificationIcon(notification.type)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <p className={`text-sm ${!notification.read ? 'font-semibold' : ''}`}>
                          {notification.title}
                        </p>
                        {!notification.read && (
                          <div className="h-2 w-2 bg-blue-600 rounded-full flex-shrink-0 mt-1"></div>
                        )}
                      </div>
                      <p className="text-sm text-gray-600 mt-1">
                        {notification.message}
                      </p>
                      
                      {/* Metadata Display */}
                      {notification.metadata && Object.keys(notification.metadata).length > 0 && (
                        <div className="mt-2 text-xs text-gray-500 space-y-1">
                          {notification.metadata.batchNumber && (
                            <div className="flex items-center gap-1">
                              <Package className="h-3 w-3" />
                              <span>Batch: {notification.metadata.batchNumber}</span>
                            </div>
                          )}
                          {notification.metadata.pickupLocation && (
                            <div className="flex items-center gap-1">
                              <MapPin className="h-3 w-3" />
                              <span>{notification.metadata.pickupLocation}</span>
                            </div>
                          )}
                        </div>
                      )}
                      
                      <p className="text-xs text-gray-400 mt-2">
                        {formatTimestamp(notification.createdAt)}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </ScrollArea>
      </PopoverContent>
    </Popover>
  );
}

function formatTimestamp(timestamp: string): string {
  const date = new Date(timestamp);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins} minute${diffMins !== 1 ? 's' : ''} ago`;
  if (diffHours < 24) return `${diffHours} hour${diffHours !== 1 ? 's' : ''} ago`;
  if (diffDays < 7) return `${diffDays} day${diffDays !== 1 ? 's' : ''} ago`;
  
  return date.toLocaleDateString();
}
