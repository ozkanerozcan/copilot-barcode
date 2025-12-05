# Troubleshooting Guide - Admin User Creation Issues

## Issue: "Creating account..." gets stuck, no console errors

### Symptoms
- User creation form shows "creating account..." loading state
- No errors appear in console
- Process never completes
- Admin stays logged in (good) but user creation fails

### Debugging Steps

#### 1. Check Console Logs
Open browser developer console and look for:
- 🔐 AdminUserService: Starting user creation
- 🔑 Checking admin permissions...
- ✅ Admin permissions verified
- ⚙️ Admin API configured
- 📝 Validating user data...
- ✅ User data validated: {...}
- 📧 Email generated: user@domain.com
- 🚀 Calling admin API...
- 📊 Admin API result: {...}

**If you don't see all these logs**, the process is stopping early.

#### 2. Check Service Role Key
Ensure your `.env` file contains:
```env
VITE_SUPABASE_SERVICE_ROLE_KEY=your_actual_service_role_key_here
```

**How to verify:**
1. Open browser console
2. Run: `window.testAdminUserCreation()`
3. Look for: "✅ Admin service configured"

#### 3. Check Network Requests
Open Network tab in DevTools:
1. Start user creation
2. Look for requests to `supabasekong-xsks8004gk48gs4owkcgw4s4.ozkanerozcan.com`
3. Check if auth requests are being made
4. Check response status codes

#### 4. Test Admin API Directly
Run this in console:
```javascript
// Test admin API directly
const { adminApi } = await import('./src/config/supabaseAdmin.js')

adminApi.createUser({
  email: 'test@barcodetracking.com',
  username: 'testuser',
  full_name: 'Test User',
  password: 'password123',
  role: 'operator',
  station_ids: []
}).then(result => {
  console.log('Direct API test result:', result)
}).catch(error => {
  console.error('Direct API test error:', error)
})
```

### Common Issues & Solutions

#### Issue 1: Service Role Key Invalid
**Symptoms**: 401/403 errors, "Invalid API key"
**Solution**: 
1. Get correct service role key from Supabase dashboard
2. Update `.env` file
3. Restart development server

#### Issue 2: RLS Policies Blocking
**Symptoms**: 403 errors, "You do not have permission"
**Solution**: 
1. Check RLS policies allow admin operations
2. Ensure service role key bypasses RLS
3. Run database setup scripts if needed

#### Issue 3: Network/Connection Issues
**Symptoms**: Timeout errors, network errors
**Solution**:
1. Check internet connection
2. Verify Supabase URL is correct
3. Check CORS settings

#### Issue 4: Browser Cache Issues
**Symptoms**: Old code running, stale data
**Solution**:
1. Clear browser cache
2. Hard refresh: Ctrl+Shift+R
3. Restart development server

### Advanced Debugging

#### Enable Debug Mode
Add to browser console:
```javascript
localStorage.setItem('debug', 'true')
```

#### Check Admin Client Configuration
```javascript
const { adminUserService } = await import('./src/services/adminUserService.js')
console.log('Service status:', adminUserService.getServiceStatus())
```

#### Monitor All API Calls
Add this to console to see all API calls:
```javascript
// Monitor fetch calls
const originalFetch = window.fetch
window.fetch = function(...args) {
  console.log('🌐 API Call:', args[0], args[1])
  return originalFetch.apply(this, args)
}
```

### If Issue Persists

1. **Check Supabase Dashboard**:
   - Verify service role key is active
   - Check database schema
   - Review RLS policies

2. **Test with Different User**:
   - Try creating user as different admin
   - Check if it's user-specific

3. **Database Verification**:
   ```sql
   -- Check if trigger exists
   SELECT * FROM pg_trigger WHERE tgname = 'handle_new_user';
   
   -- Check if tables exist
   SELECT table_name FROM information_schema.tables 
   WHERE table_schema = 'public' 
   AND table_name IN ('user_profiles', 'user_stations');
   ```

4. **Environment Reset**:
   ```bash
   # Clear node modules
   rm -rf node_modules
   
   # Clear package-lock
   rm package-lock.json
   
   # Reinstall
   npm install
   ```

### Contact Support

If none of these solutions work, provide:
1. Full console logs (all 🔐, 🔑, ✅, ❌ messages)
2. Network tab screenshots
3. Your `.env` file contents (hide the key)
4. Browser and OS version

---

**Expected Working Behavior**:
- Console shows all debug logs
- Admin API completes successfully
- New user appears in users list
- Admin stays logged in throughout process