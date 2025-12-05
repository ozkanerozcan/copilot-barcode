# Frontend Structure - Complete Documentation

## 📁 Directory Structure

```
src/
├── assets/                  # Static assets
│   └── (images, icons, fonts)
├── components/              # Reusable React components
│   ├── Layout.jsx                # Main layout wrapper
│   ├── ProtectedRoute.jsx        # Route protection
│   └── dashboard/                # Dashboard-specific components
├── config/                  # Configuration files
│   └── supabase.js              # Supabase client setup
├── contexts/                # React Context providers
│   ├── AuthContext.jsx          # Authentication state
│   └── ThemeContext.jsx         # Theme state
├── locales/                 # Translation files
│   ├── en.json                   # English translations
│   └── tr.json                   # Turkish translations
├── pages/                   # Page components
│   ├── Dashboard.jsx            # Dashboard page
│   ├── Login.jsx                # Login page
│   ├── Profile.jsx              # User profile page
│   ├── Settings.jsx             # Settings page
│   └── Users.jsx                # User management page
├── utils/                   # Utility functions
│   └── authHelpers.js           # Auth helper functions
├── App.jsx                  # Main App component
├── App.css                  # Global styles
├── i18n.js                  # i18n configuration
├── index.css                # Root CSS styles
└── main.jsx                 # Application entry point
```

## 📄 File Descriptions

### Entry Point

#### main.jsx
```javascript
import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import './index.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <App />
)
```

**Purpose:**
- Application entry point
- Mounts React app to DOM
- No StrictMode (causes double mount)

### Root Component

#### App.jsx
```javascript
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { AuthProvider } from './contexts/AuthContext'
import { ThemeProvider } from './contexts/ThemeContext'
import ProtectedRoute from './components/ProtectedRoute'
import Layout from './components/Layout'
// ... pages

function App() {
  return (
    <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <ThemeProvider>
        <AuthProvider>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/" element={<ProtectedRoute><Layout><Dashboard /></Layout></ProtectedRoute>} />
            {/* ... more routes */}
          </Routes>
        </AuthProvider>
      </ThemeProvider>
    </BrowserRouter>
  )
}
```

**Purpose:**
- Root component
- Provider hierarchy
- Route configuration
- Context wrappers

**Provider Order:**
1. BrowserRouter (routing)
2. ThemeProvider (theme)
3. AuthProvider (auth)

### Layout Components

#### Layout.jsx
```javascript
const Layout = ({ children }) => {
  return (
    <div className="layout">
      <Sidebar />
      <div className="main-content">
        <Header />
        <main>{children}</main>
      </div>
    </div>
  )
}
```

**Features:**
- Sidebar navigation
- Header with user menu
- Main content area
- Responsive design

**Layout Structure:**
```
┌────────────────────────────────┐
│ Sidebar │ Header               │
│         ├──────────────────────┤
│  Nav    │                      │
│  Items  │  Main Content        │
│         │  (children)          │
│         │                      │
└────────────────────────────────┘
```

#### ProtectedRoute.jsx
```javascript
const ProtectedRoute = ({ children, requireAdmin, requireOperator }) => {
  const { user, profile, loading } = useAuth()

  if (loading) return <div>Loading...</div>
  if (!user) return <Navigate to="/login" />
  if (requireAdmin && !profile?.is_admin) return <Navigate to="/" />

  return children
}
```

**Purpose:**
- Protect routes from unauthorized access
- Check authentication status
- Check user roles
- Redirect if needed

### Page Components

All pages follow similar structure:

```javascript
const PageName = () => {
  const { t } = useTranslation()
  const { profile } = useAuth()
  const [data, setData] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    // Fetch logic
  }

  return (
    <div className="page-container">
      <h1>{t('page.title')}</h1>
      {/* Page content */}
    </div>
  )
}
```

### Context Providers

#### AuthContext.jsx
**Provides:**
- user (Supabase auth user)
- profile (user profile data)
- loading (auth loading state)
- isAdmin (admin flag)
- signOut (logout function)

**Used By:** All components needing auth state

#### ThemeContext.jsx
**Provides:**
- theme ('light' | 'dark')
- toggleTheme (toggle function)

**Used By:** Components with theme-dependent styling

### Utility Files

#### authHelpers.js
**Functions:**
- `usernameToEmail()` - Convert username to email
- `emailToUsername()` - Convert email to username
- `getEmailDomain()` - Get configured domain
- `isValidUsername()` - Validate username format

**Used By:**
- Login.jsx
- Users.jsx
- Profile.jsx

### Configuration

#### supabase.js
```javascript
import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

export const supabase = createClient(supabaseUrl, supabaseAnonKey)
```

**Purpose:**
- Initialize Supabase client
- Export for use in components
- Read from environment variables

#### i18n.js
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
    lng: localStorage.getItem('i18nextLng') || 'en',
    fallbackLng: 'en'
  })
```

**Purpose:**
- Configure i18next
- Load translation files
- Set default language
- Enable language switching

### Styling

#### index.css
```css
:root {
  /* CSS Variables */
  --background: #ffffff;
  --text: #1a1a1a;
  --primary: #2563eb;
  /* ... more variables */
}

[data-theme="dark"] {
  --background: #1a1a1a;
  --text: #ffffff;
  --primary: #3b82f6;
}

* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: system-ui, -apple-system, sans-serif;
  background: var(--background);
  color: var(--text);
}
```

**Purpose:**
- CSS reset
- CSS variables for theming
- Global styles
- Typography

#### App.css
```css
/* Component styles */
.layout { /* Layout styles */ }
.sidebar { /* Sidebar styles */ }
.header { /* Header styles */ }
.page-container { /* Page container styles */ }
/* ... more component styles */
```

**Purpose:**
- Component-specific styles
- BEM-like naming
- Responsive design
- Mobile-first approach

## 🔄 Data Flow

### Component Communication

```
App
 ├─ ThemeProvider (theme state)
 ├─ AuthProvider (auth state)
 │   └─ useAuth hook
 └─ Pages
     ├─ Dashboard (reads auth, theme)
     ├─ Users (reads auth, writes users)
     ├─ Profile (reads/writes own profile)
     └─ Settings (reads/writes settings)
```

### State Management

**Global State (Context):**
- Authentication (user, profile)
- Theme (light/dark)

**Local State (useState):**
- Form data
- Loading states
- Error messages
- Modal visibility

**Server State (Supabase):**
- User profiles
- Stations
- Future: Barcodes, scans, etc.

### Props Flow

```
App
 └─ Layout
     ├─ Sidebar (no props)
     ├─ Header (no props)
     └─ children
         └─ Page Component
```

**Minimal prop drilling:**
- Use contexts for shared state
- Keep props shallow
- Components fetch own data

## 🎨 Component Patterns

### Container/Presentational Pattern

**Container (Smart Component):**
```javascript
const UsersContainer = () => {
  const [users, setUsers] = useState([])
  
  useEffect(() => {
    fetchUsers()
  }, [])

  return <UsersList users={users} />
}
```

**Presentational (Dumb Component):**
```javascript
const UsersList = ({ users }) => {
  return (
    <div>
      {users.map(user => (
        <UserCard key={user.id} user={user} />
      ))}
    </div>
  )
}
```

**Current Usage:**
- Not heavily used (simple app)
- Pages are container components
- Future: Extract presentational components

### Custom Hooks Pattern

```javascript
// Custom hook
const useUsers = () => {
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchUsers()
  }, [])

  const fetchUsers = async () => {
    const { data } = await supabase.from('user_profiles').select('*')
    setUsers(data)
    setLoading(false)
  }

  return { users, loading, refetch: fetchUsers }
}

// Usage
const Users = () => {
  const { users, loading } = useUsers()
  // ...
}
```

**Current Usage:**
- useAuth (auth state)
- useTheme (theme state)
- Future: useUsers, useStations, etc.

## 📦 Code Organization Principles

### 1. Single Responsibility
- Each component does one thing
- Each file has one export
- Clear, focused purpose

### 2. DRY (Don't Repeat Yourself)
- Reuse components
- Extract common logic to utils
- Use contexts for shared state

### 3. Separation of Concerns
- Business logic in functions
- Presentation in components
- Data fetching in hooks
- Styling in CSS files

### 4. Naming Conventions

**Files:**
- PascalCase for components: `UserCard.jsx`
- camelCase for utils: `authHelpers.js`
- kebab-case for CSS: `user-card.css`

**Components:**
- PascalCase: `UserProfile`
- Descriptive names
- Verb for actions: `CreateUserButton`

**Functions:**
- camelCase: `fetchUsers`
- Verbs for actions: `handleSubmit`
- Descriptive names

**Variables:**
- camelCase: `userData`
- Descriptive names
- Boolean starts with `is/has/should`

### 5. File Size
- Keep files under 300 lines
- Split large components
- Extract logic to hooks
- Move styles to CSS

## 🔍 Import Organization

**Order:**
```javascript
// 1. React imports
import { useState, useEffect } from 'react'

// 2. Third-party libraries
import { useTranslation } from 'react-i18next'

// 3. Internal contexts/hooks
import { useAuth } from '../contexts/AuthContext'

// 4. Internal components
import UserCard from '../components/UserCard'

// 5. Utilities
import { formatDate } from '../utils/helpers'

// 6. Assets
import logo from '../assets/logo.png'

// 7. Styles
import './Users.css'
```

## 🚀 Performance Optimizations

### Current Optimizations

1. **Code Splitting**
   - Lazy loading ready (not implemented)
   - Route-based splitting possible
   - Component-level splitting possible

2. **Memoization**
   - Context values wrapped in useMemo
   - Expensive calculations cached

3. **Efficient Re-renders**
   - Minimal prop drilling
   - Context split by concern
   - Local state for UI state

### Future Optimizations

1. **React.lazy()**
   ```javascript
   const Users = lazy(() => import('./pages/Users'))
   ```

2. **React.memo()**
   ```javascript
   const UserCard = memo(({ user }) => {
     return <div>{user.name}</div>
   })
   ```

3. **useMemo() & useCallback()**
   ```javascript
   const expensiveValue = useMemo(() => compute(data), [data])
   const stableFunction = useCallback(() => doSomething(), [])
   ```

## 🧪 Testing Strategy (Future)

### Unit Tests
- Test individual components
- Test utility functions
- Test custom hooks
- Use Vitest

### Integration Tests
- Test component interactions
- Test context providers
- Test routing
- Use React Testing Library

### E2E Tests
- Test complete user flows
- Test authentication
- Test CRUD operations
- Use Playwright

---

**Last Updated:** 2025-11-05
