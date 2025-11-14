# Barcode Tracking System - Complete System Documentation

**Version:** 1.0.0  
**Last Updated:** 2025-11-05  
**Status:** Phase 1 Complete - Authentication & User Management

---

## 📚 Table of Contents

1. [Project Overview](#project-overview)
2. [Technology Stack](#technology-stack)
3. [System Architecture](#system-architecture)
4. [Authentication System](#authentication-system)
5. [Database Schema](#database-schema)
6. [Frontend Structure](#frontend-structure)
7. [User Interface](#user-interface)
8. [API Integration](#api-integration)
9. [Security](#security)
10. [Development Guide](#development-guide)
11. [Deployment](#deployment)
12. [Troubleshooting](#troubleshooting)
13. [Future Features](#future-features)

---

## 📋 Project Overview

### Purpose
The Barcode Tracking System is a web application designed to track barcodes across multiple stations with role-based access control. It allows administrators to manage users and system configuration while operators can perform barcode tracking operations at their assigned stations.

### Current Status
**Phase 1 Complete:** Authentication and user management system fully implemented and tested.

### Key Features Implemented
- ✅ Username-based authentication (converted to email internally)
- ✅ Role-based access control (Admin/Operator)
- ✅ User management CRUD operations
- ✅ User profile management
- ✅ Dark/Light theme support
- ✅ Multi-language support (English/Turkish)
- ✅ Collapsible sidebar navigation
- ✅ Protected routes
- ✅ Session management with automatic token refresh

### User Roles

#### Admin
- Full system access
- User management (Create, Read, Update, Delete)
- Station management (planned)
- System configuration
- View all analytics
- Access to all pages

#### Operator
- View and edit own profile
- Barcode operations (planned)
- Limited analytics (planned)
- Assigned station access only

---

## 💻 Technology Stack

### Frontend
```json
{
  "framework": "React 18.3.1",
  "buildTool": "Vite 7.2.0",
  "routing": "React Router DOM 6.30.1",
  "styling": "Plain CSS (No Tailwind)",
  "icons": "Lucide React 0.446.0",
  "internationalization": "i18next 23.16.8 + react-i18next 14.1.3",
  "stateManagement": "React Context API"
}
```

### Backend
```json
{
  "platform": "Supabase",
  "authentication": "Supabase Auth",
  "database": "PostgreSQL",
  "storage": "Supabase Storage (planned)",
  "realtime": "Supabase Realtime (planned)"
}
```

### Development Tools
```json
{
  "packageManager": "npm",
  "nodeVersion": "18+",
  "linter": "ESLint",
  "versionControl": "Git"
}
```

### Environment Variables
```env
VITE_SUPABASE_URL=https://supabase-barcode.ozkanerozcan.com
VITE_SUPABASE_ANON_KEY=eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9...
VITE_SUPABASE_EMAIL_DOMAIN=barcodetracking.com
```

---

## 🏗️ System Architecture

### Application Structure
```
copilot_barcode/
├── documents/              # Complete project documentation
│   ├── SYSTEM-DOCUMENTATION.md  # This file
│   ├── 00-PROJECT-OVERVIEW.md
│   ├── 01-TECH-STACK.md
│   ├── 02-DATABASE-SCHEMA.md
│   ├── 03-AUTHENTICATION.md
│   ├── 04-USER-MANAGEMENT.md
│   ├── 05-FRONTEND-STRUCTURE.md
│   ├── 06-STYLING-THEMING.md
│   ├── 07-LOCALIZATION.md
│   ├── 08-API-REFERENCE.md
│   ├── 09-DEVELOPMENT-GUIDE.md
│   ├── 10-DEPLOYMENT.md
│   ├── 11-TROUBLESHOOTING.md
│   └── 12-FUTURE-FEATURES.md
├── database/               # Database schemas and migrations
│   ├── schema.sql
│   └── fix_rls_policies.sql
├── public/                # Static assets
├── src/
│   ├── assets/           # Images, fonts, icons
│   ├── components/       # React components
│   │   ├── Layout.jsx           # Main layout with sidebar
│   │   └── ProtectedRoute.jsx  # Route protection
│   ├── config/          # Configuration files
│   │   └── supabase.js         # Supabase client setup
│   ├── contexts/        # React Context providers
│   │   ├── AuthContext.jsx     # Authentication state
│   │   └── ThemeContext.jsx    # Theme state
│   ├── locales/         # Translation files
│   │   ├── en.json             # English translations
│   │   └── tr.json             # Turkish translations
│   ├── pages/           # Page components
│   │   ├── Dashboard.jsx       # Main dashboard
│   │   ├── Login.jsx           # Login page
│   │   ├── Profile.jsx         # User profile
│   │   ├── Settings.jsx        # Settings page
│   │   └── Users.jsx           # User management
│   ├── utils/           # Utility functions
│   │   └── authHelpers.js      # Auth helpers
│   ├── App.jsx          # Main app component
│   ├── App.css          # App-specific styles
│   ├── i18n.js          # i18n configuration
│   ├── index.css        # Global styles
│   └── main.jsx         # Application entry
├── .env                 # Environment variables
├── .gitignore          # Git ignore rules
├── index.html          # HTML template
├── package.json        # Dependencies
├── vite.config.js      # Vite configuration
└── eslint.config.js    # ESLint rules
```

### Component Hierarchy
```
App (BrowserRouter)
├── ThemeProvider
│   └── AuthProvider
│       └── Routes
│           ├── Login (Public)
│           └── ProtectedRoute
│               └── Layout (Sidebar + Header)
│                   ├── Dashboard
│                   ├── Users (Admin only)
│                   ├── Profile
│                   └── Settings
```

---

## 🔐 Authentication System

### Overview
The system uses **username-based login** while leveraging Supabase's email-based authentication internally. This provides a better user experience while maintaining security.

### Authentication Flow

```
1. User enters username and password on login page
   ↓
2. Frontend converts username to email format
   username → username@barcodetracking.com
   ↓
3. Supabase authenticates with email and password
   ↓
4. Supabase returns JWT token (access + refresh)
   ↓
5. System fetches user profile from user_profiles table
   ↓
6. Profile includes: username, full_name, is_admin, station
   ↓
7. AuthContext stores user and profile state
   ↓
8. User redirected to dashboard
```

### Key Files

#### AuthContext.jsx
Manages global authentication state using React Context.

**State:**
```javascript
{
  user: Object | null,        // Supabase auth user
  profile: Object | null,     // User profile from database
  loading: boolean,           // Loading state
  isAdmin: boolean,           // Admin check
  signOut: Function          // Logout function
}
```

**Features:**
- Listens to auth state changes
- Fetches user profile on login
- Handles token refresh automatically
- Timeout protection (no loading screen stuck)
- Clean state management

#### Login.jsx
Login page component with username-based authentication.

**Features:**
- Username and password inputs
- Show/hide password toggle
- Input validation
- Error handling
- Loading states
- Theme toggle
- Language switcher
- Responsive design

#### ProtectedRoute.jsx
Route protection component for access control.

**Usage:**
```javascript
// All authenticated users
<ProtectedRoute>
  <Dashboard />
</ProtectedRoute>

// Admin only
<ProtectedRoute requireAdmin={true}>
  <Users />
</ProtectedRoute>

// Operator only
<ProtectedRoute requireOperator={true}>
  <OperatorPage />
</ProtectedRoute>
```

#### authHelpers.js
Utility functions for authentication.

**Functions:**
```javascript
usernameToEmail(username, domain)  // Convert username to email
emailToUsername(email)             // Extract username from email
getEmailDomain()                   // Get email domain from env
isValidUsername(username)          // Validate username format
```

**Username Rules:**
- 3-50 characters
- Letters (a-z, A-Z)
- Numbers (0-9)
- Underscore (_) and hyphen (-)
- No spaces or special characters

### Session Management

#### Token Storage
- Stored in localStorage by Supabase client
- Key: `sb-<project-ref>-auth-token`
- Contains: access_token, refresh_token, expires_at, user

#### Token Lifecycle
- **Access Token:** 1 hour, used for API requests
- **Refresh Token:** 7 days, used to get new access token
- **Auto-refresh:** Happens automatically before expiration

#### Security Features
- JWT tokens signed with secret key
- Short expiration times
- Automatic token rotation
- Secure HTTPS transmission
- No passwords in localStorage
- CSRF and XSS protection

---

## 🗄️ Database Schema

### Tables

#### user_profiles
Stores user information and roles.

```sql
CREATE TABLE user_profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  username TEXT NOT NULL UNIQUE,
  full_name TEXT,
  station UUID REFERENCES stations(id),
  is_admin BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

**Fields:**
- `id`: UUID, primary key, references auth.users
- `username`: Unique username for login
- `full_name`: User's full name
- `station`: Foreign key to stations table
- `is_admin`: Boolean flag for admin role
- `created_at`: Timestamp of account creation
- `updated_at`: Timestamp of last update

#### stations
Stores station information (planned feature).

```sql
CREATE TABLE stations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  description TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

**Fields:**
- `id`: UUID, primary key
- `name`: Station name
- `description`: Station description
- `created_at`: Timestamp of creation

### Relationships
- **user_profiles → stations:** Many-to-One (multiple users per station)
- **stations → user_profiles:** One-to-Many (station has many users)

### Row Level Security (RLS)

#### user_profiles Policies

**SELECT Policy:**
```sql
-- Users can view their own profile, admins can view all
CREATE POLICY "select_policy" ON user_profiles
FOR SELECT
USING (
  auth.uid() = id 
  OR 
  EXISTS (
    SELECT 1 FROM auth.users 
    WHERE auth.users.id = auth.uid() 
    AND (auth.users.raw_user_meta_data->>'is_admin')::boolean = true
  )
);
```

**INSERT Policy:**
```sql
-- Only admins can create new profiles
CREATE POLICY "insert_policy" ON user_profiles
FOR INSERT
WITH CHECK (
  EXISTS (
    SELECT 1 FROM user_profiles 
    WHERE user_profiles.id = auth.uid() 
    AND user_profiles.is_admin = true
  )
);
```

**UPDATE Policy:**
```sql
-- Only admins can update profiles
CREATE POLICY "update_policy" ON user_profiles
FOR UPDATE
USING (
  EXISTS (
    SELECT 1 FROM user_profiles 
    WHERE user_profiles.id = auth.uid() 
    AND user_profiles.is_admin = true
  )
);
```

**DELETE Policy:**
```sql
-- Only admins can delete profiles
CREATE POLICY "delete_policy" ON user_profiles
FOR DELETE
USING (
  EXISTS (
    SELECT 1 FROM user_profiles 
    WHERE user_profiles.id = auth.uid() 
    AND user_profiles.is_admin = true
  )
);
```

### Database Triggers

#### Auto-extract Username
Automatically extracts username from email when creating profiles.

```sql
CREATE OR REPLACE FUNCTION extract_username_from_email()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.username IS NULL OR NEW.username = '' THEN
    NEW.username = split_part(NEW.email, '@', 1);
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER set_username_from_email
BEFORE INSERT ON user_profiles
FOR EACH ROW
WHEN (NEW.username IS NULL OR NEW.username = '')
EXECUTE FUNCTION extract_username_from_email();
```

---

## 🎨 Frontend Structure

### Component Organization

#### Layout Components

**Layout.jsx**
Main layout wrapper with sidebar navigation.

Features:
- Collapsible sidebar
- Navigation menu
- User profile section
- Theme toggle
- Language switcher
- Logout button

States:
- `sidebarOpen`: Controls sidebar collapse/expand

**ProtectedRoute.jsx**
Route protection based on authentication and role.

Props:
- `requireAdmin`: Boolean, require admin role
- `requireOperator`: Boolean, require operator role
- `children`: Protected component

#### Page Components

**Dashboard.jsx**
Main dashboard with statistics cards.

Features:
- Welcome message
- Statistics cards (scans, items, users)
- Admin-specific stats
- Responsive grid layout

**Users.jsx** (Admin only)
User management page with CRUD operations.

Features:
- User list table
- Create user modal
- Edit user modal
- Delete confirmation
- Username validation
- Role assignment

**Profile.jsx**
User profile page for viewing and editing profile.

Features:
- Display user information
- Edit mode
- Read-only username
- Auto-generated email display
- Role badge

**Settings.jsx**
Settings page (placeholder for future features).

**Login.jsx**
Login page with username/password authentication.

Features:
- Username input
- Password input with show/hide toggle
- Remember me (planned)
- Theme toggle
- Language switcher
- Error handling
- Loading states

### Context Providers

**AuthContext**
Provides authentication state globally.

**ThemeContext**
Provides theme state and toggle function.

States:
- `theme`: 'light' | 'dark'
- `toggleTheme()`: Function to switch themes

Persistence:
- Saves theme preference to localStorage
- Applies theme class to document.body

### Routing Structure

```javascript
<Routes>
  {/* Public Route */}
  <Route path="/login" element={<Login />} />
  
  {/* Protected Routes - All Users */}
  <Route path="/" element={
    <ProtectedRoute>
      <Layout><Dashboard /></Layout>
    </ProtectedRoute>
  } />
  
  <Route path="/profile" element={
    <ProtectedRoute>
      <Layout><Profile /></Layout>
    </ProtectedRoute>
  } />
  
  <Route path="/settings" element={
    <ProtectedRoute>
      <Layout><Settings /></Layout>
    </ProtectedRoute>
  } />
  
  {/* Protected Routes - Admin Only */}
  <Route path="/users" element={
    <ProtectedRoute requireAdmin={true}>
      <Layout><Users /></Layout>
    </ProtectedRoute>
  } />
  
  {/* Catch all */}
  <Route path="*" element={<Navigate to="/" replace />} />
</Routes>
```

---

## 🎨 User Interface

### Design System

#### Color Palette

**Light Theme:**
```css
--color-primary: #14b8a6 (Teal)
--color-success: #10b981 (Green)
--color-danger: #ef4444 (Red)
--color-warning: #f59e0b (Orange)

--bg-primary: #ffffff (White)
--bg-secondary: #f3f4f6 (Light Gray)
--bg-tertiary: #e5e7eb (Lighter Gray)

--text-primary: #111827 (Dark Gray)
--text-secondary: #6b7280 (Medium Gray)
--border-color: #d1d5db (Light Border)
```

**Dark Theme:**
```css
--bg-primary: #1f2937 (Dark Gray)
--bg-secondary: #111827 (Darker Gray)
--bg-tertiary: #374151 (Medium Dark)

--text-primary: #f9fafb (Off White)
--text-secondary: #9ca3af (Light Gray)
--border-color: #4b5563 (Dark Border)
```

#### Typography
```css
Font Family: -apple-system, BlinkMacSystemFont, 'Segoe UI', ...
Font Sizes:
  - text-sm: 0.875rem
  - text-base: 1rem
  - text-lg: 1.125rem
  - text-xl: 1.25rem
  - text-2xl: 1.5rem
  - text-3xl: 1.875rem
```

#### Components

**Buttons**
```css
.btn {
  padding: 0.5rem 1rem;
  border-radius: 0.5rem;
  font-weight: 500;
  transition: all 0.2s;
}

.btn-primary - Primary action button
.btn-secondary - Secondary action button
.btn-danger - Destructive action button
```

**Cards**
```css
.card {
  background-color: var(--bg-primary);
  border-radius: 0.5rem;
  box-shadow: var(--shadow);
  padding: 1.5rem;
}
```

**Tables**
```css
.table-container - Table wrapper with shadow
table - Full width with collapse
thead - Gray background
th - Small, uppercase headers
td - Row data with hover effect
```

**Forms**
```css
.input - Text input fields
.select - Dropdown select fields
.label - Form field labels
.form-group - Field container
```

**Modals**
```css
.modal-overlay - Full screen overlay
.modal - Centered modal box
```

**Sidebar**
```css
.sidebar - Fixed left sidebar (16rem wide)
.sidebar-closed - Collapsed sidebar (5rem wide)
.sidebar-header - Logo and branding
.sidebar-nav - Navigation menu
.sidebar-link - Menu item
.sidebar-footer - User section
.sidebar-toggle - Collapse/expand button
```

### Responsive Design

**Breakpoints:**
```css
Mobile: < 768px
Tablet: 768px - 1024px
Desktop: > 1024px
```

**Grid System:**
```css
.grid-cols-1 - Single column (mobile)
.grid-cols-md-2 - Two columns (tablet)
.grid-cols-md-3 - Three columns (desktop)
```

### Sidebar Behavior

**States:**
- **Expanded:** 16rem wide, shows all text and icons
- **Collapsed:** 5rem wide, shows icons only with tooltips

**Features:**
- Smooth transitions (0.3s ease)
- Toggle button moves with sidebar
- Content area adjusts automatically
- User profile section hides when collapsed
- Language button text hides when collapsed
- Tooltips show on hover when collapsed

**Implementation:**
```css
.sidebar {
  width: 16rem;
  transition: width 0.3s ease;
}

.sidebar-closed {
  width: 5rem;
}

.main-content {
  margin-left: 16rem;
  transition: margin-left 0.3s ease;
}

.main-content-collapsed {
  margin-left: 5rem;
}
```

---

## 🌐 Internationalization

### Supported Languages
- **English (en)** - Default
- **Turkish (tr)**

### Implementation
Using i18next + react-i18next for translations.

**Configuration (i18n.js):**
```javascript
import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import en from './locales/en.json'
import tr from './locales/tr.json'

i18n
  .use(initReactI18next)
  .init({
    resources: {
      en: { translation: en },
      tr: { translation: tr }
    },
    lng: localStorage.getItem('language') || 'en',
    fallbackLng: 'en',
    interpolation: {
      escapeValue: false
    }
  })
```

**Usage in Components:**
```javascript
import { useTranslation } from 'react-i18next'

const MyComponent = () => {
  const { t, i18n } = useTranslation()
  
  return (
    <div>
      <h1>{t('dashboard.title')}</h1>
      <button onClick={() => i18n.changeLanguage('tr')}>
        Türkçe
      </button>
    </div>
  )
}
```

**Translation Keys Structure:**
```json
{
  "common": { ... },      // Common terms
  "auth": { ... },        // Authentication
  "dashboard": { ... },   // Dashboard
  "users": { ... },       // User management
  "profile": { ... },     // Profile page
  "navigation": { ... }   // Navigation menu
}
```

**Language Toggle:**
- Button in sidebar footer
- Shows current language (EN/TR)
- Persists to localStorage
- Updates all UI text immediately

---

## 🔌 API Integration

### Supabase Client Setup

**config/supabase.js:**
```javascript
import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY

export const supabase = createClient(supabaseUrl, supabaseKey)
```

### API Operations

#### Authentication

**Sign In:**
```javascript
const { data, error } = await supabase.auth.signInWithPassword({
  email: 'username@barcodetracking.com',
  password: 'password'
})
```

**Sign Out:**
```javascript
await supabase.auth.signOut()
```

**Get Session:**
```javascript
const { data: { session } } = await supabase.auth.getSession()
```

**On Auth State Change:**
```javascript
supabase.auth.onAuthStateChange((event, session) => {
  console.log('Auth event:', event)
  // Handle: SIGNED_IN, SIGNED_OUT, TOKEN_REFRESHED, etc.
})
```

#### User Profiles

**Fetch Profile:**
```javascript
const { data, error } = await supabase
  .from('user_profiles')
  .select('*')
  .eq('id', userId)
  .single()
```

**List All Profiles (Admin):**
```javascript
const { data, error } = await supabase
  .from('user_profiles')
  .select('*')
  .order('created_at', { ascending: false })
```

**Create User:**
```javascript
// 1. Create auth user
const { data: authData, error: authError } = await supabase.auth.signUp({
  email: `${username}@barcodetracking.com`,
  password: password,
  options: {
    data: {
      full_name: fullName,
      username: username
    }
  }
})

// 2. Create profile
const { data, error } = await supabase
  .from('user_profiles')
  .insert({
    id: authData.user.id,
    username: username,
    full_name: fullName,
    is_admin: isAdmin
  })
```

**Update Profile:**
```javascript
const { data, error } = await supabase
  .from('user_profiles')
  .update({
    full_name: newFullName,
    is_admin: newIsAdmin
  })
  .eq('id', userId)
```

**Delete User:**
```javascript
// 1. Delete profile (cascade will handle auth user)
const { error } = await supabase
  .from('user_profiles')
  .delete()
  .eq('id', userId)
```

#### Error Handling

```javascript
try {
  const { data, error } = await supabase
    .from('user_profiles')
    .select('*')
  
  if (error) {
    console.error('Database error:', error)
    // Handle specific error codes
    if (error.code === '42P17') {
      // Infinite recursion in RLS policy
    }
    throw error
  }
  
  return data
} catch (err) {
  console.error('Request failed:', err)
  throw err
}
```

---

## 🔒 Security

### Authentication Security

**Password Security:**
- Bcrypt hashing (10 rounds) by Supabase
- Salt per password
- No plaintext storage
- Minimum 6 characters
- No password in URLs or logs

**Token Security:**
- JWT tokens signed with secret
- Short expiration (1 hour access, 7 days refresh)
- Automatic rotation
- Secure transmission (HTTPS)

**Session Security:**
- Secure localStorage
- Automatic expiration
- Token refresh handling
- Clean logout

### Database Security

**Row Level Security (RLS):**
- Enabled on all tables
- Users can only view own data
- Admins have elevated permissions
- Prevents unauthorized access

**SQL Injection Prevention:**
- Prepared statements
- Parameter binding
- Input validation
- No raw SQL from client

### Frontend Security

**XSS Protection:**
- React auto-escapes output
- No `dangerouslySetInnerHTML`
- Input sanitization
- CSP headers

**CSRF Protection:**
- Token-based auth (not cookies)
- SameSite attributes
- No state-changing GET requests

**Input Validation:**
- Username format validation
- Password strength requirements
- Email format validation
- Required field checks

### API Security

**Access Control:**
- RLS policies on database
- Protected routes on frontend
- Role-based permissions
- Admin-only operations

**Rate Limiting:**
- Handled by Supabase
- Prevents brute force
- DDoS protection

---

## 🛠️ Development Guide

### Prerequisites
- Node.js 18+
- npm or yarn
- Supabase account
- Modern web browser
- Git

### Installation

```bash
# Clone repository (when applicable)
git clone <repo-url>
cd copilot_barcode

# Install dependencies
npm install

# Create .env file
cp .env.example .env

# Edit .env with your Supabase credentials
# VITE_SUPABASE_URL=your-project-url
# VITE_SUPABASE_ANON_KEY=your-anon-key
# VITE_SUPABASE_EMAIL_DOMAIN=barcodetracking.com
```

### Running Development Server

```bash
# Start dev server
npm run dev

# Server runs at http://localhost:5173
# Hot reload enabled
```

### Building for Production

```bash
# Build production bundle
npm run build

# Output in dist/ folder
# Preview production build
npm run preview
```

### Code Structure Guidelines

**Component Organization:**
- One component per file
- Use functional components
- Use hooks for state management
- Keep components focused and small

**State Management:**
- Use Context for global state
- Use useState for local state
- Avoid prop drilling
- Keep state minimal

**Styling:**
- Use CSS variables for theming
- Plain CSS (no preprocessors)
- Mobile-first approach
- Utility classes for common styles

**File Naming:**
- PascalCase for components: `UserList.jsx`
- camelCase for utilities: `authHelpers.js`
- kebab-case for CSS: `user-card.css`

### Git Workflow

**Branch Naming:**
```
main - Production ready
develop - Development branch
feature/feature-name - New features
bugfix/bug-name - Bug fixes
```

**Commit Messages:**
```
feat: Add user management page
fix: Resolve loading screen issue
docs: Update authentication documentation
style: Format code according to guidelines
refactor: Simplify auth context
test: Add user creation tests
chore: Update dependencies
```

### Testing

**Manual Testing Checklist:**
- [ ] Login with admin user
- [ ] Login with operator user
- [ ] Create new user
- [ ] Edit existing user
- [ ] Delete user
- [ ] View profile
- [ ] Edit profile
- [ ] Theme toggle
- [ ] Language switch
- [ ] Page refresh behavior
- [ ] Logout
- [ ] Protected route access
- [ ] Sidebar collapse/expand

---

## 🚀 Deployment

### Build Process

```bash
# Install dependencies
npm install

# Build for production
npm run build

# Build output in dist/ folder
```

### Environment Variables

Set these in your hosting platform:

```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
VITE_SUPABASE_EMAIL_DOMAIN=barcodetracking.com
```

### Deployment Options

**Vercel:**
```bash
# Install Vercel CLI
npm install -g vercel

# Deploy
vercel

# Set environment variables in Vercel dashboard
```

**Netlify:**
```bash
# Install Netlify CLI
npm install -g netlify-cli

# Build and deploy
netlify deploy --prod

# Set environment variables in Netlify dashboard
```

**Static Hosting:**
- Build project: `npm run build`
- Upload `dist/` folder to hosting
- Configure environment variables
- Ensure proper routing (SPA mode)

### Database Setup

**Initial Setup:**
1. Create Supabase project
2. Run database migrations from `database/schema.sql`
3. Apply RLS policies from `database/fix_rls_policies.sql`
4. Create admin user via Supabase dashboard
5. Set user profile is_admin = true

**Creating Admin User:**
```sql
-- 1. Create auth user in Supabase Auth dashboard
-- Email: admin@barcodetracking.com
-- Password: your-secure-password

-- 2. Create profile
INSERT INTO user_profiles (id, username, full_name, is_admin)
VALUES (
  'auth-user-id-from-dashboard',
  'admin',
  'System Administrator',
  true
);
```

### Post-Deployment Checklist

- [ ] Verify environment variables
- [ ] Test login functionality
- [ ] Test user management
- [ ] Test theme switching
- [ ] Test language switching
- [ ] Verify protected routes
- [ ] Check mobile responsiveness
- [ ] Test in multiple browsers
- [ ] Verify security headers
- [ ] Check console for errors

---

## 🐛 Troubleshooting

### Common Issues

#### Loading Screen Stuck

**Symptom:** Page shows "Loading..." indefinitely on refresh

**Causes:**
- Auth session check timing out
- Profile fetch hanging
- Network issues

**Solutions:**
```javascript
// Already implemented in AuthContext:
- Promise.race() for timeout (2s)
- Force timeout fallback (3s)
- Clean state management
- Proper event handling
```

#### Login Fails

**Symptom:** "Invalid credentials" even with correct password

**Causes:**
- Wrong username format
- Email conversion issue
- Supabase configuration
- User doesn't exist

**Solutions:**
1. Verify username format (3-50 chars, alphanumeric, _, -)
2. Check .env file has correct VITE_SUPABASE_EMAIL_DOMAIN
3. Verify user exists in Supabase Auth
4. Check user profile exists in database

#### RLS Policy Error

**Symptom:** "Error: 42P17 - infinite recursion detected"

**Causes:**
- RLS policy references same table
- Circular dependency in policies

**Solutions:**
1. Review RLS policies
2. Avoid SELECT within policy on same table
3. Use auth.uid() directly
4. Apply fixed policies from `database/fix_rls_policies.sql`

#### User Profile Not Created

**Symptom:** User can't login after creation via Supabase dashboard

**Causes:**
- Profile not created automatically
- Trigger not working
- Missing profile fields

**Solutions:**
```sql
-- Manually create profile
INSERT INTO user_profiles (id, username, full_name, is_admin)
VALUES (
  'auth-user-uuid',
  'username',
  'Full Name',
  false
);
```

#### Theme Not Persisting

**Symptom:** Theme resets to light on page refresh

**Causes:**
- localStorage not being read
- Theme not being applied

**Solutions:**
```javascript
// Check ThemeContext initialization
const savedTheme = localStorage.getItem('theme') || 'light'
setTheme(savedTheme)
```

#### Language Not Changing

**Symptom:** Text doesn't update when switching language

**Causes:**
- Missing translation keys
- i18n not initialized
- localStorage not persisting

**Solutions:**
1. Check translation files have all keys
2. Verify i18n.changeLanguage() is called
3. Check localStorage.getItem('language')
4. Reload page if needed

### Debug Information

**Browser Console:**
Check for errors and warnings in:
- Chrome DevTools (F12)
- Firefox Developer Tools (F12)
- Safari Web Inspector

**Network Tab:**
Monitor API requests to Supabase:
- Authentication requests
- Profile fetch requests
- User management operations

**localStorage:**
Check stored data:
```javascript
// Auth tokens
localStorage.getItem('sb-*-auth-token')

// Theme
localStorage.getItem('theme')

// Language
localStorage.getItem('language')
```

**Supabase Dashboard:**
- Check Auth users
- Check user_profiles table
- Review RLS policies
- Check API logs

---

## 🔮 Future Features

### Phase 2: Station Management

**Features:**
- [ ] Station CRUD operations
- [ ] Station assignment to operators
- [ ] Station dashboard
- [ ] Station-specific analytics
- [ ] Multiple stations per operator (optional)

**Database:**
```sql
-- Already defined, needs implementation
stations (
  id UUID PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  location TEXT,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT NOW()
)
```

### Phase 3: Barcode Tracking

**Features:**
- [ ] Barcode scanning interface
- [ ] Barcode generation
- [ ] Barcode history tracking
- [ ] Real-time tracking updates
- [ ] Barcode search and filter
- [ ] Export barcode data

**Database:**
```sql
barcodes (
  id UUID PRIMARY KEY,
  barcode TEXT NOT NULL UNIQUE,
  item_name TEXT,
  description TEXT,
  station_id UUID REFERENCES stations(id),
  scanned_by UUID REFERENCES user_profiles(id),
  scanned_at TIMESTAMP DEFAULT NOW(),
  status TEXT,
  metadata JSONB
)
```

### Phase 4: Analytics & Reports

**Features:**
- [ ] Dashboard analytics
- [ ] User activity reports
- [ ] Station performance reports
- [ ] Barcode scan statistics
- [ ] Export to PDF/Excel
- [ ] Scheduled reports

**Components:**
- Analytics dashboard
- Chart components
- Report generator
- Data visualization

### Phase 5: Advanced Features

**Features:**
- [ ] Real-time notifications
- [ ] Activity logs
- [ ] Audit trail
- [ ] Two-factor authentication
- [ ] Password reset via email
- [ ] User groups and permissions
- [ ] API rate limiting
- [ ] Advanced search
- [ ] Bulk operations
- [ ] Data import/export

**Technologies:**
- Supabase Realtime
- Supabase Storage
- Email service integration
- Chart libraries (Chart.js, Recharts)

### Enhancement Ideas

**User Experience:**
- [ ] Remember me on login
- [ ] Profile picture upload
- [ ] Custom avatar
- [ ] User preferences
- [ ] Keyboard shortcuts
- [ ] Mobile app (React Native)

**System:**
- [ ] Error logging service
- [ ] Performance monitoring
- [ ] SEO optimization
- [ ] Progressive Web App (PWA)
- [ ] Offline mode
- [ ] Print functionality

**Security:**
- [ ] Advanced password rules
- [ ] Session timeout warning
- [ ] Device management
- [ ] Login history
- [ ] IP whitelisting
- [ ] Security alerts

---

## 📝 Change Log

### Version 1.0.0 (2025-11-05)

**Phase 1 Complete:**
- ✅ Authentication system with username-based login
- ✅ User management CRUD operations
- ✅ Profile page for all users
- ✅ Role-based access control (Admin/Operator)
- ✅ Dark/Light theme with persistence
- ✅ Multi-language support (EN/TR)
- ✅ Collapsible sidebar navigation
- ✅ Protected routes
- ✅ Session management
- ✅ Comprehensive documentation

**Bug Fixes:**
- Fixed loading screen stuck on page refresh
- Fixed RLS infinite recursion error
- Fixed auth state management
- Fixed profile fetch timeout
- Fixed React Router deprecation warnings

**Documentation:**
- Complete system documentation
- 13 detailed documentation files
- Code examples and diagrams
- Troubleshooting guide
- Development guide

---

## 📞 Support

### Getting Help

1. **Check Documentation:** Review this file and related docs
2. **Check Troubleshooting:** See common issues section
3. **Check Console:** Look for error messages
4. **Check Network:** Monitor API requests
5. **Check Database:** Verify data in Supabase

### Contact

For issues or questions:
- Create an issue with detailed description
- Include error messages and screenshots
- Describe steps to reproduce
- Mention browser and OS

---

## 📄 License

Private project - All rights reserved

---

## 🙏 Acknowledgments

- React team for excellent framework
- Supabase team for amazing BaaS platform
- Vite team for fast build tool
- i18next team for internationalization
- Lucide for beautiful icons
- Open source community

---

**Documentation Version:** 1.0.0  
**Last Updated:** 2025-11-05  
**Maintained By:** Development Team

---

**For detailed information on specific topics, refer to the numbered documentation files (00-12) in this folder.**
