// Google Maps API Loader
// This utility loads the Google Maps JavaScript API dynamically

import { createContext, useContext, useEffect, useState, ReactNode } from 'react';

let isLoading = false;
let isLoaded = false;

export function loadGoogleMaps(): Promise<void> {
  return new Promise((resolve, reject) => {
    // If already loaded, resolve immediately
    if (isLoaded && window.google && window.google.maps) {
      resolve();
      return;
    }

    // If currently loading, wait for it
    if (isLoading) {
      const checkInterval = setInterval(() => {
        if (isLoaded && window.google && window.google.maps) {
          clearInterval(checkInterval);
          resolve();
        }
      }, 100);
      return;
    }

    isLoading = true;

    // For demo purposes, we'll create a mock Google Maps implementation
    // In production, you would load the actual Google Maps API with an API key
    
    // Create a mock Google Maps object for demonstration
    const mockGoogleMaps = () => {
      if (!window.google) {
        (window as any).google = {};
      }

      (window as any).google.maps = {
        Map: class {
          mapDiv: HTMLElement;
          center: any;
          zoom: number;
          mapTypeId: string;
          listeners: any[];

          constructor(mapDiv: HTMLElement, options: any) {
            this.mapDiv = mapDiv;
            this.center = options.center || { lat: 0, lng: 0 };
            this.zoom = options.zoom || 8;
            this.mapTypeId = options.mapTypeId || 'roadmap';
            this.listeners = [];

            // Create a simple map visualization
            this.mapDiv.style.backgroundColor = '#e5e7eb';
            this.mapDiv.style.position = 'relative';
            this.mapDiv.innerHTML = `
              <div style="position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%); text-align: center; color: #6b7280;">
                <div style="font-size: 48px; margin-bottom: 16px;">🗺️</div>
                <div style="font-size: 16px; font-weight: 600; margin-bottom: 8px;">Interactive Map</div>
                <div style="font-size: 14px;">Click on the map to add farm locations</div>
                <div style="font-size: 12px; margin-top: 8px; color: #9ca3af;">
                  Center: ${this.center.lat.toFixed(4)}, ${this.center.lng.toFixed(4)} | Zoom: ${this.zoom}
                </div>
              </div>
            `;
          }

          setCenter(center: any) {
            this.center = center;
            this.updateDisplay();
          }

          setZoom(zoom: number) {
            this.zoom = zoom;
            this.updateDisplay();
          }

          fitBounds(bounds: any) {
            // Mock implementation
            console.log('Fitting bounds:', bounds);
          }

          addListener(event: string, handler: Function) {
            this.listeners.push({ event, handler });
            
            if (event === 'click') {
              this.mapDiv.addEventListener('click', (e: MouseEvent) => {
                const rect = this.mapDiv.getBoundingClientRect();
                const x = e.clientX - rect.left;
                const y = e.clientY - rect.top;
                
                // Convert pixel position to lat/lng (simplified)
                const lat = this.center.lat + (0.5 - y / rect.height) * 0.1;
                const lng = this.center.lng + (x / rect.width - 0.5) * 0.1;
                
                handler({
                  latLng: {
                    lat: () => lat,
                    lng: () => lng,
                  },
                });
              });
            }
          }

          updateDisplay() {
            const centerDisplay = this.mapDiv.querySelector('div[style*="font-size: 12px"]');
            if (centerDisplay) {
              (centerDisplay as HTMLElement).textContent = 
                `Center: ${this.center.lat.toFixed(4)}, ${this.center.lng.toFixed(4)} | Zoom: ${this.zoom}`;
            }
          }
        },

        Marker: class {
          position: any;
          map: any;
          title: string;
          icon: any;
          element: HTMLElement | null = null;
          clickListeners: Function[] = [];

          constructor(options: any) {
            this.position = options.position;
            this.map = options.map;
            this.title = options.title || '';
            this.icon = options.icon;

            if (this.map && this.map.mapDiv) {
              this.createMarkerElement();
            }
          }

          createMarkerElement() {
            this.element = document.createElement('div');
            this.element.style.position = 'absolute';
            this.element.style.cursor = 'pointer';
            this.element.style.fontSize = '24px';
            this.element.style.left = '50%';
            this.element.style.top = '50%';
            this.element.style.transform = 'translate(-50%, -50%)';
            this.element.style.zIndex = '1000';
            this.element.innerHTML = '📍';
            this.element.title = this.title;

            this.element.addEventListener('click', () => {
              this.clickListeners.forEach(handler => handler());
            });

            this.map.mapDiv.appendChild(this.element);
          }

          setMap(map: any) {
            if (this.element && this.element.parentNode) {
              this.element.parentNode.removeChild(this.element);
            }
            this.map = map;
            if (map && map.mapDiv) {
              this.createMarkerElement();
            }
          }

          addListener(event: string, handler: Function) {
            if (event === 'click') {
              this.clickListeners.push(handler);
            }
          }
        },

        InfoWindow: class {
          content: string;
          isOpen: boolean = false;
          element: HTMLElement | null = null;

          constructor(options: any) {
            this.content = options.content || '';
          }

          open(map: any, marker: any) {
            this.isOpen = true;
            
            if (this.element && this.element.parentNode) {
              this.element.parentNode.removeChild(this.element);
            }

            this.element = document.createElement('div');
            this.element.style.position = 'absolute';
            this.element.style.backgroundColor = 'white';
            this.element.style.padding = '12px';
            this.element.style.borderRadius = '8px';
            this.element.style.boxShadow = '0 2px 8px rgba(0,0,0,0.15)';
            this.element.style.left = '50%';
            this.element.style.top = '40%';
            this.element.style.transform = 'translate(-50%, -100%)';
            this.element.style.zIndex = '1001';
            this.element.style.maxWidth = '300px';
            this.element.innerHTML = this.content;

            const closeBtn = document.createElement('button');
            closeBtn.innerHTML = '×';
            closeBtn.style.position = 'absolute';
            closeBtn.style.top = '4px';
            closeBtn.style.right = '4px';
            closeBtn.style.border = 'none';
            closeBtn.style.background = 'none';
            closeBtn.style.fontSize = '20px';
            closeBtn.style.cursor = 'pointer';
            closeBtn.onclick = () => this.close();
            this.element.appendChild(closeBtn);

            map.mapDiv.appendChild(this.element);
          }

          close() {
            this.isOpen = false;
            if (this.element && this.element.parentNode) {
              this.element.parentNode.removeChild(this.element);
            }
          }
        },

        LatLngBounds: class {
          sw: any;
          ne: any;

          constructor() {
            this.sw = { lat: 90, lng: 180 };
            this.ne = { lat: -90, lng: -180 };
          }

          extend(point: any) {
            const lat = typeof point.lat === 'function' ? point.lat() : point.lat;
            const lng = typeof point.lng === 'function' ? point.lng() : point.lng;
            
            this.sw.lat = Math.min(this.sw.lat, lat);
            this.sw.lng = Math.min(this.sw.lng, lng);
            this.ne.lat = Math.max(this.ne.lat, lat);
            this.ne.lng = Math.max(this.ne.lng, lng);
          }
        },

        SymbolPath: {
          CIRCLE: 'CIRCLE',
        },
      };

      isLoaded = true;
      isLoading = false;
    };

    // Load the mock implementation immediately
    try {
      mockGoogleMaps();
      resolve();
    } catch (error) {
      isLoading = false;
      reject(error);
    }

    // Uncomment this section when you have a Google Maps API key
    /*
    const script = document.createElement('script');
    script.src = `https://maps.googleapis.com/maps/api/js?key=YOUR_GOOGLE_MAPS_API_KEY&libraries=places`;
    script.async = true;
    script.defer = true;
    
    script.onload = () => {
      isLoaded = true;
      isLoading = false;
      resolve();
    };
    
    script.onerror = (error) => {
      isLoading = false;
      reject(new Error('Failed to load Google Maps API'));
    };
    
    document.head.appendChild(script);
    */
  });
}

declare global {
  interface Window {
    google: any;
  }
}

// Google Maps Context
interface GoogleMapsContextType {
  isLoaded: boolean;
  loadError: Error | null;
}

const GoogleMapsContext = createContext<GoogleMapsContextType>({
  isLoaded: false,
  loadError: null,
});

// Google Maps Provider Component
export function GoogleMapsProvider({ children }: { children: ReactNode }) {
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    loadGoogleMaps()
      .then(() => {
        setLoaded(true);
      })
      .catch((err) => {
        console.error('Failed to load Google Maps:', err);
        setError(err);
      });
  }, []);

  return (
    <GoogleMapsContext.Provider value={{ isLoaded: loaded, loadError: error }}>
      {children}
    </GoogleMapsContext.Provider>
  );
}

// Hook to use Google Maps context
export function useGoogleMaps() {
  const context = useContext(GoogleMapsContext);
  if (!context) {
    throw new Error('useGoogleMaps must be used within a GoogleMapsProvider');
  }
  return context;
}
