# Admin User Creation Workflow Guide

## 🎯 Complete Workflow

### Step 1: Create New User (Admin)
1. **Admin logs in** to the system
2. **Navigate to Users page** → Click "Create New User"
3. **Fill user creation form**:
   - Username (3-50 characters, alphanumeric + underscore/hyphen)
   - Password (minimum 6 characters)
   - Full Name
   - Role (operator, supervisor, or admin)
   - Station assignments (for operators)
   - **is_active: false** (new users are inactive by default)
4. **Click "Create User"** → User created successfully
5. **Admin stays logged in** ✅ (no session switching)

### Step 2: Edit New User (Admin)
1. **Navigate to Users page** → Click edit on any user
2. **Modify user details**:
   - Change role if needed
   - **Assign stations** (for operators)
   - **Set is_active: true** (activate user account)
3. **Click "Save"** → User updated successfully
4. **User can now log in** with their credentials

## 🔧 Technical Implementation

### User Creation Process
```javascript
// 1. Create auth user (service role key)
const { data: authData } = await supabaseAdmin.auth.admin.createUser({
  email: 'user@domain.com',
  password: 'password123',
  user_metadata: { username, full_name, role }
})

// 2. Check if profile exists (trigger creates it)
const { data: profileData } = await supabaseAdmin
  .from('user_profiles')
  .select('id, username, full_name, role, is_active')
  .eq('id', authData.user.id)

// 3. Set user as inactive (if profile exists)
await supabaseAdmin
  .from('user_profiles')
  .update({ is_active: false })
  .eq('id', authData.user.id)

// 4. Assign stations
await supabaseAdmin
  .from('user_stations')
  .insert(stationAssignments)
```

### User Activation Process
```javascript
// Admin edits user and sets is_active: true
await supabaseAdmin
  .from('user_profiles')
  .update({ is_active: true })
  .eq('id', userId)
```

## 📋 Default States

| Field | New User | Edited User |
|--------|----------|------------|
| Role | operator | operator/supervisor/admin |
| is_active | false (inactive) | true (active) |
| Stations | None | Assigned by admin |

## 🔍 Security Features

- **Admin Authentication**: Only admin/supervisor roles can create users
- **Service Role Key**: Bypasses RLS policies for admin operations
- **Input Validation**: Username format, password strength, required fields
- **Permission Checks**: Verify admin privileges before operations
- **Error Handling**: User-friendly messages with detailed logging

## 🎨 UI Components

### User Creation Form
- Username input with validation
- Password and confirm password fields
- Full name input
- Role selection dropdown
- Station assignment checkboxes (for operators)
- Create/Cancel buttons

### User Edit Form
- Username (read-only)
- Full name (editable)
- Role selection (admin only can create admins)
- Station assignment (operators only)
- Active/Inactive toggle
- Save/Cancel buttons

## 📊 Database Schema

```sql
-- Users table
CREATE TABLE user_profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id),
  username TEXT UNIQUE NOT NULL,
  full_name TEXT,
  role TEXT DEFAULT 'operator',
  is_active BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Station assignments
CREATE TABLE user_stations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES user_profiles(id) ON DELETE CASCADE,
  station_id UUID REFERENCES stations(id) ON DELETE CASCADE,
  UNIQUE(user_id, station_id)
);
```

## 🔄 Expected Console Logs

### Successful User Creation
```
🔐 AdminUserService: Starting user creation
🔑 Checking admin permissions...
✅ Admin permissions verified
⚙️ Admin API configured
📝 Validating user data...
✅ User data validated: {...}
📧 Email generated: user@domain.com
🚀 Calling admin API...
📧 Step 1: Creating auth user...
✅ Auth user created successfully: user-id
👤 Step 2: Checking if profile exists...
✅ Profile created by trigger: {...}
✅ Profile exists, skipping manual creation
🏢 Step 3: Assigning stations...
✅ Stations assigned successfully: [...]
🎉 User creation completed successfully
```

### Successful User Edit
```
🔐 AdminUserService: Starting user update
🔑 Checking admin permissions...
✅ Admin permissions verified
⚙️ Admin API configured
📝 Validating user data...
✅ User data validated: {...}
🚀 Calling admin API...
✅ User updated successfully
```

## 🚨 Error Scenarios

### Permission Denied
```
❌ Admin API failed: You do not have permission to update this user
```
**Solution**: Check user role, ensure admin/supervisor

### Duplicate Username
```
❌ Admin API failed: Username already exists
```
**Solution**: Choose different username

### Network Error
```
❌ Admin API failed: Network request failed
```
**Solution**: Check internet connection, Supabase URL

## 🎯 Success Criteria

✅ **User Created**: New user appears in users list  
✅ **Admin Stays Logged In**: No session switching  
✅ **User Can Be Activated**: Admin can edit and activate  
✅ **Stations Assigned**: Operators get station access  
✅ **Error Handling**: Clear user-friendly messages  
✅ **Security Maintained**: All operations properly authorized  

---

This workflow ensures that:
1. **Admins never lose their session** when creating users
2. **New users start inactive** for security
3. **Admins control activation** of user accounts
4. **Station access** is properly managed per role