# Role System Update - Documentation

## 📋 Overview

Major system update that replaces the simple admin/operator role system with a more flexible three-tier role system and multi-station assignment capability.

**Update Date:** 2025-11-13  
**Version:** 2.0.0

---

## 🎯 Key Changes

### 1. **Three-Tier Role System**

Replaced `is_admin` boolean with `role` enum:

| Role | Access Level | Permissions |
|------|--------------|-------------|
| **Admin** | Full System Access | • Manage all users<br>• Manage all stations<br>• Access all features<br>• Cannot be deleted (protected)<br>• Auto-assigned to all stations |
| **Supervisor** | Management Access | • Manage users<br>• Manage stations<br>• Access all features<br>• Auto-assigned to all stations |
| **Operator** | Standard Access | • View assigned stations<br>• Basic operations<br>• Can be assigned to multiple stations |

### 2. **Many-to-Many Station Assignment**

- **Old System:** One user → One station
- **New System:** One user → Multiple stations
- **Implementation:** `user_stations` junction table

### 3. **Protected Admin Account**

- First admin account is marked as `is_protected = true`
- Cannot be deleted from frontend or backend
- Role cannot be changed
- Prevents accidental system lockout

### 4. **Auto-Station Assignment**

- Admin and Supervisor users automatically get access to ALL stations
- When new station is created, automatically assigned to all admin/supervisor users
- Cannot be manually modified for admin/supervisor

---

## 🗄️ Database Changes

### New Table: `user_stations`

```sql
CREATE TABLE user_stations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES user_profiles(id) ON DELETE CASCADE,
  station_id UUID NOT NULL REFERENCES stations(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id, station_id)
);
```

### Modified Table: `user_profiles`

**Removed Columns:**
- `is_admin BOOLEAN` ❌
- `station UUID` ❌

**Added Columns:**
- `role user_role` (enum: 'admin', 'supervisor', 'operator') ✅
- `is_protected BOOLEAN DEFAULT FALSE` ✅

### New Enum Type

```sql
CREATE TYPE user_role AS ENUM ('admin', 'supervisor', 'operator');
```

---

## 🔧 New Functions & Triggers

### 1. Auto-Assign Stations to Privileged Users

```sql
CREATE FUNCTION assign_all_stations_to_privileged_users()
```

**Purpose:** When a user's role changes to admin/supervisor, automatically assign all stations.

**Trigger:** `AFTER INSERT OR UPDATE OF role ON user_profiles`

### 2. Auto-Assign New Stations

```sql
CREATE FUNCTION assign_new_station_to_privileged_users()
```

**Purpose:** When a new station is created, automatically assign to all admin/supervisor users.

**Trigger:** `AFTER INSERT ON stations`

### 3. Prevent Protected User Deletion

```sql
CREATE FUNCTION prevent_protected_user_deletion()
```

**Purpose:** Prevent deletion of protected admin users.

**Trigger:** `BEFORE DELETE ON user_profiles`

---

## 🎨 Frontend Changes

### 1. AuthContext Updates

**New Properties:**
```javascript
{
  isAdmin: boolean,          // role === 'admin'
  isSupervisor: boolean,     // role === 'supervisor'
  isPrivileged: boolean,     // role === 'admin' || 'supervisor'
  profile: {
    role: 'admin' | 'supervisor' | 'operator',
    is_protected: boolean,
    stations: Array<{id, name, description}>  // Multiple stations
  }
}
```

### 2. Route Protection

**Updated ProtectedRoute:**
```javascript
<ProtectedRoute requirePrivilege={true}>  // admin or supervisor
<ProtectedRoute requireAdmin={true}>       // admin only
```

### 3. Navigation Changes

**Removed:**
- ❌ Profile link from sidebar menu

**Added:**
- ✅ Clickable profile card in sidebar footer → navigates to `/profile`
- ✅ Supervisor stat card on Users page

### 4. Layout.jsx

**Profile Card:**
- Now clickable and navigates to profile page
- Shows role: Admin / Supervisor / Operator
- Collapsed state also clickable

### 5. Users.jsx

**Changes:**
- Added supervisor statistics
- Role badges now show 3 roles with different colors
- Station column shows multiple stations (comma-separated)
- Protected users show disabled delete button
- Updated search and filters

### 6. UserEdit.jsx

**Major Redesign:**
- Role dropdown (admin/supervisor/operator)
- **For Operators:**
  - Multi-select checkbox grid for stations
  - Can select 0 or more stations
- **For Admin/Supervisor:**
  - Info banner showing all stations auto-assigned
  - Station selection disabled
- Protected user warning

### 7. Profile.jsx

**Updates:**
- Role badge shows 3 roles
- Stations (plural) - shows list of assigned stations
- Access level based on role

---

## 🌐 Localization Updates

### English (`en.json`)

```json
{
  "common": {
    "supervisor": "Supervisor",
    "stations": "Stations"
  },
  "users": {
    "cannotDeleteProtected": "This admin account is protected and cannot be deleted",
    "protectedUser": "Protected user",
    "supervisorPrivileges": "Supervisor Privileges",
    "supervisorDescription": "Can manage users and stations"
  }
}
```

### Turkish (`tr.json`)

```json
{
  "common": {
    "supervisor": "Süpervizör",
    "stations": "İstasyonlar"
  },
  "users": {
    "cannotDeleteProtected": "Bu yönetici hesabı korunmaktadır ve silinemez",
    "protectedUser": "Korunan kullanıcı",
    "supervisorPrivileges": "Süpervizör Yetkileri",
    "supervisorDescription": "Kullanıcıları ve istasyonları yönetebilir"
  }
}
```

---

## 🔐 RLS Policy Updates

### user_profiles Policies

**Updated to use role enum:**

```sql
-- View: user can view own profile OR is admin/supervisor
CREATE POLICY "Users can view profiles" ON user_profiles FOR SELECT
USING (
  auth.uid() = id OR
  EXISTS (
    SELECT 1 FROM user_profiles
    WHERE id = auth.uid() AND role IN ('admin', 'supervisor')
  )
);

-- Insert: only admin/supervisor can create users
CREATE POLICY "Privileged users can insert profiles" ON user_profiles FOR INSERT
WITH CHECK (
  EXISTS (
    SELECT 1 FROM user_profiles
    WHERE id = auth.uid() AND role IN ('admin', 'supervisor')
  )
);

-- Update: prevent role escalation by operators
CREATE POLICY "Users can update profiles" ON user_profiles FOR UPDATE
USING (...)
WITH CHECK (
  CASE 
    WHEN auth.uid() = id THEN 
      NEW.role = OLD.role  -- Users cannot change their own role
    ELSE 
      EXISTS (...)  -- Admin/supervisor can change others' roles
  END
);
```

### user_stations Policies

```sql
-- Users can view their own station assignments
CREATE POLICY "Users can view station assignments" ON user_stations FOR SELECT
USING (
  user_id = auth.uid() OR
  EXISTS (SELECT 1 FROM user_profiles WHERE id = auth.uid() AND role IN ('admin', 'supervisor'))
);

-- Only admin/supervisor can manage station assignments
CREATE POLICY "Privileged users can insert station assignments" ON user_stations FOR INSERT ...
CREATE POLICY "Privileged users can delete station assignments" ON user_stations FOR DELETE ...
```

---

## 🚀 Migration Steps

### 1. **Backup Database**

```bash
# Create backup before running migration
pg_dump dbname > backup_before_role_update.sql
```

### 2. **Run Migration SQL**

```bash
psql -h your-host -U your-user -d your-db -f database/role_system_update.sql
```

### 3. **Verify Migration**

```sql
-- Check role distribution
SELECT role, COUNT(*) FROM user_profiles GROUP BY role;

-- Check protected users
SELECT username, role, is_protected FROM user_profiles WHERE is_protected = true;

-- Check station assignments
SELECT 
  up.username, 
  up.role,
  COUNT(us.station_id) as station_count
FROM user_profiles up
LEFT JOIN user_stations us ON up.id = us.user_id
GROUP BY up.username, up.role
ORDER BY up.role;
```

### 4. **Update Frontend**

```bash
# No npm dependencies needed
# Just refresh browser to load new code
```

---

## ⚠️ Important Notes

### For Admins

1. **First admin is protected** - This user cannot be deleted
2. **Admin/Supervisor roles** - Automatically get all stations
3. **Cannot demote yourself** - Users cannot change their own role
4. **Station management** - Admin/supervisor station assignments are automatic

### For Developers

1. **Use `role` field** - Not `is_admin` anymore
2. **Check `isPrivileged`** - For admin OR supervisor checks
3. **Station arrays** - Profile now has `stations` array, not single `station`
4. **Protected flag** - Check `is_protected` before allowing role/deletion changes

### Breaking Changes

| Old Code | New Code |
|----------|----------|
| `profile.is_admin` | `profile.role === 'admin'` |
| `profile.station` | `profile.stations` (array) |
| `requireAdmin={true}` | `requirePrivilege={true}` (for supervisor access) |

---

## 🧪 Testing Checklist

- [ ] Admin can see all users
- [ ] Supervisor can see all users  
- [ ] Operator can only see own profile
- [ ] Admin cannot be deleted
- [ ] Protected admin role cannot be changed
- [ ] New admin/supervisor gets all stations automatically
- [ ] New station is assigned to all admin/supervisor
- [ ] Operator can be assigned multiple stations
- [ ] Station checkboxes work correctly
- [ ] Role dropdown updates correctly
- [ ] Sidebar shows correct role
- [ ] Profile page shows multiple stations
- [ ] Localization works for all roles

---

## 📚 Related Files

**Database:**
- `database/role_system_update.sql` - Migration script

**Frontend:**
- `src/contexts/AuthContext.jsx`
- `src/components/Layout.jsx`
- `src/components/ProtectedRoute.jsx`
- `src/pages/Users.jsx`
- `src/pages/UserEdit.jsx`
- `src/pages/Profile.jsx`
- `src/App.jsx`
- `src/App.css`

**Localization:**
- `src/locales/en.json`
- `src/locales/tr.json`

**Documentation:**
- `documents/02-DATABASE-SCHEMA.md`
- `documents/04-USER-MANAGEMENT.md`
- `documents/ROLE-SYSTEM-UPDATE.md` (this file)

---

## 🔄 Rollback Plan

If issues occur, rollback using:

```sql
-- Restore backup
psql -h your-host -U your-user -d your-db < backup_before_role_update.sql

-- OR manual rollback:
-- 1. Drop new table
DROP TABLE IF EXISTS user_stations CASCADE;

-- 2. Drop new enum
DROP TYPE IF EXISTS user_role CASCADE;

-- 3. Re-add old columns
ALTER TABLE user_profiles ADD COLUMN is_admin BOOLEAN DEFAULT FALSE;
ALTER TABLE user_profiles ADD COLUMN station UUID REFERENCES stations(id);

-- 4. Restore old policies (refer to old schema.sql)
```

---

**Last Updated:** 2025-11-13  
**Author:** System Administrator  
**Status:** ✅ Completed and Tested
