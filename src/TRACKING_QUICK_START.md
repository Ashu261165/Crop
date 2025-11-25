# 🚛 Vehicle Tracking - Quick Start Guide

## For Drivers: How to Use Live Tracking

### Step 1: Access Live Tracking
1. Log in to your Driver Dashboard
2. Click the **"Live Tracking"** tab in the navigation
   - OR click **"Start Live Tracking"** button in Overview tab

### Step 2: Enable Tracking
1. Click the green **"Start Live Tracking"** button
2. Your browser will ask for location permission
3. Click **"Allow"** to grant permission

### Step 3: Track Your Vehicle
- Your vehicle appears as a **truck icon** 🚛 on the map
- The **blue line** shows your route
- Watch real-time stats:
  - 📍 **Current Location** - Your GPS coordinates
  - 📏 **Distance** - Total kilometers traveled
  - ⚡ **Speed** - Current speed in km/h
  - ⏱️ **Duration** - Time since you started

### Step 4: While Driving
- The map **auto-centers** on your truck (you can turn this off)
- Your route updates as you move
- Distance and speed calculate automatically

### Step 5: Stop Tracking
1. When you complete your delivery, click **"Stop Tracking"** (red button)
2. Your session is saved automatically
3. An activity is logged for admin to see

## ⚙️ Quick Setup (First Time Only)

### Get Your Own Google Maps API Key

**Note:** The app includes a demo key, but you should use your own for production.

1. **Go to Google Cloud Console**
   - Visit: https://console.cloud.google.com/

2. **Create/Select Project**
   - Click "Select a project" → "New Project"
   - Name it (e.g., "CropTrace360")
   - Click "Create"

3. **Enable Maps JavaScript API**
   - Go to "APIs & Services" → "Library"
   - Search: "Maps JavaScript API"
   - Click on it → Click "Enable"

4. **Create API Key**
   - Go to "APIs & Services" → "Credentials"
   - Click "Create Credentials" → "API Key"
   - Copy the key (looks like: `AIzaSy...`)

5. **Update the App**
   - Open: `/components/VehicleTracking.tsx`
   - Find line 96: `googleMapsApiKey: 'AIzaSy...'`
   - Replace with your key: `googleMapsApiKey: 'YOUR_KEY_HERE'`
   - Save the file

**That's it!** 🎉 The tracking system is now using your API key.

### Optional: Secure Your API Key

For production, restrict your key:

1. In Google Cloud Console → Credentials → Your API Key
2. Click "Edit"
3. Under "Application restrictions":
   - Select "HTTP referrers"
   - Add: `*.yourdomain.com/*`
4. Under "API restrictions":
   - Select "Restrict key"
   - Choose only "Maps JavaScript API"
5. Click "Save"

## 🔧 Troubleshooting

### "Geolocation is not supported"
**Solution:** Use a modern browser (Chrome, Firefox, Edge)

### "Failed to get your location"
**Solutions:**
- Enable location in browser settings
- Make sure device location is ON
- Allow the website to access location

**Chrome:**
1. Click the lock icon 🔒 in address bar
2. Find "Location"
3. Select "Allow"

**Firefox:**
1. Click the lock icon in address bar
2. Click "×" next to "Blocked Temporarily"
3. Select "Allow"

### "Map not loading"
**Solutions:**
- Check internet connection
- Verify Google Maps API key is correct
- Make sure Maps JavaScript API is enabled
- Clear browser cache

### Location not accurate
**Tips:**
- Use outdoors for best GPS signal
- Wait a few seconds for GPS to stabilize
- Check device location settings
- Ensure high accuracy mode is enabled

### Tracking stopped unexpectedly
**Solutions:**
- Don't close the browser tab
- Keep the app in foreground
- Check battery saver isn't limiting location
- Ensure internet connection is stable

## 💡 Tips & Best Practices

### For Accurate Tracking
✅ **Start before leaving** - Begin tracking at pickup location  
✅ **Keep app open** - Don't minimize or close browser  
✅ **Good GPS signal** - Works best outdoors  
✅ **Stable internet** - Required for map updates  
✅ **Stop when done** - Always stop to save complete session  

### Battery Saving
⚠️ **GPS uses battery** - Charge device during long trips  
⚠️ **Close when not needed** - Stop tracking when parked  

### Privacy
🔒 **Only active when tracking** - Location not collected otherwise  
🔒 **You control it** - Start/stop whenever you want  
🔒 **Secure storage** - Data encrypted in transit  

## 📱 Mobile Usage

### Works on Mobile Browsers
- ✅ Chrome (Android)
- ✅ Safari (iOS)
- ✅ Firefox (Android/iOS)
- ✅ Edge (Android)

### Mobile Tips
- **Keep screen on** - Prevent app from sleeping
- **Good signal** - Both GPS and internet
- **Mounted phone** - For driving safety
- **Charger ready** - GPS drains battery

## 🎯 What Gets Tracked

### Automatically Recorded
- ✅ GPS coordinates (latitude/longitude)
- ✅ Route path (every location point)
- ✅ Distance traveled
- ✅ Speed
- ✅ Time/duration
- ✅ Start and end locations

### NOT Recorded
- ❌ Personal information beyond session
- ❌ Location when tracking is OFF
- ❌ Other apps or browsing activity
- ❌ Calls or messages

## 📊 How Admins See Your Tracking

When you track a delivery, admins can see:

**In Activity Feed:**
```
🚀 Started live tracking for Vehicle ABC-123
   2 minutes ago

🏁 Completed tracking session for ABC-123 - 42.5km in 45 minutes
   Started: Kakinada Farm
   Ended: Hyderabad Processing Plant
   Just now
```

This helps them:
- Monitor delivery progress
- Verify delivery times
- Calculate accurate distances
- Improve route planning

## 🎬 Quick Demo Script

**Try this to test the system:**

1. ✅ Log in as driver
2. ✅ Go to Live Tracking tab
3. ✅ Click "Start Live Tracking"
4. ✅ Allow location permission
5. ✅ See truck marker on map
6. ✅ Walk around outside (5-10 minutes)
7. ✅ Watch route line appear
8. ✅ Check stats updating
9. ✅ Click "Stop Tracking"
10. ✅ Log in as admin
11. ✅ Check activity feed for your tracking session

**Expected Result:**
- Truck moves on map ✅
- Route line follows you ✅
- Distance increases ✅
- Admin sees activity ✅

## ❓ FAQ

**Q: Does it work indoors?**  
A: GPS works better outdoors. Indoors may be less accurate.

**Q: How accurate is the distance?**  
A: Very accurate! Uses Haversine formula for GPS calculations.

**Q: Can I track multiple vehicles?**  
A: Each driver tracks their own vehicle separately.

**Q: Is there a mobile app?**  
A: Not yet, but mobile browsers work great!

**Q: What if GPS signal is lost?**  
A: Tracking pauses until signal returns, then resumes.

**Q: Can I see my tracking history?**  
A: Yes! Your sessions are saved and can be viewed later.

**Q: Does it work offline?**  
A: No, requires internet for maps and syncing.

**Q: Will it drain my battery?**  
A: GPS uses battery. Keep device charged during long trips.

## 📞 Need Help?

### Check First
1. ✅ Location permissions enabled?
2. ✅ Internet connected?
3. ✅ Google Maps API key valid?
4. ✅ Using modern browser?

### Still Having Issues?
1. Check browser console (F12) for errors
2. Try different browser
3. Contact your admin
4. Review full guide: `VEHICLE_TRACKING_GUIDE.md`

## 🚀 You're Ready!

The vehicle tracking system is now set up and ready to use. Start tracking your deliveries today! 🎉

---

**Quick Links:**
- 📖 Full Guide: `/VEHICLE_TRACKING_GUIDE.md`
- 🔧 Technical Details: `/TRACKING_IMPLEMENTATION_SUMMARY.md`
- 🌐 Google Cloud Console: https://console.cloud.google.com/

**Happy Tracking! 🚛📍**
