import { useState, useEffect, useRef, useCallback } from 'react';
import { GoogleMap, Marker, Polyline } from '@react-google-maps/api';
import { useGoogleMaps } from '../utils/googleMapsLoader';
import { Button } from './ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Switch } from './ui/switch';
import { Label } from './ui/label';
import { Progress } from './ui/progress';
import { 
  Navigation, 
  Truck, 
  MapPin, 
  Activity, 
  Clock,
  Loader2,
  AlertCircle,
  Play,
  Square,
  Map as MapIcon,
  Gauge,
  Target,
  Zap,
  Radio
} from 'lucide-react';
import { toast } from 'sonner@2.0.3';
import { projectId, publicAnonKey } from '../utils/supabase/info';

interface Location {
  lat: number;
  lng: number;
  timestamp: string;
  speed?: number;
  heading?: number;
  accuracy?: number;
}

interface TrackingSession {
  id: string;
  driverId: string;
  driverName: string;
  vehicleNumber?: string;
  startTime: string;
  endTime?: string;
  status: 'active' | 'completed';
  route: Location[];
  totalDistance: number;
  currentLocation?: Location;
}

interface LiveTrackingProps {
  driverId: string;
  driverName: string;
  vehicleNumber?: string;
  deliveryId?: string;
  autoStart?: boolean;
  onTrackingComplete?: () => void;
}

const mapContainerStyle = {
  width: '100%',
  height: '100%',
  borderRadius: '12px'
};

const defaultCenter = {
  lat: 20.5937,
  lng: 78.9629
};

// Enhanced truck marker with rotation
const createTruckSVG = (rotation: number = 0, isMoving: boolean = false) => `
  <svg xmlns="http://www.w3.org/2000/svg" width="56" height="56" viewBox="0 0 24 24">
    <g transform="rotate(${rotation} 12 12)">
      <circle cx="12" cy="12" r="11" fill="${isMoving ? '#10b981' : '#3b82f6'}" opacity="0.2"/>
      <circle cx="12" cy="12" r="9" fill="${isMoving ? '#10b981' : '#3b82f6'}" opacity="0.3"/>
      <path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2" fill="${isMoving ? '#059669' : '#2563eb'}" stroke="white" stroke-width="1.5"/>
      <path d="M15 18H9" fill="${isMoving ? '#059669' : '#2563eb'}" stroke="white" stroke-width="1.5"/>
      <path d="M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.624l-3.48-4.35A1 1 0 0 0 17.52 8H14" fill="${isMoving ? '#059669' : '#2563eb'}" stroke="white" stroke-width="1.5"/>
      <circle cx="17" cy="18" r="2" fill="white" stroke="${isMoving ? '#059669' : '#2563eb'}" stroke-width="1.5"/>
      <circle cx="7" cy="18" r="2" fill="white" stroke="${isMoving ? '#059669' : '#2563eb'}" stroke-width="1.5"/>
    </g>
  </svg>
`;

export function LiveTracking({ driverId, driverName, vehicleNumber, deliveryId, autoStart = false, onTrackingComplete }: LiveTrackingProps) {
  const [isTracking, setIsTracking] = useState(false);
  const [currentLocation, setCurrentLocation] = useState<Location | null>(null);
  const [previousLocation, setPreviousLocation] = useState<Location | null>(null);
  const [trackingSession, setTrackingSession] = useState<TrackingSession | null>(null);
  const [route, setRoute] = useState<Location[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [mapCenter, setMapCenter] = useState(defaultCenter);
  const [totalDistance, setTotalDistance] = useState(0);
  const [autoCenter, setAutoCenter] = useState(true);
  const [currentSpeed, setCurrentSpeed] = useState(0);
  const [averageSpeed, setAverageSpeed] = useState(0);
  const [maxSpeed, setMaxSpeed] = useState(0);
  const [trackingDuration, setTrackingDuration] = useState(0);
  const [isMoving, setIsMoving] = useState(false);
  const [signalStrength, setSignalStrength] = useState<'excellent' | 'good' | 'fair' | 'poor'>('excellent');
  
  const watchIdRef = useRef<number | null>(null);
  const sessionIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const durationIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const lastUpdateRef = useRef<number>(Date.now());

  const { isLoaded, loadError } = useGoogleMaps();

  // Calculate distance using Haversine formula
  const calculateDistance = useCallback((loc1: Location, loc2: Location): number => {
    const R = 6371;
    const dLat = ((loc2.lat - loc1.lat) * Math.PI) / 180;
    const dLon = ((loc2.lng - loc1.lng) * Math.PI) / 180;
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos((loc1.lat * Math.PI) / 180) *
        Math.cos((loc2.lat * Math.PI) / 180) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  }, []);

  // Calculate bearing/heading between two points
  const calculateBearing = useCallback((loc1: Location, loc2: Location): number => {
    const dLon = ((loc2.lng - loc1.lng) * Math.PI) / 180;
    const lat1 = (loc1.lat * Math.PI) / 180;
    const lat2 = (loc2.lat * Math.PI) / 180;
    
    const y = Math.sin(dLon) * Math.cos(lat2);
    const x = Math.cos(lat1) * Math.sin(lat2) - Math.sin(lat1) * Math.cos(lat2) * Math.cos(dLon);
    const bearing = Math.atan2(y, x);
    
    return ((bearing * 180) / Math.PI + 360) % 360;
  }, []);

  // Determine signal strength based on accuracy
  const determineSignalStrength = useCallback((accuracy?: number): 'excellent' | 'good' | 'fair' | 'poor' => {
    if (!accuracy) return 'excellent';
    if (accuracy < 10) return 'excellent';
    if (accuracy < 20) return 'good';
    if (accuracy < 50) return 'fair';
    return 'poor';
  }, []);

  // Update tracking session to backend
  const updateTrackingSession = useCallback(async () => {
    if (!trackingSession || !currentLocation) return;

    try {
      await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-86ad68cb/tracking/update`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${publicAnonKey}`,
          },
          body: JSON.stringify({
            sessionId: trackingSession.id,
            currentLocation,
            totalDistance,
            averageSpeed,
            maxSpeed
          }),
        }
      );
    } catch (error) {
      console.error('Error updating tracking session:', error);
    }
  }, [trackingSession, currentLocation, totalDistance, averageSpeed, maxSpeed]);

  // Start tracking with high-frequency updates
  const startTracking = async () => {
    setError(null);

    // Check if geolocation is supported
    if (!navigator.geolocation) {
      const errorMsg = 'Geolocation is not supported by your browser. Please use a modern browser like Chrome, Firefox, or Safari.';
      setError(errorMsg);
      toast.error(errorMsg);
      console.error('[Geolocation] Not supported');
      return;
    }

    // Check if we're in a secure context
    const isSecureContext = window.isSecureContext;
    console.log('[Geolocation] Secure context:', isSecureContext);
    console.log('[Geolocation] Protocol:', window.location.protocol);
    
    if (!isSecureContext) {
      toast.warning('⚠️ Geolocation works best on HTTPS connections. Some features may be limited.');
    }

    toast.info('📍 Requesting location permission...', { duration: 3000 });
    console.log('[Geolocation] Starting tracking request...');

    try {
      // Get initial position
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          console.log('[Geolocation] Successfully got initial position:', {
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
            accuracy: position.coords.accuracy
          });

          const initialLocation: Location = {
            lat: position.coords.latitude,
            lng: position.coords.longitude,
            timestamp: new Date().toISOString(),
            speed: position.coords.speed || 0,
            heading: position.coords.heading || 0,
            accuracy: position.coords.accuracy
          };

          setCurrentLocation(initialLocation);
          setRoute([initialLocation]);
          setMapCenter({ lat: initialLocation.lat, lng: initialLocation.lng });
          setIsTracking(true);
          setSignalStrength(determineSignalStrength(initialLocation.accuracy));
          
          console.log('[Geolocation] Tracking started successfully');

          // Start high-frequency position watching (updates every 1-2 seconds)
          const watchId = navigator.geolocation.watchPosition(
            (pos) => {
              const newLocation: Location = {
                lat: pos.coords.latitude,
                lng: pos.coords.longitude,
                timestamp: new Date().toISOString(),
                speed: pos.coords.speed || 0,
                heading: pos.coords.heading || 0,
                accuracy: pos.coords.accuracy
              };

              // Update signal strength
              setSignalStrength(determineSignalStrength(newLocation.accuracy));

              // Calculate speed in km/h
              const speedKmh = (newLocation.speed || 0) * 3.6;
              setCurrentSpeed(speedKmh);
              setIsMoving(speedKmh > 1); // Moving if speed > 1 km/h

              setCurrentLocation(prevLoc => {
                if (prevLoc) {
                  setPreviousLocation(prevLoc);
                  
                  // Calculate distance if positions have changed significantly
                  const distance = calculateDistance(prevLoc, newLocation);
                  
                  // Only update if moved at least 5 meters to avoid GPS jitter
                  if (distance > 0.005) {
                    setTotalDistance(prev => prev + distance);
                    
                    // Update max speed
                    setMaxSpeed(prev => Math.max(prev, speedKmh));
                    
                    // Add to route
                    setRoute(prevRoute => [...prevRoute, newLocation]);
                  }
                }
                return newLocation;
              });

              // Auto-center map
              if (autoCenter) {
                setMapCenter({ lat: newLocation.lat, lng: newLocation.lng });
              }

              lastUpdateRef.current = Date.now();
            },
            (err: GeolocationPositionError | any) => {
              console.error('[Geolocation] Error watching position:', err);
              
              let errorMessage = 'Error tracking location';
              
              if (err && typeof err === 'object' && 'code' in err) {
                switch (err.code) {
                  case 1: // PERMISSION_DENIED
                  case err.PERMISSION_DENIED:
                    errorMessage = '❌ Location permission revoked';
                    setIsTracking(false);
                    break;
                  case 2: // POSITION_UNAVAILABLE
                  case err.POSITION_UNAVAILABLE:
                    errorMessage = '📡 GPS signal lost temporarily';
                    break;
                  case 3: // TIMEOUT
                  case err.TIMEOUT:
                    errorMessage = '⏱️ Location update timed out';
                    break;
                  default:
                    errorMessage = err.message || 'Unknown tracking error';
                }
              }
              
              toast.error(errorMessage);
              console.error('[Geolocation] Watch error:', errorMessage);
            },
            {
              enableHighAccuracy: true,
              timeout: 5000,
              maximumAge: 0
            }
          );

          watchIdRef.current = watchId;

          // Create tracking session in backend
          try {
            const response = await fetch(
              `https://${projectId}.supabase.co/functions/v1/server/make-server-86ad68cb/tracking/start`,
              {
                method: 'POST',
                headers: {
                  'Content-Type': 'application/json',
                  Authorization: `Bearer ${publicAnonKey}`,
                },
                body: JSON.stringify({
                  driverId,
                  driverName,
                  vehicleNumber,
                  initialLocation,
                  deliveryId: deliveryId || null
                }),
              }
            );

            if (response.ok) {
              const data = await response.json();
              setTrackingSession(data.session);
              const message = deliveryId 
                ? '🚛 Live tracking started for delivery!' 
                : '🚛 Live tracking started!';
              toast.success(message);
            }
          } catch (error) {
            console.error('Error starting session:', error);
          }

          // Update backend every 10 seconds (reduced from 30)
          sessionIntervalRef.current = setInterval(() => {
            updateTrackingSession();
          }, 10000);

          // Update duration every second
          durationIntervalRef.current = setInterval(() => {
            setTrackingDuration(prev => prev + 1);
          }, 1000);
        },
        (err: GeolocationPositionError | any) => {
          console.error('[Geolocation] Error getting initial position:', {
            error: err,
            code: err?.code,
            message: err?.message,
            type: typeof err,
            keys: err ? Object.keys(err) : []
          });
          
          let errorMessage = 'Failed to get your location.';
          let helpText = '';
          
          // Handle the error based on code or type
          if (err && typeof err === 'object' && 'code' in err) {
            switch (err.code) {
              case 1: // PERMISSION_DENIED
              case err.PERMISSION_DENIED:
                errorMessage = '❌ Location permission denied';
                helpText = 'Please allow location access in your browser settings and try again.';
                break;
              case 2: // POSITION_UNAVAILABLE
              case err.POSITION_UNAVAILABLE:
                errorMessage = '📡 Location unavailable';
                helpText = 'Please check if location services are enabled on your device.';
                break;
              case 3: // TIMEOUT
              case err.TIMEOUT:
                errorMessage = '⏱️ Location request timed out';
                helpText = 'Please try again. Make sure you have a good GPS signal.';
                break;
              default:
                errorMessage = err.message || 'Unknown geolocation error';
                helpText = 'Please refresh the page and try again.';
            }
          } else {
            // Handle unexpected error format
            errorMessage = 'Unexpected error accessing location';
            helpText = 'Please ensure location services are enabled and refresh the page.';
          }
          
          const fullError = helpText ? `${errorMessage}\n\n${helpText}` : errorMessage;
          setError(fullError);
          toast.error(errorMessage, { description: helpText });
          
          console.error('[Geolocation] Final error message:', fullError);
        },
        {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 0
        }
      );
    } catch (error: any) {
      console.error('[Geolocation] Exception starting tracking:', {
        error,
        message: error?.message,
        type: typeof error,
        stack: error?.stack
      });
      
      const errorMsg = error?.message || 'Failed to start tracking. Please try again.';
      setError(errorMsg);
      toast.error(errorMsg);
    }
  };

  // Stop tracking
  const stopTracking = async () => {
    if (watchIdRef.current !== null) {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }

    if (sessionIntervalRef.current) {
      clearInterval(sessionIntervalRef.current);
      sessionIntervalRef.current = null;
    }

    if (durationIntervalRef.current) {
      clearInterval(durationIntervalRef.current);
      durationIntervalRef.current = null;
    }

    setIsTracking(false);
    setIsMoving(false);

    if (trackingSession && currentLocation) {
      try {
        await fetch(
          `https://${projectId}.supabase.co/functions/v1/make-server-86ad68cb/tracking/stop`,
          {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${publicAnonKey}`,
            },
            body: JSON.stringify({
              sessionId: trackingSession.id,
              finalLocation: currentLocation,
              route,
              totalDistance,
              averageSpeed,
              maxSpeed
            }),
          }
        );

        toast.success('✅ Tracking stopped successfully');
        
        // Call completion callback if provided
        if (onTrackingComplete) {
          onTrackingComplete();
        }
      } catch (error: any) {
        console.error('Error stopping tracking:', error);
        toast.error('Failed to stop tracking session');
      }
    }

    // Reset state
    setTrackingSession(null);
  };

  // Calculate average speed
  useEffect(() => {
    if (trackingDuration > 0 && totalDistance > 0) {
      const avgSpeed = (totalDistance / (trackingDuration / 3600));
      setAverageSpeed(avgSpeed);
    }
  }, [trackingDuration, totalDistance]);

  // Auto-start tracking if requested
  useEffect(() => {
    if (autoStart && !isTracking && deliveryId) {
      console.log('[LiveTracking] Auto-starting tracking for delivery:', deliveryId);
      // Small delay to ensure component is fully mounted
      const timer = setTimeout(() => {
        startTracking();
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [autoStart, deliveryId]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (watchIdRef.current !== null) {
        navigator.geolocation.clearWatch(watchIdRef.current);
      }
      if (sessionIntervalRef.current) {
        clearInterval(sessionIntervalRef.current);
      }
      if (durationIntervalRef.current) {
        clearInterval(durationIntervalRef.current);
      }
    };
  }, []);

  // Format duration
  const formatDuration = (seconds: number): string => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Get signal strength color and icon
  const getSignalInfo = () => {
    switch (signalStrength) {
      case 'excellent':
        return { color: 'text-green-600', bg: 'bg-green-50', label: 'Excellent' };
      case 'good':
        return { color: 'text-blue-600', bg: 'bg-blue-50', label: 'Good' };
      case 'fair':
        return { color: 'text-yellow-600', bg: 'bg-yellow-50', label: 'Fair' };
      case 'poor':
        return { color: 'text-red-600', bg: 'bg-red-50', label: 'Poor' };
    }
  };

  const signalInfo = getSignalInfo();

  if (loadError) {
    return (
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <AlertCircle className="w-16 h-16 text-red-500 mb-4" />
            <p className="text-red-600">Error loading Google Maps</p>
            <p className="text-sm text-gray-600 mt-2">Please check your internet connection</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      {/* Real-time Status Banner */}
      {isTracking && (
        <div className={`p-4 rounded-lg border-2 ${isMoving ? 'bg-green-50 border-green-500' : 'bg-blue-50 border-blue-500'}`}>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className={`w-4 h-4 rounded-full ${isMoving ? 'bg-green-500 animate-pulse' : 'bg-blue-500 animate-pulse'}`} />
              <div>
                <p className={`font-semibold ${isMoving ? 'text-green-900' : 'text-blue-900'}`}>
                  {isMoving ? '🚛 Vehicle Moving' : '🅿️ Vehicle Stopped'}
                </p>
                <p className="text-sm text-gray-600">
                  Live tracking active • Updates every second
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className={`px-3 py-1 rounded-full ${signalInfo.bg}`}>
                <div className="flex items-center gap-2">
                  <Radio className={`w-4 h-4 ${signalInfo.color}`} />
                  <span className={`text-sm font-medium ${signalInfo.color}`}>
                    {signalInfo.label} Signal
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Main Map Card - Full Height */}
      <Card className="overflow-hidden">
        <CardContent className="p-0">
          <div className="h-[70vh] min-h-[500px] relative">
            {!isLoaded ? (
              <div className="flex items-center justify-center h-full bg-gray-100">
                <div className="text-center">
                  <Loader2 className="w-12 h-12 animate-spin text-blue-600 mx-auto mb-4" />
                  <p className="text-gray-600">Loading Maps...</p>
                </div>
              </div>
            ) : (
              <GoogleMap
                mapContainerStyle={mapContainerStyle}
                center={mapCenter}
                zoom={currentLocation ? 17 : 5}
                options={{
                  streetViewControl: false,
                  mapTypeControl: true,
                  fullscreenControl: true,
                  zoomControl: true,
                  styles: [
                    {
                      featureType: 'poi',
                      elementType: 'labels',
                      stylers: [{ visibility: 'off' }]
                    }
                  ]
                }}
              >
                {/* Current vehicle marker with rotation */}
                {currentLocation && window.google?.maps && (
                  <Marker
                    position={{ lat: currentLocation.lat, lng: currentLocation.lng }}
                    icon={{
                      url: `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(
                        createTruckSVG(currentLocation.heading || 0, isMoving)
                      )}`,
                      scaledSize: new window.google.maps.Size(56, 56),
                      anchor: new window.google.maps.Point(28, 28),
                    }}
                    title={`${vehicleNumber || 'Vehicle'} - ${currentSpeed.toFixed(1)} km/h`}
                  />
                )}

                {/* Route polyline */}
                {route.length > 1 && (
                  <Polyline
                    path={route.map(loc => ({ lat: loc.lat, lng: loc.lng }))}
                    options={{
                      strokeColor: isMoving ? '#10b981' : '#3b82f6',
                      strokeOpacity: 0.8,
                      strokeWeight: 5,
                    }}
                  />
                )}

                {/* Start marker */}
                {route.length > 0 && window.google?.maps && (
                  <Marker
                    position={{ lat: route[0].lat, lng: route[0].lng }}
                    icon={{
                      path: window.google.maps.SymbolPath.CIRCLE,
                      scale: 10,
                      fillColor: '#22c55e',
                      fillOpacity: 1,
                      strokeColor: '#ffffff',
                      strokeWeight: 3,
                    }}
                    title="Start Point"
                  />
                )}
              </GoogleMap>
            )}

            {/* Floating Stats Overlay */}
            {isTracking && currentLocation && (
              <div className="absolute top-4 left-4 right-4 pointer-events-none">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  {/* Current Speed */}
                  <div className="bg-white/95 backdrop-blur-sm rounded-lg shadow-lg p-3 pointer-events-auto">
                    <div className="flex items-center gap-2 mb-1">
                      <Gauge className="w-4 h-4 text-blue-600" />
                      <span className="text-xs text-gray-600">Speed</span>
                    </div>
                    <p className="text-xl font-bold text-gray-900">{currentSpeed.toFixed(1)}</p>
                    <p className="text-xs text-gray-500">km/h</p>
                  </div>

                  {/* Distance */}
                  <div className="bg-white/95 backdrop-blur-sm rounded-lg shadow-lg p-3 pointer-events-auto">
                    <div className="flex items-center gap-2 mb-1">
                      <Target className="w-4 h-4 text-purple-600" />
                      <span className="text-xs text-gray-600">Distance</span>
                    </div>
                    <p className="text-xl font-bold text-gray-900">{totalDistance.toFixed(2)}</p>
                    <p className="text-xs text-gray-500">km</p>
                  </div>

                  {/* Duration */}
                  <div className="bg-white/95 backdrop-blur-sm rounded-lg shadow-lg p-3 pointer-events-auto">
                    <div className="flex items-center gap-2 mb-1">
                      <Clock className="w-4 h-4 text-orange-600" />
                      <span className="text-xs text-gray-600">Duration</span>
                    </div>
                    <p className="text-xl font-bold text-gray-900">{formatDuration(trackingDuration)}</p>
                    <p className="text-xs text-gray-500">HH:MM:SS</p>
                  </div>

                  {/* Average Speed */}
                  <div className="bg-white/95 backdrop-blur-sm rounded-lg shadow-lg p-3 pointer-events-auto">
                    <div className="flex items-center gap-2 mb-1">
                      <Zap className="w-4 h-4 text-green-600" />
                      <span className="text-xs text-gray-600">Avg Speed</span>
                    </div>
                    <p className="text-xl font-bold text-gray-900">{averageSpeed.toFixed(1)}</p>
                    <p className="text-xs text-gray-500">km/h</p>
                  </div>
                </div>
              </div>
            )}

            {/* Floating Control Button */}
            <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2">
              <Button
                onClick={isTracking ? stopTracking : startTracking}
                size="lg"
                className={`shadow-2xl ${
                  isTracking 
                    ? 'bg-red-600 hover:bg-red-700' 
                    : 'bg-green-600 hover:bg-green-700'
                } px-8`}
              >
                {isTracking ? (
                  <>
                    <Square className="w-5 h-5 mr-2" />
                    Stop Tracking
                  </>
                ) : (
                  <>
                    <Play className="w-5 h-5 mr-2" />
                    Start Live Tracking
                  </>
                )}
              </Button>
            </div>

            {/* Auto-center toggle */}
            {isTracking && (
              <div className="absolute bottom-4 right-4 bg-white/95 backdrop-blur-sm rounded-lg shadow-lg p-3">
                <div className="flex items-center gap-2">
                  <Switch
                    id="auto-center"
                    checked={autoCenter}
                    onCheckedChange={setAutoCenter}
                  />
                  <Label htmlFor="auto-center" className="text-sm cursor-pointer">
                    Auto-center
                  </Label>
                </div>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Error Display */}
      {error && (
        <Card className="border-red-200 bg-red-50">
          <CardContent className="pt-6">
            <div className="flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
              <div className="flex-1">
                <p className="text-red-900 font-semibold">{error}</p>
                <div className="mt-3 text-sm text-red-800">
                  <p className="font-semibold mb-2">Troubleshooting:</p>
                  <ul className="list-disc list-inside space-y-1">
                    <li>Enable location services on your device</li>
                    <li>Allow location access when prompted</li>
                    <li>Check browser address bar for location icon</li>
                    <li>Ensure you're using HTTPS connection</li>
                    <li>Try refreshing and starting again</li>
                  </ul>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Instructions for first-time users */}
      {!isTracking && !error && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <MapIcon className="w-5 h-5" />
              Real-Time GPS Tracking
            </CardTitle>
            <CardDescription>
              Uber-style live location tracking with second-by-second updates
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3 text-sm text-gray-700">
              <div className="flex items-start gap-3">
                <div className="w-6 h-6 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <span className="text-xs font-bold text-blue-600">1</span>
                </div>
                <p>Click "Start Live Tracking" and allow location permissions</p>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-6 h-6 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <span className="text-xs font-bold text-blue-600">2</span>
                </div>
                <p>Your vehicle will appear on the map with real-time updates every 1-2 seconds</p>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-6 h-6 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <span className="text-xs font-bold text-blue-600">3</span>
                </div>
                <p>View live speed, distance, and duration on the map overlay</p>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-6 h-6 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <span className="text-xs font-bold text-blue-600">4</span>
                </div>
                <p>The map automatically follows your vehicle as it moves</p>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-6 h-6 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <span className="text-xs font-bold text-blue-600">5</span>
                </div>
                <p>Click "Stop Tracking" when you complete your journey</p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Advanced Stats */}
      {isTracking && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Activity className="w-5 h-5" />
              Advanced Statistics
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div>
                <p className="text-sm text-gray-600 mb-1">Max Speed</p>
                <p className="text-2xl font-bold text-gray-900">{maxSpeed.toFixed(1)} km/h</p>
              </div>
              <div>
                <p className="text-sm text-gray-600 mb-1">Route Points</p>
                <p className="text-2xl font-bold text-gray-900">{route.length}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600 mb-1">GPS Accuracy</p>
                <p className="text-2xl font-bold text-gray-900">
                  {currentLocation?.accuracy ? `${currentLocation.accuracy.toFixed(0)}m` : '-'}
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-600 mb-1">Coordinates</p>
                <p className="text-xs font-mono text-gray-900">
                  {currentLocation?.lat.toFixed(6)}, {currentLocation?.lng.toFixed(6)}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}