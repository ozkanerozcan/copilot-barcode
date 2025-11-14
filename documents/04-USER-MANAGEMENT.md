# User Management System - Complete Documentation

## 👥 Overview

The User Management System allows administrators to manage user accounts. Administrators can view, edit, activate/deactivate, and delete users. User creation is handled through a separate registration system where users self-register and administrators approve them by activating their accounts.

**Important Changes:**
- ❌ Admin user creation removed
- ✅ User registration page added (`/register`)
- ✅ Account activation/deactivation by admin
- ✅ New users are inactive by default

## 🎯 Features

### Admin Capabilities
- ✅ **View** all users with details
- ✅ **Update** user information and roles
- ✅ **Activate/Deactivate** user accounts
- ✅ **Delete** users from system
- ✅ **Assign** stations to operators
- ✅ **Manage** admin privileges
- ❌ **Cannot** create users (use registration page)

### Operator Capabilities
- ✅ **View** own profile
- ✅ **Update** own name only
- ❌ **Cannot** create users
- ❌ **Cannot** change own role
- ❌ **Cannot** delete accounts

### User Registration
- ✅ **Self-registration** at `/register` page
- ✅ **Inactive by default** - requires admin activation
- ✅ **Admin approval** workflow

## 📁 File Location

```
src/pages/Users.jsx - Main user management component
```

## 🏗️ Component Structure

### State Management

```javascript
const [users, setUsers] = useState([])           // All users list
const [stations, setStations] = useState([])     // All stations list
const [loading, setLoading] = useState(true)     // Loading state
const [showModal, setShowModal] = useState(false) // Modal visibility
const [editingUser, setEditingUser] = useState(null) // User being edited
const [formData, setFormData] = useState({       // Form data
  username: '',
  full_name: '',
  station: '',
  is_admin: false,
  is_active: false  // NEW: Active status
})
```

### UI Components

```
Users Page
├── Header
│   └── Title: "User Management"
├── Stats Cards
│   ├── Total Users
│   ├── Admins
│   ├── Operators
│   ├── Active Users (NEW)
│   └── Inactive Users (NEW)
├── Users Table
│   ├── Headers: Username, Full Name, Station, Role, Status (NEW), Actions
│   └── Rows: User data with Edit/Delete buttons
└── Modal (Edit Only)
    ├── Form Fields
    │   ├── Username (readonly)
    │   ├── Full Name
    │   ├── Station (dropdown)
    │   ├── Is Admin (checkbox)
    │   └── Is Active (checkbox) (NEW)
    └── Actions
        ├── Cancel Button
        └── Save Button
```

## 🔧 CRUD Operations

### 1. Create User (Removed)

**Note:** User creation by admin has been removed. Users must register through the `/register` page. See `REGISTRATION-SYSTEM.md` for details.

**Why removed:**
- Better security (admin approval workflow)
- Prevents accidental account creation
- Self-service registration for users
- Clear separation of concerns

### 2. Read (List) Users

**Process:**
1. Component mounts
2. Fetch all users with stations
3. Display in table format
4. Show loading spinner while fetching

**Code:**
```javascript
const fetchUsers = async () => {
  try {
    const { data, error } = await supabase
      .from('user_profiles')
      .select('*, stations(name)')  // Join with stations table
      .order('created_at', { ascending: false })

    if (error) throw error
    setUsers(data || [])
  } catch (error) {
    console.error('Error fetching users:', error)
  } finally {
    setLoading(false)
  }
}
```

**Returned Data Structure:**
```javascript
[
  {
    id: 'uuid',
    username: 'admin',
    full_name: 'Admin User',
    station: 'station-uuid' | null,
    is_admin: true,
    created_at: '2025-01-01T00:00:00Z',
    updated_at: '2025-01-01T00:00:00Z',
    stations: {
      name: 'Station A'
    } | null
  },
  // ... more users
]
```

**Display:**
| Username | Full Name | Role | Station | Status | Actions |
|----------|-----------|------|---------|--------|---------|
| admin | Admin User | Admin | - | ✓ Active | Edit Delete |
| john | John Doe | Operator | Station A | ✓ Active | Edit Delete |
| jane | Jane Smith | Operator | Station B | ✗ Inactive | Edit Delete |

### 3. Update User

**Process:**
1. Admin clicks "Edit" button on user row
2. Modal opens with user data pre-filled
3. Username field is read-only (cannot change)
4. Admin modifies fields
5. System updates user profile
6. Modal closes and list refreshes

**Code:**
```javascript
const updateUser = async () => {
  // Update user profile (username cannot change)
  const { error } = await supabase
    .from('user_profiles')
    .update({
      full_name: formData.full_name,
      station: formData.station || null,
      is_admin: formData.is_admin,
      is_active: formData.is_active  // NEW
    })
    .eq('id', editingUser.id)

  if (error) throw error
}
```

**Editable Fields:**
- ✅ Full Name
- ✅ Station
- ✅ Is Admin
- ✅ Is Active (NEW)
- ❌ Username (immutable)
- ❌ Password (use password reset feature)

**Why Username is Immutable:**
1. Username is used in email (`username@domain.com`)
2. Changing email requires Supabase admin operation
3. Would require complex migration of related data
4. Better UX to keep username stable

**Why No Password Update:**
- Password updates should be done via separate secure flow
- Requires current password verification
- Should send confirmation email
- Future enhancement: Password reset feature

### 4. Delete User

**Process:**
1. Admin clicks "Delete" button
2. Confirmation dialog appears
3. Admin confirms deletion
4. System deletes user profile
5. Cascade deletes auth user
6. List refreshes

**Code:**
```javascript
const deleteUser = async (userId) => {
  if (!window.confirm(t('users.confirmDelete'))) {
    return
  }

  try {
    // Delete user profile (CASCADE deletes auth user)
    const { error } = await supabase
      .from('user_profiles')
      .delete()
      .eq('id', userId)

    if (error) throw error

    // Refresh user list
    fetchUsers()
  } catch (error) {
    console.error('Error deleting user:', error)
    alert('Failed to delete user')
  }
}
```

**Cascade Deletion:**
```sql
-- Database foreign key definition
FOREIGN KEY (id) REFERENCES auth.users(id) ON DELETE CASCADE
```

**Deletion Flow:**
1. Delete from `user_profiles` table
2. Automatically deletes from `auth.users` (CASCADE)
3. Supabase revokes all tokens
4. User cannot login anymore

**Protected Deletion:**
- ❌ Cannot delete own account (prevents lockout)
- ❌ Cannot delete if user has active sessions (future)
- ❌ Cannot delete if user has related data (future)

## 🎨 UI/UX Features

### Modal Design

**Create Mode:**
```
┌─────────────────────────────┐
│ Create New User         [X] │
├─────────────────────────────┤
│ Username *                  │
│ [_________________]         │
│                             │
│ Password *                  │
│ [_________________]         │
│                             │
│ Full Name *                 │
│ [_________________]         │
│                             │
│ Station                     │
│ [Select Station ▼]          │
│                             │
│ ☐ Admin User                │
│                             │
│         [Cancel]  [Create]  │
└─────────────────────────────┘
```

**Edit Mode:**
```
┌─────────────────────────────┐
│ Edit User               [X] │
├─────────────────────────────┤
│ Username                    │
│ [admin] (read-only)         │
│                             │
│ Full Name *                 │
│ [Admin User______]          │
│                             │
│ Station                     │
│ [Station A ▼]               │
│                             │
│ ☑ Admin User                │
│                             │
│         [Cancel]  [Update]  │
└─────────────────────────────┘
```

### Table Features

**Columns:**
1. Username - Bold text, primary identifier
2. Full Name - Regular text
3. Role - Badge (Admin=blue, Operator=gray)
4. Station - Station name or "-" if not assigned
5. Actions - Edit and Delete buttons

**Row Highlighting:**
- Hover effect for better UX
- Own user row slightly different color
- Admin users with subtle indicator

**Responsive Design:**
- Desktop: Full table view
- Tablet: Scrollable table
- Mobile: Card layout (future)

### Loading States

**Initial Load:**
```
┌─────────────────────────────┐
│ User Management             │
├─────────────────────────────┤
│                             │
│      Loading users...       │
│      [Spinner]              │
│                             │
└─────────────────────────────┘
```

**Saving:**
- Button shows spinner
- Form fields disabled
- Cannot close modal

**Empty State:**
```
┌─────────────────────────────┐
│ User Management  [New User] │
├─────────────────────────────┤
│                             │
│      No users found         │
│                             │
│      Click "New User" to    │
│      add the first user     │
│                             │
└─────────────────────────────┘
```

## 🔒 Security & Permissions

### Admin-Only Access

**Route Protection:**
```javascript
<Route path="/users" element={
  <ProtectedRoute requireAdmin={true}>
    <Layout>
      <Users />
    </Layout>
  </ProtectedRoute>
} />
```

**Component-Level Check:**
```javascript
const { profile } = useAuth()

if (!profile?.is_admin) {
  return <Navigate to="/" replace />
}
```

### RLS Enforcement

**Database Level:**
- Only admins can INSERT users
- Only admins can UPDATE other users
- Only admins can DELETE users
- Users can view own profile
- Admins can view all profiles

**Client-Side Validation:**
- Forms only shown to admins
- API calls fail if not admin
- Error messages clear

### Input Validation

**Username:**
```javascript
const isValidUsername = (username) => {
  const regex = /^[a-zA-Z0-9_-]{3,50}$/
  return regex.test(username)
}
```

**Password:**
- Minimum 6 characters (Supabase default)
- Can be increased via Supabase settings
- Future: Password strength indicator

**Full Name:**
- Required field
- Max 255 characters
- No special validation

**Station:**
- Optional
- Must be valid station ID
- Dropdown prevents invalid input

## 📊 Data Flow

### Create User Flow

```
Admin Action
    ↓
Open Modal
    ↓
Fill Form
    ↓
Submit
    ↓
Validate Input
    ↓
Convert Username → Email
    ↓
Create Auth User (Supabase)
    ↓
Create Profile (Database)
    ↓
Close Modal
    ↓
Refresh List
    ↓
Show Success Message
```

### Update User Flow

```
Admin Action
    ↓
Click Edit Button
    ↓
Open Modal with Data
    ↓
Modify Fields
    ↓
Submit
    ↓
Validate Input
    ↓
Update Profile (Database)
    ↓
Close Modal
    ↓
Refresh List
    ↓
Show Success Message
```

### Delete User Flow

```
Admin Action
    ↓
Click Delete Button
    ↓
Confirm Dialog
    ↓
User Confirms
    ↓
Delete Profile (Database)
    ↓
Cascade Delete Auth User
    ↓
Refresh List
    ↓
Show Success Message
```

## 🐛 Error Scenarios

### 1. Duplicate Username

**Error:**
```
Error: Username already exists
Code: 23505 (unique_violation)
```

**Handling:**
```javascript
try {
  await createUser()
} catch (error) {
  if (error.code === '23505') {
    alert('Username already exists. Please choose another.')
  }
}
```

### 2. Permission Denied

**Error:**
```
Error: Permission denied
Code: 42501 (insufficient_privilege)
```

**Handling:**
- Should not happen if route protection works
- Sign out and redirect to login
- Log error for monitoring

### 3. Network Error

**Error:**
```
Error: Failed to fetch
```

**Handling:**
```javascript
try {
  await createUser()
} catch (error) {
  alert('Network error. Please check your connection.')
}
```

### 4. Validation Error

**Error:**
- Username too short
- Invalid characters
- Missing required fields

**Handling:**
- Show error below field
- Prevent form submission
- Clear on field change

## 🚀 Future Enhancements

### Planned Features

1. **Bulk Operations**
   - Select multiple users
   - Bulk delete
   - Bulk station assignment
   - Export to CSV

2. **Advanced Search**
   - Search by username
   - Search by name
   - Filter by role
   - Filter by station

3. **Sorting & Pagination**
   - Sort by any column
   - Ascending/descending
   - Paginate large lists
   - Configurable page size

4. **Password Management**
   - Reset password
   - Force password change
   - Password expiry
   - Password history

5. **User Import**
   - CSV import
   - Validation
   - Preview before import
   - Error reporting

6. **Activity Log**
   - Who created user
   - Last login time
   - Last activity
   - Login history

7. **Profile Pictures**
   - Upload avatar
   - Resize/crop
   - Default avatars
   - Storage in Supabase

---

**Last Updated:** 2025-11-05
