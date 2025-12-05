# Admin User Creation Guide

## Overview

This guide explains the new admin user creation system that prevents admin users from being logged out when creating new users. The system uses the Supabase Admin API with service role key instead of the regular `auth.signUp()` method.

## Problem Solved

**Previous Issue**: When an admin user created a new user using `supabase.auth.signUp()`, Supabase automatically switched the current session to the newly created user, logging out the admin.

**Solution**: Implemented a secure Admin API service that uses the Supabase service role key to create users without affecting the current admin session.

## Architecture

### Components

1. **Admin API Client** (`src/config/supabaseAdmin.js`)
   - Uses Supabase service role key for privileged operations
   - Bypasses RLS policies for admin operations
   - Provides methods for user creation, role updates, station assignments

2. **Admin User Service** (`src/services/adminUserService.js`)
   - Business logic layer for user management
   - Includes security validation and permission checks
   - Handles error handling and input sanitization

3. **Security Configuration** (`src/config/security.js`)
   - Environment variable validation
   - Input validation and sanitization
   - Security headers and rate limiting configuration

4. **Updated Components**
   - `UserCreate.jsx` - Main user creation page
   - `UserCreateModal.jsx` - Modal for quick user creation

### Flow Diagram

```
Admin User → User Creation Form → Admin User Service → Admin API → Supabase Admin API
                                                    ↓
                                            New User Created
                                                    ↓
                                            Admin Session Maintained ✓
```

## Setup Instructions

### 1. Environment Variables

Add the following to your `.env` file:

```env
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_ANON_KEY=your_anon_key
VITE_SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
VITE_SUPABASE_EMAIL_DOMAIN=your_domain.com
```

**Important**: The service role key should be kept secure and never exposed in client-side code in production.

### 2. Database Requirements

Ensure your database has the following tables and columns:

```sql
-- user_profiles table
CREATE TABLE user_profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id),
  username TEXT UNIQUE NOT NULL,
  full_name TEXT,
  role TEXT DEFAULT 'operator',
  is_active BOOLEAN DEFAULT TRUE,
  is_protected BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- user_stations junction table
CREATE TABLE user_stations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES user_profiles(id) ON DELETE CASCADE,
  station_id UUID REFERENCES stations(id) ON DELETE CASCADE,
  UNIQUE(user_id, station_id)
);
```

### 3. RLS Policies

The system requires appropriate RLS policies for admin operations:

```sql
-- Allow admins/supervisors to manage users
CREATE POLICY "Admins can manage users" ON user_profiles
FOR ALL USING (
  EXISTS (
    SELECT 1 FROM user_profiles 
    WHERE id = auth.uid() AND role IN ('admin', 'supervisor')
  )
);
```

## Usage

### Creating a User (Page)

1. Navigate to `/users/create`
2. Fill in the user details:
   - Username (3-50 characters, alphanumeric + underscore/hyphen)
   - Password (minimum 6 characters)
   - Full Name
   - Role (operator, supervisor, or admin)
   - Station assignments (optional)
3. Click "Create User"

### Creating a User (Modal)

1. On the Users page, click "Create New User"
2. Fill in the same details as above
3. Click "Create User"

## Security Features

### 1. Permission Checks
- Only users with 'admin' or 'supervisor' roles can create users
- Role hierarchy enforced (only admins can create other admins)

### 2. Input Validation
- Username format validation
- Password strength requirements
- Input sanitization to prevent XSS

### 3. Environment Security
- Service role key validation
- Required environment variable checks
- Security warnings for misconfigurations

### 4. Error Handling
- User-friendly error messages
- No sensitive information exposed
- Graceful degradation if admin service unavailable

## API Methods

### adminApi.createUser(userData)

Creates a new user without affecting current session.

```javascript
const userData = {
  email: 'user@domain.com',
  username: 'newuser',
  full_name: 'New User',
  password: 'securepassword',
  role: 'operator',
  station_ids: ['station-uuid-1', 'station-uuid-2']
}

const result = await adminApi.createUser(userData)
// Returns: { success: true, user: { ... } } or { success: false, error: '...' }
```

### adminUserService.createUser(formData, currentUserProfile)

Higher-level method with validation and permission checks.

```javascript
const formData = {
  username: 'newuser',
  password: 'password123',
  confirmPassword: 'password123',
  full_name: 'New User',
  role: 'operator',
  station_ids: []
}

const result = await adminUserService.createUser(formData, adminProfile)
// Returns: { success: true, user: {...}, message: '...' } or { success: false, error: '...' }
```

## Troubleshooting

### Common Issues

1. **"Admin service not configured"**
   - Check that `VITE_SUPABASE_SERVICE_ROLE_KEY` is set in `.env`
   - Verify the service role key is correct

2. **"Insufficient permissions"**
   - Ensure current user has 'admin' or 'supervisor' role
   - Check user profile is properly loaded

3. **"Invalid username format"**
   - Username must be 3-50 characters
   - Only letters, numbers, underscores, and hyphens allowed

4. **"Password too short"**
   - Password must be at least 6 characters
   - Consider implementing stronger password requirements

### Debug Mode

Enable debug logging by setting:

```javascript
localStorage.setItem('debug', 'true')
```

This will show detailed logs in the console for troubleshooting.

## Migration from Old System

To migrate existing user creation code:

1. Replace `supabase.auth.signUp()` calls with `adminUserService.createUser()`
2. Remove session restoration logic (no longer needed)
3. Update error handling to work with new response format
4. Add role and station assignment UI elements

## Best Practices

1. **Always validate input** on both client and server side
2. **Use the admin service** for all user management operations
3. **Implement proper error handling** with user-friendly messages
4. **Log security events** for audit trails
5. **Regularly rotate** the service role key
6. **Monitor** for unusual user creation patterns

## Future Enhancements

1. **Rate limiting** for user creation endpoints
2. **Email notifications** for new user accounts
3. **Bulk user creation** functionality
4. **User templates** for common role configurations
5. **Audit logging** for all admin operations
6. **Two-factor authentication** for admin operations

---

**Note**: This system maintains the admin session throughout the user creation process, solving the original issue where admins were logged out after creating new users.