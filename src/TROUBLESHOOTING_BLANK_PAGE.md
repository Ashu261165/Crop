# Troubleshooting Blank White Page

## Quick Fix Steps

### Step 1: Hard Refresh
**Try this first!**
- **Windows/Linux**: `Ctrl + Shift + R` or `Ctrl + F5`
- **Mac**: `Cmd + Shift + R`
- **Mobile**: Clear browser cache in settings

### Step 2: Run Diagnostics
1. Go to the login page
2. Click the **⚙️ Settings icon** in the top-right corner
3. Review the diagnostic results:
   - ✅ Green checkmarks = Working correctly
   - ❌ Red X marks = Issue detected
   - 🔄 Spinning = Still checking

### Step 3: Check Common Issues

#### Issue: "No internet connection"
**Solution**: 
- Verify your internet is working
- Try accessing other websites
- Restart your router if needed

#### Issue: "Backend not responding"
**Solution**:
- The server might be starting up (wait 1-2 minutes)
- Check if Supabase project is paused
- Contact administrator

#### Issue: "LocalStorage not available"
**Solution**:
- Disable Private/Incognito browsing mode
- Allow cookies and site data
- Check browser privacy settings

#### Issue: "No admin account"
**Solution**:
- Click **"Setup Admin Account"** on login page
- Create the first admin user
- This is required for initial setup

### Step 4: Try Different Browser
If the issue persists, try:
- Google Chrome
- Mozilla Firefox
- Microsoft Edge
- Safari (Mac)

### Step 5: Clear Browser Data
1. Open browser settings
2. Find "Clear browsing data" or "Clear cache"
3. Select:
   - ✅ Cached images and files
   - ✅ Cookies and site data
4. Choose "All time" and clear
5. Refresh the page

### Step 6: Check Browser Console (Advanced)
1. Press `F12` to open Developer Tools
2. Click the **Console** tab
3. Look for red error messages
4. Take a screenshot to share with support

## For Administrators

### Backend Health Check
```bash
# Test if backend is responding
curl https://hgaplwjyjaqrxxzgjujn.supabase.co/functions/v1/make-server-86ad68cb/health

# Expected response:
{"status":"ok"}
```

### Check Supabase Dashboard
1. Login to [Supabase Dashboard](https://supabase.com/dashboard)
2. Select your project
3. Verify:
   - Project status: ✅ Active (not paused)
   - Edge Functions: ✅ Deployed
   - Database: ✅ Online

### View Error Logs
1. Supabase Dashboard → Edge Functions
2. Click "make-server" function
3. View logs tab
4. Look for recent errors

### Common Backend Issues
- **503 Error**: Backend starting up or overloaded
- **401 Error**: Authentication configuration issue
- **CORS Error**: Cross-origin request blocked
- **Timeout**: Backend not responding (check if paused)

## Prevention Tips

### For Users:
- Use a modern browser (updated in last 6 months)
- Keep browser cache under control
- Allow cookies for this site
- Use stable internet connection

### For Administrators:
- Keep Supabase project active (not paused)
- Monitor Edge Function logs regularly
- Set up uptime monitoring
- Keep backup admin credentials

## Still Having Issues?

### Information to Collect:
1. Browser name and version
2. Operating system
3. Screenshot of diagnostic results
4. Console errors (if any)
5. What page you're trying to access
6. When the issue started

### Contact Support With:
- Diagnostic results screenshot
- Browser console errors
- Steps you've already tried
- Any error messages you see

## System Requirements

### Minimum Requirements:
- **Browser**: Chrome 90+, Firefox 88+, Safari 14+, Edge 90+
- **Internet**: Stable connection, 1 Mbps minimum
- **Storage**: Cookies and LocalStorage enabled
- **JavaScript**: Must be enabled

### Recommended:
- **Browser**: Latest version of Chrome or Firefox
- **Internet**: Broadband connection, 5+ Mbps
- **Device**: Desktop or modern mobile device
- **RAM**: 4GB+ available

## Error Boundary

If you see the "Something went wrong" error page:
1. Note the error message shown
2. Click **"Refresh Page"** button
3. If it persists, try steps above
4. Contact administrator with error details

## Connection Status

Watch for the yellow banner at the top:
- **"No internet connection"**: Check your internet
- **"Unable to connect to server"**: Backend issue

Click **"Dismiss"** to hide the banner temporarily.

---

**Need more help?** Run diagnostics from the login page (⚙️ icon) for detailed system status.
