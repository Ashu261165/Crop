import { useState, useEffect, useRef } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from './ui/dialog';
import { MapPin, Plus, Edit, Trash2, Navigation, Ruler } from 'lucide-react';
import { toast } from 'sonner@2.0.3';
import { apiRequest } from '../utils/api';
import { loadGoogleMaps } from '../utils/googleMapsLoader.ts';

interface FarmLocation {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
  area: number;
  cropType: string;
  soilType?: string;
  notes?: string;
  createdAt: string;
}

export function FarmLocationMap() {
  const [locations, setLocations] = useState<FarmLocation[]>([]);
  const [selectedLocation, setSelectedLocation] = useState<FarmLocation | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [currentPosition, setCurrentPosition] = useState<{ lat: number; lng: number } | null>(
    null
  );

  const mapRef = useRef<HTMLDivElement>(null);
  const googleMapRef = useRef<google.maps.Map | null>(null);
  const markersRef = useRef<google.maps.Marker[]>([]);

  const [formData, setFormData] = useState({
    name: '',
    latitude: 0,
    longitude: 0,
    area: 0,
    cropType: '',
    soilType: '',
    notes: '',
  });

  useEffect(() => {
    const initialize = async () => {
      await initializeMap();
      loadLocations();
      getCurrentLocation();
    };
    
    initialize();
  }, []);

  const initializeMap = async () => {
    try {
      await loadGoogleMaps();
      
      if (mapRef.current && window.google) {
        const defaultCenter = { lat: 20.5937, lng: 78.9629 }; // Center of India
        
        googleMapRef.current = new google.maps.Map(mapRef.current, {
          center: defaultCenter,
          zoom: 5,
          mapTypeId: 'hybrid',
        });

        // Add click listener to add new locations
        googleMapRef.current.addListener('click', (e: google.maps.MapMouseEvent) => {
          if (e.latLng) {
            setFormData({
              ...formData,
              latitude: e.latLng.lat(),
              longitude: e.latLng.lng(),
            });
            toast.info('Location selected. Fill in the details to save.');
            setDialogOpen(true);
          }
        });
      }
    } catch (error) {
      console.error('Error initializing map:', error);
      toast.error('Failed to load Google Maps');
    }
  };

  const getCurrentLocation = () => {
    if (!navigator.geolocation) {
      console.warn('Geolocation is not supported by this browser');
      toast.info('Geolocation is not supported by your browser');
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const pos = {
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        };
        setCurrentPosition(pos);
        
        if (googleMapRef.current) {
          googleMapRef.current.setCenter(pos);
          googleMapRef.current.setZoom(13);
        }
        toast.success('Location detected successfully');
      },
      (error) => {
        let errorMessage = 'Unable to get your current location';
        
        switch (error.code) {
          case error.PERMISSION_DENIED:
            errorMessage = 'Location permission denied. Please enable location access in your browser settings.';
            console.warn('User denied geolocation permission');
            break;
          case error.POSITION_UNAVAILABLE:
            errorMessage = 'Location information is unavailable.';
            console.warn('Geolocation position unavailable');
            break;
          case error.TIMEOUT:
            errorMessage = 'Location request timed out.';
            console.warn('Geolocation request timeout');
            break;
          default:
            console.error('Unknown geolocation error:', error.message);
        }
        
        toast.info(errorMessage);
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 0
      }
    );
  };

  const loadLocations = async () => {
    try {
      setIsLoading(true);
      const response = await apiRequest('/farmer/locations', {});
      setLocations(response.locations || []);
      updateMapMarkers(response.locations || []);
    } catch (error: any) {
      console.error('Error loading locations:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const updateMapMarkers = (locs: FarmLocation[]) => {
    // Clear existing markers
    markersRef.current.forEach((marker) => marker.setMap(null));
    markersRef.current = [];

    if (!googleMapRef.current) return;

    // Add new markers
    locs.forEach((location) => {
      const marker = new google.maps.Marker({
        position: { lat: location.latitude, lng: location.longitude },
        map: googleMapRef.current!,
        title: location.name,
        icon: {
          path: google.maps.SymbolPath.CIRCLE,
          scale: 10,
          fillColor: '#16a34a',
          fillOpacity: 0.8,
          strokeColor: '#fff',
          strokeWeight: 2,
        },
      });

      const infoWindow = new google.maps.InfoWindow({
        content: `
          <div style="padding: 8px;">
            <h3 style="font-weight: 600; margin-bottom: 4px;">${location.name}</h3>
            <p style="margin: 2px 0; font-size: 14px;">Crop: ${location.cropType}</p>
            <p style="margin: 2px 0; font-size: 14px;">Area: ${location.area} acres</p>
            ${location.soilType ? `<p style="margin: 2px 0; font-size: 14px;">Soil: ${location.soilType}</p>` : ''}
          </div>
        `,
      });

      marker.addListener('click', () => {
        infoWindow.open(googleMapRef.current!, marker);
        setSelectedLocation(location);
      });

      markersRef.current.push(marker);
    });

    // Fit bounds to show all markers
    if (locs.length > 0) {
      const bounds = new google.maps.LatLngBounds();
      locs.forEach((loc) => {
        bounds.extend({ lat: loc.latitude, lng: loc.longitude });
      });
      googleMapRef.current.fitBounds(bounds);
    }
  };

  const handleSaveLocation = async () => {
    try {
      if (!formData.name || !formData.cropType || formData.area <= 0) {
        toast.error('Please fill in all required fields');
        return;
      }

      const response = await apiRequest('/farmer/locations', {
        method: 'POST',
        body: JSON.stringify(formData),
      });

      toast.success('Farm location added successfully');
      setDialogOpen(false);
      resetForm();
      loadLocations();
    } catch (error: any) {
      console.error('Error saving location:', error);
      toast.error(error.message || 'Failed to save location');
    }
  };

  const handleDeleteLocation = async (locationId: string) => {
    try {
      await apiRequest(`/farmer/locations/${locationId}`, {
        method: 'DELETE',
      });

      toast.success('Location deleted successfully');
      setSelectedLocation(null);
      loadLocations();
    } catch (error: any) {
      console.error('Error deleting location:', error);
      toast.error(error.message || 'Failed to delete location');
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      latitude: 0,
      longitude: 0,
      area: 0,
      cropType: '',
      soilType: '',
      notes: '',
    });
  };

  const goToCurrentLocation = () => {
    if (currentPosition && googleMapRef.current) {
      googleMapRef.current.setCenter(currentPosition);
      googleMapRef.current.setZoom(15);
    } else {
      getCurrentLocation();
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Farm Location Map</CardTitle>
              <CardDescription>
                Map and track your farm locations with GPS coordinates
              </CardDescription>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" onClick={goToCurrentLocation}>
                <Navigation className="w-4 h-4 mr-2" />
                My Location
              </Button>
              <Button onClick={() => setDialogOpen(true)}>
                <Plus className="w-4 h-4 mr-2" />
                Add Location
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {/* Map Container */}
            <div
              ref={mapRef}
              className="w-full h-[500px] rounded-lg border-2 border-gray-200"
            />

            {/* Location Summary */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Card>
                <CardContent className="pt-6">
                  <div className="text-center">
                    <MapPin className="w-8 h-8 mx-auto mb-2 text-green-600" />
                    <p className="text-2xl text-gray-900">{locations.length}</p>
                    <p className="text-sm text-gray-600">Total Locations</p>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="pt-6">
                  <div className="text-center">
                    <Ruler className="w-8 h-8 mx-auto mb-2 text-blue-600" />
                    <p className="text-2xl text-gray-900">
                      {locations.reduce((sum, loc) => sum + loc.area, 0).toFixed(2)}
                    </p>
                    <p className="text-sm text-gray-600">Total Area (acres)</p>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="pt-6">
                  <div className="text-center">
                    <MapPin className="w-8 h-8 mx-auto mb-2 text-purple-600" />
                    <p className="text-2xl text-gray-900">
                      {new Set(locations.map((l) => l.cropType)).size}
                    </p>
                    <p className="text-sm text-gray-600">Crop Types</p>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Location List */}
      <Card>
        <CardHeader>
          <CardTitle>Saved Locations</CardTitle>
          <CardDescription>Manage your farm locations</CardDescription>
        </CardHeader>
        <CardContent>
          {locations.length === 0 ? (
            <div className="text-center py-12 text-gray-500">
              <MapPin className="w-16 h-16 mx-auto mb-4 text-gray-300" />
              <p>No farm locations added yet</p>
              <p className="text-sm mt-2">Click on the map or "Add Location" to get started</p>
            </div>
          ) : (
            <div className="space-y-3">
              {locations.map((location) => (
                <div
                  key={location.id}
                  className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50"
                >
                  <div className="flex-1">
                    <h4 className="text-gray-900 mb-1">{location.name}</h4>
                    <div className="flex flex-wrap gap-3 text-sm text-gray-600">
                      <span>Crop: {location.cropType}</span>
                      <span>Area: {location.area} acres</span>
                      {location.soilType && <span>Soil: {location.soilType}</span>}
                      <span>
                        GPS: {location.latitude.toFixed(6)}, {location.longitude.toFixed(6)}
                      </span>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        if (googleMapRef.current) {
                          googleMapRef.current.setCenter({
                            lat: location.latitude,
                            lng: location.longitude,
                          });
                          googleMapRef.current.setZoom(16);
                        }
                      }}
                    >
                      <MapPin className="w-4 h-4" />
                    </Button>
                    <Button
                      size="sm"
                      variant="destructive"
                      onClick={() => handleDeleteLocation(location.id)}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Add/Edit Location Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Add Farm Location</DialogTitle>
            <DialogDescription>
              Add a new farm location with GPS coordinates
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div>
              <Label>Location Name *</Label>
              <Input
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="e.g., North Field, Plot 1A"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Latitude</Label>
                <Input
                  type="number"
                  step="0.000001"
                  value={formData.latitude}
                  onChange={(e) =>
                    setFormData({ ...formData, latitude: parseFloat(e.target.value) || 0 })
                  }
                />
              </div>
              <div>
                <Label>Longitude</Label>
                <Input
                  type="number"
                  step="0.000001"
                  value={formData.longitude}
                  onChange={(e) =>
                    setFormData({ ...formData, longitude: parseFloat(e.target.value) || 0 })
                  }
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Area (acres) *</Label>
                <Input
                  type="number"
                  step="0.1"
                  value={formData.area}
                  onChange={(e) =>
                    setFormData({ ...formData, area: parseFloat(e.target.value) || 0 })
                  }
                />
              </div>
              <div>
                <Label>Crop Type *</Label>
                <Input
                  value={formData.cropType}
                  onChange={(e) => setFormData({ ...formData, cropType: e.target.value })}
                  placeholder="e.g., Tobacco"
                />
              </div>
            </div>

            <div>
              <Label>Soil Type</Label>
              <Input
                value={formData.soilType}
                onChange={(e) => setFormData({ ...formData, soilType: e.target.value })}
                placeholder="e.g., Loamy, Clay, Sandy"
              />
            </div>

            <div>
              <Label>Notes</Label>
              <Input
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                placeholder="Additional notes about this location"
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleSaveLocation}>Save Location</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
