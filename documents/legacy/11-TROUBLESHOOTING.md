# Troubleshooting Guide

## 🐛 Common Issues & Solutions

### Authentication Issues

#### Issue: Loading Screen Stuck

**Symptom:** Page refresh shows "Loading..." forever

**Cause:**
- `getSession()` promise not resolving
- Auth event not firing
- Profile fetch timeout

**Solution:**
✅ **Already fixed!** See `LOADING_FIX.md` for details

**If issue persists:**
1. Clear browser localStorage
2. Hard refresh (Ctrl + Shift + R)
3. Check console for errors
4. Verify Supabase is running

#### Issue: Login Fails with "Invalid Credentials"

**Possible Causes:**
1. Wrong username/password
2. User doesn't exist
3. Email domain mismatch
4. Network error

**Solutions:**
```javascript
// Check username format
console.log(usernameToEmail('admin', getEmailDomain()))
// Should be: admin@barcodetracking.com

// Verify in Supabase dashboard
// Auth → Users → Check if user exists

// Check network tab
// Look for failed API requests
```

#### Issue: "Infinite Recursion in RLS Policy"

**Symptom:** Error code 42P17

**Cause:** RLS policy references itself

**Solution:**
Run `database/fix_rls_policies.sql` in Supabase SQL Editor

Or manually fix:
```sql
-- Check current policies
SELECT * FROM pg_policies WHERE tablename = 'user_profiles';

-- Drop problematic policy
DROP POLICY IF EXISTS "policy_name" ON user_profiles;

-- Recreate correctly (see schema.sql)
```

#### Issue: Token Expired

**Symptom:** User logged out unexpectedly

**Solutions:**
1. **Automatic refresh failed:**
   - Check browser console
   - Verify refresh token in localStorage

2. **Session expired (7 days):**
   - User needs to login again
   - Extend session in Supabase settings

3. **Clear storage:**
   - localStorage might be corrupted
   ```javascript
   localStorage.clear()
   location.reload()
   ```

### Database Issues

#### Issue: RLS Permission Denied

**Symptom:** Error code 42501

**Cause:** User doesn't have permission to perform operation

**Solutions:**
1. **Check user role:**
   ```sql
   SELECT is_admin FROM user_profiles WHERE id = auth.uid();
   ```

2. **Verify RLS policies:**
   ```sql
   SELECT * FROM pg_policies WHERE tablename = 'user_profiles';
   ```

3. **Test query manually:**
   ```sql
   -- Run in Supabase SQL Editor
   SELECT * FROM user_profiles WHERE id = '<user-id>';
   ```

#### Issue: Unique Constraint Violation

**Symptom:** Error code 23505

**Cause:** Trying to insert duplicate value in unique column

**Solutions:**
```javascript
// Check for existing username
const { data: existing } = await supabase
  .from('user_profiles')
  .select('username')
  .eq('username', username)
  .single()

if (existing) {
  alert('Username already exists')
  return
}
```

#### Issue: Foreign Key Violation

**Symptom:** Error code 23503

**Cause:** Referencing non-existent record

**Solutions:**
```javascript
// Verify station exists before assigning
const { data: station } = await supabase
  .from('stations')
  .select('id')
  .eq('id', stationId)
  .single()

if (!station) {
  alert('Station not found')
  return
}
```

### UI/Display Issues

#### Issue: Dark Mode Not Working

**Solutions:**
1. **Check theme attribute:**
   ```javascript
   console.log(document.documentElement.getAttribute('data-theme'))
   // Should be 'light' or 'dark'
   ```

2. **Check localStorage:**
   ```javascript
   console.log(localStorage.getItem('theme'))
   ```

3. **Force set theme:**
   ```javascript
   document.documentElement.setAttribute('data-theme', 'dark')
   localStorage.setItem('theme', 'dark')
   ```

#### Issue: Translations Not Showing

**Solutions:**
1. **Check language:**
   ```javascript
   console.log(i18n.language)
   ```

2. **Check translation key:**
   ```javascript
   console.log(i18n.exists('key'))
   ```

3. **Reload translations:**
   ```javascript
   i18n.reloadResources()
   ```

#### Issue: Styles Not Applying

**Solutions:**
1. **Check CSS specificity:**
   - More specific selector wins
   - Use browser DevTools

2. **Check CSS variables:**
   ```javascript
   const styles = getComputedStyle(document.documentElement)
   console.log(styles.getPropertyValue('--primary'))
   ```

3. **Hard refresh:**
   - Ctrl + Shift + R
   - Clears cached CSS

### Build Issues

#### Issue: Build Fails

**Symptom:** `npm run build` errors

**Common Causes:**
1. **Missing environment variables:**
   ```bash
   # Create .env.production
   VITE_SUPABASE_URL=...
   VITE_SUPABASE_ANON_KEY=...
   ```

2. **Syntax errors:**
   - Check console output
   - Fix JavaScript errors

3. **Missing dependencies:**
   ```bash
   npm install
   ```

4. **Out of memory:**
   ```bash
   NODE_OPTIONS=--max_old_space_size=4096 npm run build
   ```

#### Issue: Module Not Found

**Solutions:**
```bash
# Clear node_modules
rm -rf node_modules
rm package-lock.json

# Reinstall
npm install

# Or
npm ci  # Clean install from lock file
```

### Development Server Issues

#### Issue: Port Already in Use

**Solutions:**
```bash
# Kill process on port
npx kill-port 5173

# Or use different port
npm run dev -- --port 3000
```

#### Issue: HMR Not Working

**Solutions:**
1. **Restart dev server:**
   ```bash
   # Ctrl + C to stop
   npm run dev
   ```

2. **Check file watcher limit (Linux):**
   ```bash
   echo fs.inotify.max_user_watches=524288 | sudo tee -a /etc/sysctl.conf
   sudo sysctl -p
   ```

3. **Hard refresh browser:**
   - Ctrl + Shift + R

### Network/API Issues

#### Issue: Supabase Connection Failed

**Solutions:**
1. **Check Supabase status:**
   - Visit status.supabase.com

2. **Verify environment variables:**
   ```javascript
   console.log(import.meta.env.VITE_SUPABASE_URL)
   console.log(import.meta.env.VITE_SUPABASE_ANON_KEY)
   ```

3. **Test connection:**
   ```javascript
   const { data, error } = await supabase
     .from('user_profiles')
     .select('count')
   
   console.log('Connection:', error ? 'Failed' : 'Success')
   ```

#### Issue: CORS Error

**Symptom:** "Access-Control-Allow-Origin" error

**Solutions:**
1. **Check Supabase URL in .env**
2. **Add allowed origin in Supabase:**
   - Project Settings → API
   - Add your domain to allowed origins

## 🔍 Debugging Tools

### Browser Console

```javascript
// Log all Supabase requests
const originalFetch = window.fetch
window.fetch = function(...args) {
  console.log('Fetch:', args)
  return originalFetch.apply(this, args)
}

// Log all state changes
const originalSetState = React.Component.prototype.setState
React.Component.prototype.setState = function(state) {
  console.log('State change:', state)
  return originalSetState.apply(this, arguments)
}
```

### React DevTools

**Install:** Browser extension

**Usage:**
- Inspect component tree
- View props/state
- Track renders
- Profile performance

### Network Tab

**What to check:**
- Request URL
- Request method
- Request headers
- Request payload
- Response status
- Response data

### Supabase Logs

**Access:** Supabase Dashboard → Logs

**Types:**
- Auth logs
- API logs
- Database logs
- Real-time logs

## 📊 Performance Issues

### Issue: Slow Page Load

**Solutions:**
1. **Check bundle size:**
   ```bash
   npm run build
   # Check dist/ folder size
   ```

2. **Analyze bundle:**
   ```bash
   npm install -D rollup-plugin-visualizer
   # Add to vite.config.js
   ```

3. **Lazy load components:**
   ```javascript
   const Users = lazy(() => import('./pages/Users'))
   ```

### Issue: Slow Database Queries

**Solutions:**
1. **Add indexes:**
   ```sql
   CREATE INDEX idx_username ON user_profiles(username);
   ```

2. **Limit results:**
   ```javascript
   .select('*')
   .limit(100)
   ```

3. **Optimize joins:**
   ```javascript
   // Only select needed columns
   .select('id, username, stations(name)')
   ```

## 🆘 Emergency Fixes

### Quick Fixes

**Clear Everything:**
```javascript
// Clear all browser data
localStorage.clear()
sessionStorage.clear()
location.reload()
```

**Reset Database (Development Only!):**
```sql
-- ⚠️ DANGER: Deletes all data!
DELETE FROM user_profiles;
DELETE FROM stations;
-- Recreate admin user manually
```

**Factory Reset:**
```bash
# Delete everything
rm -rf node_modules dist
rm package-lock.json

# Fresh install
npm install
npm run dev
```

### Getting Help

**1. Check Documentation:**
- Read relevant docs in `documents/` folder
- Check `LOADING_FIX.md` for auth issues

**2. Check Console:**
- Browser console errors
- Network tab failures
- React errors

**3. Check Supabase:**
- Supabase logs
- Database queries
- RLS policies

**4. Search Issues:**
- Google error message
- Check GitHub issues
- Stack Overflow

**5. Create Issue:**
- Describe problem
- Steps to reproduce
- Expected vs actual behavior
- Console errors
- Browser/OS info

## 📝 Diagnostic Checklist

When troubleshooting, check:

- [ ] Browser console (errors/warnings)
- [ ] Network tab (failed requests)
- [ ] localStorage (corrupted data)
- [ ] Supabase status (down?)
- [ ] Environment variables (correct?)
- [ ] Database policies (RLS)
- [ ] Node version (18+)
- [ ] Dependencies installed
- [ ] Latest code pulled
- [ ] Different browser works?
- [ ] Incognito mode works?
- [ ] Hard refresh tried?

---

**Last Updated:** 2025-11-05
