# Vehicle Tracking System - Setup & Usage Guide

## Overview
The Driver Dashboard now includes a **Real-Time Vehicle Tracking System** that allows drivers to track their vehicle location live on Google Maps. The system automatically logs tracking activities to the admin activity feed.

## Features

### 🚛 Live Vehicle Tracking
- **Real-time GPS tracking** using browser geolocation
- **Live map updates** - vehicle marker moves as you move
- **Route visualization** - blue line shows complete travel path
- **Truck icon marker** - custom truck icon represents the vehicle
- **Auto-center map** - option to keep vehicle centered on map

### 📊 Real-Time Statistics
- **Current Location** - GPS coordinates (latitude/longitude)
- **Total Distance** - Calculated distance traveled in kilometers
- **Current Speed** - Real-time speed in km/h
- **Duration** - Time elapsed since tracking started

### 🔄 Activity Feed Integration
- Automatically logs when tracking starts
- Logs tracking completion with distance and duration
- Shows vehicle number, route, and metadata
- Visible in Admin Dashboard activity feed

### 💾 Session Management
- Tracking sessions saved to database
- View tracking history
- Complete route data preserved
- Session metadata (start/end time, distance, etc.)

## Google Maps API Setup

The tracking system uses Google Maps JavaScript API. Follow these steps to set up your own API key:

### Step 1: Get a Google Maps API Key

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select an existing one
3. Enable the **Maps JavaScript API**:
   - Go to "APIs & Services" > "Library"
   - Search for "Maps JavaScript API"
   - Click "Enable"
4. Create an API key:
   - Go to "APIs & Services" > "Credentials"
   - Click "Create Credentials" > "API Key"
   - Copy your API key

### Step 2: Update the Component

Open `/components/VehicleTracking.tsx` and find this line (around line 96):

```typescript
googleMapsApiKey: 'AIzaSyBFw0Qbyq9zTFTd-tUqqo6xVjdI3PcAy0U' // Free demo key
```

Replace it with your API key:

```typescript
googleMapsApiKey: 'YOUR_API_KEY_HERE'
```

### Step 3: Restrict Your API Key (Recommended)

For production use, restrict your API key:

1. In Google Cloud Console, go to your API key
2. Click "Edit API key"
3. Under "Application restrictions":
   - Choose "HTTP referrers (websites)"
   - Add your domain (e.g., `*.yourdomain.com/*`)
4. Under "API restrictions":
   - Choose "Restrict key"
   - Select only "Maps JavaScript API"

## How to Use (Driver Instructions)

### Starting Live Tracking

1. **Log in** to the Driver Dashboard
2. Click on the **"Live Tracking"** tab
3. Click the **"Start Live Tracking"** button (green button)
4. **Allow location permissions** when prompted by your browser
5. Your vehicle will appear on the map as a truck icon

### While Tracking

- The **truck marker** shows your current location
- The **blue line** shows your route
- **Green circle** marks where you started
- Stats update in real-time:
  - Current coordinates
  - Distance traveled
  - Current speed
  - Time elapsed

### Stopping Tracking

1. Click the **"Stop Tracking"** button (red button)
2. Your session is saved with complete route data
3. An activity is logged to the admin feed

### Map Controls

- **Auto-center toggle**: Turn on/off to follow vehicle automatically
- **Zoom controls**: Zoom in/out on the map
- **Map type**: Switch between map, satellite, terrain views
- **Drag map**: Click and drag to move around

## Browser Requirements

### Supported Browsers
- ✅ Google Chrome (recommended)
- ✅ Mozilla Firefox
- ✅ Microsoft Edge
- ✅ Safari (iOS/macOS)

### Required Permissions
- 📍 **Location Access** - Must be enabled for tracking
- 🌐 **Internet Connection** - Required for maps and tracking

### Location Accuracy
- **High accuracy mode** is enabled by default
- Works best outdoors with clear sky view
- May be less accurate indoors or in urban canyons

## Technical Details

### Backend API Endpoints

```
POST /tracking/start     - Start a new tracking session
POST /tracking/update    - Update current location (auto every 30s)
POST /tracking/stop      - Stop tracking and save session
GET  /tracking/sessions  - Get all tracking sessions
GET  /tracking/active    - Get currently active sessions
```

### Data Storage

Tracking data is stored with the key pattern: `tracking:{sessionId}`

Session structure:
```typescript
{
  id: string
  driverId: string
  driverName: string
  vehicleNumber: string
  startTime: ISO timestamp
  endTime?: ISO timestamp
  status: 'active' | 'completed'
  route: Location[]
  totalDistance: number
  currentLocation: Location
  duration: number (minutes)
}
```

### Location Data Structure

```typescript
{
  lat: number         // Latitude
  lng: number         // Longitude
  timestamp: string   // ISO timestamp
  speed: number       // Speed in m/s
  heading: number     // Direction in degrees
  accuracy: number    // Accuracy in meters
}
```

### Distance Calculation

Uses the **Haversine formula** to calculate great-circle distances between GPS coordinates:

```
distance = R * 2 * atan2(√a, √(1−a))

where:
  a = sin²(Δlat/2) + cos(lat1) * cos(lat2) * sin²(Δlon/2)
  R = Earth's radius (6,371 km)
```

## Activity Feed Integration

When tracking starts:
```
Activity Type: tracking_started
Description: "Started live tracking for {vehicleNumber}"
Metadata: sessionId, vehicleNumber, startLocation
```

When tracking completes:
```
Activity Type: tracking_completed
Description: "Completed tracking session for {vehicle} - {distance}km in {duration} minutes"
Metadata: sessionId, vehicleNumber, totalDistance, duration, startLocation, endLocation
```

## Troubleshooting

### "Geolocation not supported"
- Your browser doesn't support geolocation
- Try using a modern browser (Chrome, Firefox, Edge)

### "Failed to get your location"
- Location permissions are blocked
- Enable location in browser settings
- Check device location settings

### Map not loading
- Check internet connection
- Verify Google Maps API key is valid
- Check browser console for errors
- Ensure Maps JavaScript API is enabled

### Location not updating
- Ensure you're moving (try walking/driving)
- Check GPS signal (works best outdoors)
- Verify location permissions are still granted

### Tracking session not saving
- Check internet connection
- Verify you're logged in
- Check browser console for errors

## Best Practices

1. **Start tracking before leaving** - Begin tracking at pickup location
2. **Keep app open** - Don't close browser tab while tracking
3. **Good GPS signal** - Works best outdoors
4. **Stop when done** - Always stop tracking to save complete session
5. **Check stats** - Monitor distance and time during delivery

## Security & Privacy

- Location data is only collected while tracking is active
- Only the driver can access their own tracking data
- Admins can view all tracking sessions
- Location permissions can be revoked anytime
- Sessions are stored securely in the database

## Future Enhancements

Potential features for future updates:
- 📱 Mobile app version
- 🗺️ Offline map caching
- 📍 Geofencing alerts
- 🚦 Traffic layer integration
- 📊 Advanced analytics dashboard
- 🔔 Delivery milestone notifications
- 📸 Photo capture at checkpoints

## Support

For issues or questions:
1. Check browser console for error messages
2. Verify all setup steps are completed
3. Ensure location permissions are granted
4. Contact your system administrator

---

**Last Updated:** November 12, 2025  
**Version:** 1.0.0
