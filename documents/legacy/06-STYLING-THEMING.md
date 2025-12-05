# Styling & Theming - Complete Documentation

## 🎨 Styling Approach

### Why Plain CSS?

**Advantages:**
- ✅ No build dependencies
- ✅ Full control over styles
- ✅ Smaller bundle size
- ✅ Native browser support
- ✅ CSS custom properties (variables)
- ✅ No learning curve
- ✅ Easy debugging
- ✅ Framework agnostic

**vs CSS-in-JS:**
- No runtime overhead
- No style injection
- Better performance
- Simpler debugging

**vs Tailwind CSS:**
- More readable HTML
- Reusable components
- Custom design system
- No utility class bloat

## 🌈 Theme System

### Implementation

**Theme Provider (ThemeContext.jsx):**
```javascript
const ThemeContext = createContext()

export const ThemeProvider = ({ children }) => {
  const [theme, setTheme] = useState(
    localStorage.getItem('theme') || 'light'
  )

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
    localStorage.setItem('theme', theme)
  }, [theme])

  const toggleTheme = () => {
    setTheme(prev => prev === 'light' ? 'dark' : 'light')
  }

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  )
}
```

**HTML Attribute:**
```html
<html data-theme="light">  <!-- or data-theme="dark" -->
```

### CSS Variables

**index.css:**
```css
:root {
  /* Light Theme (Default) */
  --background: #ffffff;
  --surface: #f8f9fa;
  --surface-hover: #e9ecef;
  --border: #dee2e6;
  
  --text-primary: #1a1a1a;
  --text-secondary: #6c757d;
  --text-tertiary: #adb5bd;
  
  --primary: #2563eb;
  --primary-hover: #1e40af;
  --primary-light: #dbeafe;
  
  --success: #10b981;
  --success-light: #d1fae5;
  
  --danger: #ef4444;
  --danger-light: #fee2e2;
  
  --warning: #f59e0b;
  --warning-light: #fef3c7;
  
  --shadow-sm: 0 1px 2px rgba(0, 0, 0, 0.05);
  --shadow-md: 0 4px 6px rgba(0, 0, 0, 0.1);
  --shadow-lg: 0 10px 15px rgba(0, 0, 0, 0.1);
  
  --radius-sm: 4px;
  --radius-md: 8px;
  --radius-lg: 12px;
  --radius-full: 9999px;
  
  --transition: all 0.2s ease;
}

[data-theme="dark"] {
  /* Dark Theme */
  --background: #1a1a1a;
  --surface: #2d2d2d;
  --surface-hover: #404040;
  --border: #404040;
  
  --text-primary: #ffffff;
  --text-secondary: #a0a0a0;
  --text-tertiary: #707070;
  
  --primary: #3b82f6;
  --primary-hover: #2563eb;
  --primary-light: #1e3a8a;
  
  --success: #059669;
  --success-light: #064e3b;
  
  --danger: #dc2626;
  --danger-light: #7f1d1d;
  
  --warning: #d97706;
  --warning-light: #78350f;
  
  --shadow-sm: 0 1px 2px rgba(0, 0, 0, 0.3);
  --shadow-md: 0 4px 6px rgba(0, 0, 0, 0.4);
  --shadow-lg: 0 10px 15px rgba(0, 0, 0, 0.5);
}
```

### Usage in Components

```css
.button {
  background: var(--primary);
  color: var(--text-primary);
  border-radius: var(--radius-md);
  box-shadow: var(--shadow-sm);
  transition: var(--transition);
}

.button:hover {
  background: var(--primary-hover);
  box-shadow: var(--shadow-md);
}
```

### Theme Toggle Button

```javascript
const ThemeToggle = () => {
  const { theme, toggleTheme } = useTheme()
  
  return (
    <button onClick={toggleTheme} className="theme-toggle">
      {theme === 'light' ? <Moon size={20} /> : <Sun size={20} />}
    </button>
  )
}
```

## 🎨 Color Palette

### Light Theme

| Name | Hex | Usage |
|------|-----|-------|
| Background | #ffffff | Page background |
| Surface | #f8f9fa | Cards, modals |
| Border | #dee2e6 | Borders, dividers |
| Text Primary | #1a1a1a | Main text |
| Text Secondary | #6c757d | Secondary text |
| Primary | #2563eb | Buttons, links |
| Success | #10b981 | Success states |
| Danger | #ef4444 | Error states |
| Warning | #f59e0b | Warning states |

### Dark Theme

| Name | Hex | Usage |
|------|-----|-------|
| Background | #1a1a1a | Page background |
| Surface | #2d2d2d | Cards, modals |
| Border | #404040 | Borders, dividers |
| Text Primary | #ffffff | Main text |
| Text Secondary | #a0a0a0 | Secondary text |
| Primary | #3b82f6 | Buttons, links |
| Success | #059669 | Success states |
| Danger | #dc2626 | Error states |
| Warning | #d97706 | Warning states |

## 📏 Typography

### Font Family

```css
body {
  font-family: system-ui, -apple-system, BlinkMacSystemFont, 
               'Segoe UI', Roboto, 'Helvetica Neue', Arial, 
               sans-serif;
}
```

**Why System Fonts?**
- ✅ Native look and feel
- ✅ No web font loading
- ✅ Best performance
- ✅ Optimal readability
- ✅ Zero bytes transferred

### Font Sizes

```css
:root {
  --text-xs: 0.75rem;    /* 12px */
  --text-sm: 0.875rem;   /* 14px */
  --text-base: 1rem;     /* 16px */
  --text-lg: 1.125rem;   /* 18px */
  --text-xl: 1.25rem;    /* 20px */
  --text-2xl: 1.5rem;    /* 24px */
  --text-3xl: 1.875rem;  /* 30px */
  --text-4xl: 2.25rem;   /* 36px */
}
```

### Font Weights

```css
:root {
  --font-light: 300;
  --font-normal: 400;
  --font-medium: 500;
  --font-semibold: 600;
  --font-bold: 700;
}
```

### Headings

```css
h1 {
  font-size: var(--text-4xl);
  font-weight: var(--font-bold);
  line-height: 1.2;
}

h2 {
  font-size: var(--text-3xl);
  font-weight: var(--font-semibold);
  line-height: 1.3;
}

h3 {
  font-size: var(--text-2xl);
  font-weight: var(--font-semibold);
  line-height: 1.4;
}

h4 {
  font-size: var(--text-xl);
  font-weight: var(--font-medium);
  line-height: 1.5;
}
```

## 📐 Spacing System

### Spacing Scale

```css
:root {
  --space-0: 0;
  --space-1: 0.25rem;   /* 4px */
  --space-2: 0.5rem;    /* 8px */
  --space-3: 0.75rem;   /* 12px */
  --space-4: 1rem;      /* 16px */
  --space-5: 1.25rem;   /* 20px */
  --space-6: 1.5rem;    /* 24px */
  --space-8: 2rem;      /* 32px */
  --space-10: 2.5rem;   /* 40px */
  --space-12: 3rem;     /* 48px */
  --space-16: 4rem;     /* 64px */
  --space-20: 5rem;     /* 80px */
}
```

### Usage

```css
.card {
  padding: var(--space-6);
  margin-bottom: var(--space-4);
  gap: var(--space-3);
}
```

## 🔲 Component Styles

### Buttons

```css
.btn {
  padding: var(--space-2) var(--space-4);
  border-radius: var(--radius-md);
  font-weight: var(--font-medium);
  transition: var(--transition);
  cursor: pointer;
  border: none;
  outline: none;
}

.btn-primary {
  background: var(--primary);
  color: white;
}

.btn-primary:hover {
  background: var(--primary-hover);
  box-shadow: var(--shadow-md);
}

.btn-secondary {
  background: var(--surface);
  color: var(--text-primary);
  border: 1px solid var(--border);
}

.btn-danger {
  background: var(--danger);
  color: white;
}
```

### Forms

```css
.form-group {
  margin-bottom: var(--space-4);
}

.form-label {
  display: block;
  margin-bottom: var(--space-2);
  font-weight: var(--font-medium);
  color: var(--text-primary);
}

.form-input {
  width: 100%;
  padding: var(--space-3);
  border: 1px solid var(--border);
  border-radius: var(--radius-md);
  background: var(--surface);
  color: var(--text-primary);
  transition: var(--transition);
}

.form-input:focus {
  outline: none;
  border-color: var(--primary);
  box-shadow: 0 0 0 3px var(--primary-light);
}
```

### Cards

```css
.card {
  background: var(--surface);
  border-radius: var(--radius-lg);
  padding: var(--space-6);
  box-shadow: var(--shadow-sm);
  transition: var(--transition);
}

.card:hover {
  box-shadow: var(--shadow-md);
}
```

### Tables

```css
.table {
  width: 100%;
  border-collapse: collapse;
  background: var(--surface);
  border-radius: var(--radius-lg);
  overflow: hidden;
}

.table th {
  background: var(--surface-hover);
  padding: var(--space-4);
  text-align: left;
  font-weight: var(--font-semibold);
  color: var(--text-primary);
}

.table td {
  padding: var(--space-4);
  border-top: 1px solid var(--border);
  color: var(--text-primary);
}

.table tr:hover {
  background: var(--surface-hover);
}
```

## 📱 Responsive Design

### Breakpoints

```css
/* Mobile First Approach */

/* Mobile (default) */
@media (min-width: 0px) {
  /* Styles for all devices */
}

/* Tablet */
@media (min-width: 768px) {
  .sidebar {
    display: block;
  }
  .mobile-menu {
    display: none;
  }
}

/* Desktop */
@media (min-width: 1024px) {
  .container {
    max-width: 1200px;
  }
}

/* Large Desktop */
@media (min-width: 1280px) {
  .container {
    max-width: 1400px;
  }
}
```

### Mobile Menu

```css
/* Mobile: Hamburger menu */
@media (max-width: 767px) {
  .sidebar {
    position: fixed;
    left: -100%;
    transition: left 0.3s ease;
  }
  
  .sidebar.open {
    left: 0;
  }
  
  .mobile-menu-button {
    display: block;
  }
}
```

## ✨ Animations

### Transitions

```css
:root {
  --transition-fast: 0.1s ease;
  --transition-base: 0.2s ease;
  --transition-slow: 0.3s ease;
}

.button {
  transition: all var(--transition-base);
}

.modal {
  transition: opacity var(--transition-slow);
}
```

### Keyframe Animations

```css
@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(-10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.modal {
  animation: fadeIn var(--transition-slow);
}

@keyframes spin {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}

.spinner {
  animation: spin 1s linear infinite;
}
```

## 🎭 CSS Organization

### File Structure

```
src/
├── index.css          # Global styles, reset, variables
└── App.css            # Component styles
```

### index.css Structure

```css
/* 1. CSS Reset & Base Styles */
* { margin: 0; padding: 0; box-sizing: border-box; }

/* 2. CSS Variables */
:root { /* Light theme variables */ }
[data-theme="dark"] { /* Dark theme variables */ }

/* 3. Global Styles */
body { /* Body styles */ }
h1, h2, h3 { /* Heading styles */ }

/* 4. Utility Classes */
.text-center { text-align: center; }
.flex { display: flex; }
```

### App.css Structure

```css
/* 1. Layout Components */
.layout { /* ... */ }
.sidebar { /* ... */ }
.header { /* ... */ }

/* 2. Page Components */
.login-container { /* ... */ }
.dashboard { /* ... */ }

/* 3. UI Components */
.button { /* ... */ }
.card { /* ... */ }
.modal { /* ... */ }

/* 4. Form Components */
.form-group { /* ... */ }
.form-input { /* ... */ }

/* 5. Table Components */
.table { /* ... */ }

/* 6. Utility Components */
.badge { /* ... */ }
.spinner { /* ... */ }
```

### BEM Naming (Optional)

```css
/* Block */
.user-card { }

/* Element */
.user-card__avatar { }
.user-card__name { }
.user-card__role { }

/* Modifier */
.user-card--admin { }
.user-card--highlighted { }
```

## 🔧 CSS Best Practices

### 1. Use CSS Variables
```css
/* Good */
.button {
  background: var(--primary);
}

/* Bad */
.button {
  background: #2563eb;
}
```

### 2. Avoid !important
```css
/* Good */
.button.primary {
  background: var(--primary);
}

/* Bad */
.button {
  background: gray !important;
}
```

### 3. Mobile First
```css
/* Good */
.sidebar {
  display: none; /* Mobile */
}

@media (min-width: 768px) {
  .sidebar {
    display: block; /* Tablet+ */
  }
}
```

### 4. Consistent Naming
```css
/* Good */
.user-profile-card
.user-profile-header
.user-profile-body

/* Bad */
.userProfileCard
.UserProfile-header
.user_profile_body
```

---

**Last Updated:** 2025-11-05
