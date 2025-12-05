# Development Guide - Getting Started & Workflows

## 🚀 Quick Start

### Prerequisites

- **Node.js** 18.0.0 or higher
- **npm** 9.0.0 or higher (or yarn/pnpm)
- **Git** for version control
- **Modern browser** (Chrome, Firefox, Edge, Safari)
- **Supabase account** (already configured)

### Installation

```bash
# 1. Clone repository (if using git)
git clone <repository-url>
cd copilot_barcode

# 2. Install dependencies
npm install

# 3. Create .env file
cp .env.example .env

# 4. Update .env with your values
VITE_SUPABASE_URL=your-supabase-url
VITE_SUPABASE_ANON_KEY=your-anon-key
VITE_SUPABASE_EMAIL_DOMAIN=barcodetracking.com

# 5. Start development server
npm run dev
```

### First Run

1. **Start dev server:** `npm run dev`
2. **Open browser:** `http://localhost:5173`
3. **Login:** Use your admin credentials
4. **Explore:** Navigate through the app

## 📝 Available Scripts

### Development

```bash
# Start development server with HMR
npm run dev

# Server will start at http://localhost:5173
```

**Features:**
- Hot Module Replacement (HMR)
- Fast refresh on save
- Source maps enabled
- Console errors displayed

### Production Build

```bash
# Build for production
npm run build

# Output directory: dist/
```

**What happens:**
- Code minification
- Tree shaking
- Asset optimization
- Source map generation (optional)

### Preview Production Build

```bash
# Preview production build locally
npm run preview

# Server will start at http://localhost:4173
```

**Use Case:**
- Test production build before deployment
- Verify optimizations
- Check for build issues

## 🏗️ Development Workflow

### Daily Workflow

1. **Pull latest changes**
   ```bash
   git pull origin main
   ```

2. **Create feature branch**
   ```bash
   git checkout -b feature/my-feature
   ```

3. **Start development server**
   ```bash
   npm run dev
   ```

4. **Make changes**
   - Edit code
   - Save file
   - Browser auto-refreshes

5. **Test changes**
   - Manual testing
   - Check console for errors
   - Test in different browsers

6. **Commit changes**
   ```bash
   git add .
   git commit -m "feat: add new feature"
   ```

7. **Push to remote**
   ```bash
   git push origin feature/my-feature
   ```

### Feature Development

1. **Plan the feature**
   - Define requirements
   - Design UI/UX
   - Plan database changes

2. **Database changes** (if needed)
   - Create migration SQL
   - Test in Supabase dashboard
   - Update schema documentation

3. **Frontend implementation**
   - Create/modify components
   - Add translations
   - Style components

4. **Testing**
   - Manual testing
   - Test edge cases
   - Test error scenarios

5. **Documentation**
   - Update relevant docs
   - Add code comments
   - Update changelog

### Bug Fix Workflow

1. **Reproduce bug**
   - Find exact steps
   - Check console for errors
   - Note expected vs actual behavior

2. **Create bug fix branch**
   ```bash
   git checkout -b bugfix/issue-description
   ```

3. **Identify root cause**
   - Use browser DevTools
   - Add console.log statements
   - Check network tab

4. **Fix the bug**
   - Make minimal changes
   - Test thoroughly
   - Verify no side effects

5. **Commit and push**
   ```bash
   git add .
   git commit -m "fix: resolve issue description"
   git push origin bugfix/issue-description
   ```

## 🔍 Debugging

### Browser DevTools

**Console:**
- View console.log output
- Check for errors
- Inspect warnings

**Network:**
- Monitor API calls
- Check request/response
- View headers and payload

**React DevTools:**
```bash
# Install React DevTools browser extension
# Chrome: https://chrome.google.com/webstore (search "React DevTools")
# Firefox: https://addons.mozilla.org (search "React DevTools")
```

**Features:**
- Inspect component tree
- View props and state
- Track re-renders
- Profile performance

### Common Debug Techniques

**1. Console Logging:**
```javascript
console.log('User data:', user)
console.error('Error occurred:', error)
console.warn('Warning:', warning)
console.table(arrayOfObjects)
```

**2. Debugger Statement:**
```javascript
const handleSubmit = () => {
  debugger  // Pause execution here
  // Code execution will stop
}
```

**3. React DevTools:**
- Inspect component props
- View component state
- Trace component updates

**4. Network Monitoring:**
- Check Supabase API calls
- Verify request payload
- Inspect response data

**5. Supabase Dashboard:**
- Query database directly
- Check RLS policies
- View auth users

### Common Issues

**Issue:** Changes not reflecting

**Solutions:**
- Hard refresh (Ctrl + Shift + R)
- Clear browser cache
- Restart dev server
- Check file saved

**Issue:** Module not found

**Solutions:**
```bash
# Reinstall dependencies
rm -rf node_modules
npm install
```

**Issue:** Port already in use

**Solutions:**
```bash
# Kill process on port 5173
npx kill-port 5173

# Or use different port
npm run dev -- --port 3000
```

## 📁 Project Structure Guidelines

### Component Organization

```
src/components/
├── common/          # Reusable components
│   ├── Button.jsx
│   ├── Modal.jsx
│   └── Card.jsx
├── layout/          # Layout components
│   ├── Header.jsx
│   ├── Sidebar.jsx
│   └── Footer.jsx
└── features/        # Feature-specific components
    ├── user/
    └── dashboard/
```

### Page Organization

```
src/pages/
├── Dashboard.jsx
├── Users.jsx
├── Profile.jsx
└── Settings.jsx
```

**Each page:**
- Fetches own data
- Manages own state
- Renders layout + content

### Style Organization

```
src/styles/
├── index.css        # Global styles
├── App.css          # Component styles
└── variables.css    # CSS variables (optional)
```

## 🎨 Code Style

### JavaScript Style

**Naming:**
```javascript
// PascalCase for components
const UserProfile = () => {}

// camelCase for variables/functions
const fetchUserData = async () => {}
const userData = {}

// UPPER_CASE for constants
const API_URL = 'https://api.example.com'
```

**Functions:**
```javascript
// Arrow functions for components
const Component = () => {
  return <div>Content</div>
}

// Named functions for utilities
function calculateTotal(items) {
  return items.reduce((sum, item) => sum + item.price, 0)
}
```

**Async/Await:**
```javascript
// ✅ Good: Async/await
const fetchData = async () => {
  try {
    const { data, error } = await supabase.from('table').select('*')
    if (error) throw error
    return data
  } catch (error) {
    console.error(error)
  }
}

// ❌ Bad: Promise chains
const fetchData = () => {
  supabase.from('table').select('*')
    .then(({ data, error }) => {
      if (error) throw error
      return data
    })
    .catch(error => console.error(error))
}
```

### React Style

**Hooks Order:**
```javascript
const Component = () => {
  // 1. Context hooks
  const { user } = useAuth()
  const { theme } = useTheme()
  
  // 2. State hooks
  const [data, setData] = useState([])
  const [loading, setLoading] = useState(true)
  
  // 3. Ref hooks
  const inputRef = useRef(null)
  
  // 4. Effect hooks
  useEffect(() => {
    fetchData()
  }, [])
  
  // 5. Memoization hooks
  const expensiveValue = useMemo(() => compute(data), [data])
  const stableCallback = useCallback(() => {}, [])
  
  // 6. Functions
  const handleSubmit = () => {}
  
  // 7. Render
  return <div>...</div>
}
```

**Component Structure:**
```javascript
// 1. Imports
import { useState, useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { supabase } from '../config/supabase'

// 2. Component
const Component = () => {
  // Hooks
  // Functions
  // Render
}

// 3. Export
export default Component
```

### CSS Style

**BEM-like Naming:**
```css
/* Block */
.user-card {}

/* Element */
.user-card__header {}
.user-card__body {}

/* Modifier */
.user-card--highlighted {}
.user-card--admin {}
```

**Variables:**
```css
/* Use CSS variables */
.button {
  background: var(--primary);
  color: var(--text-primary);
}

/* Not hardcoded values */
.button {
  background: #2563eb;
  color: #1a1a1a;
}
```

## 🧪 Testing Checklist

### Before Committing

- [ ] Code runs without errors
- [ ] No console warnings
- [ ] Functionality works as expected
- [ ] Tested in Chrome/Firefox
- [ ] Responsive design works
- [ ] Dark mode works
- [ ] Translations work (EN/TR)
- [ ] No hardcoded text
- [ ] Code formatted consistently

### Before Deploying

- [ ] Production build successful
- [ ] Preview build works
- [ ] All features tested
- [ ] Database migrations applied
- [ ] Environment variables set
- [ ] Documentation updated
- [ ] Changelog updated

## 📚 Learning Resources

### React
- [Official Docs](https://react.dev)
- [React Hooks](https://react.dev/reference/react)

### Supabase
- [Official Docs](https://supabase.com/docs)
- [JavaScript Client](https://supabase.com/docs/reference/javascript)

### Vite
- [Getting Started](https://vitejs.dev/guide/)
- [Config Reference](https://vitejs.dev/config/)

### i18next
- [Documentation](https://www.i18next.com)
- [React i18next](https://react.i18next.com)

---

**Last Updated:** 2025-11-05
