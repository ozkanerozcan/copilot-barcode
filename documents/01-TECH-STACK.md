# Tech Stack - Detailed Documentation

## 🎯 Technology Choices & Rationale

### Frontend Framework: React 18.3.1

**Why React?**
- Component-based architecture for reusability
- Large ecosystem and community support
- Excellent performance with Virtual DOM
- Hooks API for clean state management
- Best practices well established

**Key React Features Used:**
- `useState` - Component state management
- `useEffect` - Side effects and lifecycle
- `useContext` - Global state (Auth, Theme)
- `useCallback` - Performance optimization
- `useMemo` - Expensive computation caching
- Custom Hooks - Reusable logic (useAuth, useTheme)

### Build Tool: Vite 7.2.0

**Why Vite?**
- Lightning-fast HMR (Hot Module Replacement)
- Native ES modules support
- Optimized production builds
- Simple configuration
- Better developer experience than CRA

**Vite Configuration:**
```javascript
// vite.config.js
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    open: true
  },
  build: {
    outDir: 'dist',
    sourcemap: false
  }
})
```

### Routing: React Router DOM 6.30.1

**Why React Router?**
- Industry standard for React routing
- Declarative routing
- Nested routes support
- Protected routes capability
- URL parameter handling
- Navigation guards

**Features Used:**
- `BrowserRouter` - Browser history API
- `Routes` & `Route` - Route definition
- `Navigate` - Programmatic navigation
- `useNavigate` - Navigation hook
- `useLocation` - Current location access
- Future flags for v7 compatibility

**Route Structure:**
```javascript
<Routes>
  <Route path="/login" element={<Login />} />
  
  <Route path="/" element={
    <ProtectedRoute requireOperator={true}>
      <Layout><Dashboard /></Layout>
    </ProtectedRoute>
  } />
  
  <Route path="/users" element={
    <ProtectedRoute requireAdmin={true}>
      <Layout><Users /></Layout>
    </ProtectedRoute>
  } />
</Routes>
```

### Backend as a Service: Supabase

**Why Supabase?**
- Open source Firebase alternative
- PostgreSQL database (powerful SQL)
- Built-in authentication
- Row Level Security (RLS)
- Real-time subscriptions
- RESTful API auto-generated
- Storage for files
- Edge Functions support

**Supabase Features Used:**

#### 1. Authentication
```javascript
// Sign in
supabase.auth.signInWithPassword({ email, password })

// Sign out
supabase.auth.signOut()

// Auth state listener
supabase.auth.onAuthStateChange(callback)

// Get session
supabase.auth.getSession()
```

#### 2. Database Queries
```javascript
// Select
supabase.from('user_profiles').select('*')

// Insert
supabase.from('user_profiles').insert({ data })

// Update
supabase.from('user_profiles').update({ data }).eq('id', userId)

// Delete
supabase.from('user_profiles').delete().eq('id', userId)

// Single record
.single()

// With RLS
// Automatically filtered by user permissions
```

#### 3. Row Level Security
- Policies defined at database level
- Automatic query filtering
- No need for middleware
- Secure by default

### State Management: React Context API

**Why Context API?**
- Built into React (no extra dependency)
- Simple for small to medium apps
- Perfect for theme and auth state
- Easy to understand and maintain
- Type-safe with prop validation

**Contexts Implemented:**

#### 1. AuthContext
```javascript
const AuthContext = createContext({
  user: null,
  profile: null,
  loading: true,
  isAdmin: false,
  signOut: () => {}
})
```

**Provides:**
- Current authenticated user
- User profile data
- Loading state
- Admin status
- Sign out function

#### 2. ThemeContext
```javascript
const ThemeContext = createContext({
  theme: 'light',
  toggleTheme: () => {}
})
```

**Provides:**
- Current theme (light/dark)
- Theme toggle function
- Persistent theme storage

### Internationalization: i18next + react-i18next

**Why i18next?**
- Most mature i18n framework
- React integration available
- Runtime language switching
- Nested translations
- Interpolation support
- Pluralization support

**i18next Configuration:**
```javascript
i18n
  .use(initReactI18next)
  .init({
    resources: {
      en: { translation: en },
      tr: { translation: tr }
    },
    lng: savedLanguage,
    fallbackLng: 'en',
    interpolation: {
      escapeValue: false
    }
  })
```

**Usage:**
```javascript
import { useTranslation } from 'react-i18next'

function Component() {
  const { t, i18n } = useTranslation()
  
  return (
    <div>
      <h1>{t('welcome')}</h1>
      <button onClick={() => i18n.changeLanguage('tr')}>
        TR
      </button>
    </div>
  )
}
```

### Icons: Lucide React 0.446.0

**Why Lucide?**
- Beautiful, consistent icons
- Tree-shakeable (only import what you use)
- Customizable size and color
- React components
- TypeScript support
- Active maintenance

**Usage:**
```javascript
import { User, Settings, LogOut } from 'lucide-react'

<User size={20} />
<Settings size={24} color="#2563eb" />
<LogOut strokeWidth={2} />
```

**Icons Used:**
- `User` - User profile
- `Users` - User management
- `Settings` - Settings page
- `LogOut` - Logout button
- `Moon` / `Sun` - Theme toggle
- `Languages` - Language selector
- `Menu` - Mobile menu
- `X` - Close button
- `Eye` / `EyeOff` - Password visibility
- `Check` - Success indicators
- `AlertCircle` - Error indicators

### Styling: Plain CSS

**Why Plain CSS?**
- No build dependencies
- Full control over styles
- CSS custom properties (variables)
- Native browser support
- No learning curve
- Smaller bundle size

**CSS Architecture:**

#### 1. Global Styles (index.css)
- CSS Reset
- Root variables
- Typography
- Utility classes

#### 2. Component Styles (App.css)
- Component-specific styles
- BEM-like naming convention
- Mobile-first responsive design

#### 3. CSS Variables for Theming
```css
:root {
  /* Light theme */
  --background: #ffffff;
  --text: #1a1a1a;
  --primary: #2563eb;
}

[data-theme="dark"] {
  /* Dark theme */
  --background: #1a1a1a;
  --text: #ffffff;
  --primary: #3b82f6;
}
```

### Database: PostgreSQL (via Supabase)

**Why PostgreSQL?**
- Most advanced open source RDBMS
- ACID compliant
- Strong data integrity
- Rich data types (UUID, JSONB, Arrays)
- Full-text search
- Powerful query capabilities
- Mature and stable

**PostgreSQL Features Used:**
- UUID primary keys
- Foreign key constraints
- Triggers for automation
- Functions (PL/pgSQL)
- Row Level Security
- Indexes for performance

### Development Tools

#### ESLint
- Code quality enforcement
- Catch common errors
- Consistent code style
- React-specific rules

#### Git
- Version control
- Collaboration
- Branch management
- History tracking

## 📦 Dependencies Breakdown

### Production Dependencies

```json
{
  "@supabase/supabase-js": "^2.79.0",     // Supabase client
  "i18next": "^23.16.8",                   // i18n core
  "lucide-react": "^0.446.0",             // Icon library
  "react": "^18.3.1",                      // React library
  "react-dom": "^18.3.1",                  // React DOM renderer
  "react-i18next": "^14.1.3",             // React i18n integration
  "react-router-dom": "^6.30.1"           // Routing library
}
```

**Total Production Bundle Size:** ~250KB (gzipped)

### Development Dependencies

```json
{
  "@vitejs/plugin-react": "^4.3.3",       // Vite React plugin
  "vite": "^7.2.0"                         // Build tool
}
```

### Why No Additional Libraries?

**Avoided:**
- **UI Libraries** (Material-UI, Chakra): Full control, smaller bundle
- **State Management** (Redux, Zustand): Context API sufficient
- **CSS Frameworks** (Tailwind, Bootstrap): Plain CSS preferred
- **Form Libraries** (Formik, React Hook Form): Native forms work fine
- **HTTP Client** (Axios): Supabase client includes fetch
- **Date Libraries** (date-fns, moment): Native Date API sufficient
- **Testing Libraries**: Not needed yet (Phase 1 focus)

**Result:**
- Minimal dependencies
- Faster installation
- Smaller bundle size
- Less complexity
- Easier maintenance

## 🔧 Configuration Files

### package.json
```json
{
  "name": "copilot_barcode",
  "private": true,
  "version": "0.0.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "preview": "vite preview"
  }
}
```

### vite.config.js
```javascript
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    open: true
  }
})
```

### eslint.config.js
- React recommended rules
- ES6+ support
- JSX validation

## 🚀 Performance Considerations

### Bundle Optimization
- Tree shaking enabled
- Code splitting ready
- Lazy loading support
- Minification in production

### Runtime Performance
- React.memo for expensive components
- useCallback for stable functions
- useMemo for expensive calculations
- Debouncing search inputs

### Network Performance
- Supabase client caching
- JWT token reuse
- Minimal API calls
- Efficient database queries

## 🔒 Security Considerations

### Frontend Security
- No sensitive data in code
- Environment variables for config
- XSS prevention (React escaping)
- CSRF protection
- Input validation

### Backend Security
- Row Level Security (RLS)
- JWT authentication
- Secure password hashing
- SQL injection prevention
- Rate limiting (future)

## 📊 Technology Comparison

### Why Not Other Frameworks?

#### Vue.js
- Smaller ecosystem
- Less job market demand
- Team familiarity with React

#### Angular
- Too heavy for this project
- Steeper learning curve
- More complex setup

#### Next.js
- Server-side rendering not needed
- Additional complexity
- Supabase works better with SPA

### Why Not Other BaaS?

#### Firebase
- Supabase is open source
- Better PostgreSQL vs Firestore
- Lower cost
- SQL familiarity

#### AWS Amplify
- More complex setup
- Higher cost
- Overkill for project size

## 🎓 Learning Resources

### React
- Official React Docs: https://react.dev
- React Router Docs: https://reactrouter.com

### Supabase
- Official Docs: https://supabase.com/docs
- JavaScript Client: https://supabase.com/docs/reference/javascript

### i18next
- Documentation: https://www.i18next.com
- React Integration: https://react.i18next.com

### Vite
- Guide: https://vitejs.dev/guide
- Config Reference: https://vitejs.dev/config

## 🔄 Version Update Strategy

### React
- Follow stable releases
- Test major updates in dev
- Read migration guides

### Supabase
- Auto-updates handled by Supabase
- Check breaking changes
- Update client library regularly

### Dependencies
- Monthly dependency audit
- Security updates immediately
- Major version updates cautiously

---

**Last Updated:** 2025-11-05
