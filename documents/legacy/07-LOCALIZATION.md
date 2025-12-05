# Localization (i18n) - Complete Documentation

## 🌍 Overview

The application supports multiple languages using i18next and react-i18next. Currently supports English (en) and Turkish (tr) with easy extensibility for additional languages.

## 📚 Tech Stack

**Libraries:**
- `i18next` v23.16.8 - Core i18n framework
- `react-i18next` v14.1.3 - React integration

**Why i18next?**
- ✅ Industry standard
- ✅ Runtime language switching
- ✅ Nested translations
- ✅ Interpolation support
- ✅ Pluralization support
- ✅ Rich ecosystem
- ✅ TypeScript support

## 🔧 Configuration

### i18n.js

```javascript
import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import en from './locales/en.json'
import tr from './locales/tr.json'

const savedLanguage = localStorage.getItem('i18nextLng') || 'en'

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
      escapeValue: false  // React already escapes
    }
  })

export default i18n
```

**Configuration Options:**
- `resources`: Translation files
- `lng`: Current language
- `fallbackLng`: Fallback if translation missing
- `interpolation.escapeValue`: Auto-escape HTML (false for React)

### Translation Files

**Structure:**
```
src/
└── locales/
    ├── en.json    # English translations
    └── tr.json    # Turkish translations
```

**en.json:**
```json
{
  "common": {
    "login": "Login",
    "logout": "Logout",
    "username": "Username",
    "password": "Password",
    "save": "Save",
    "cancel": "Cancel"
  },
  "auth": {
    "loginTitle": "Login to Barcode Tracking",
    "invalidCredentials": "Invalid username or password"
  },
  "dashboard": {
    "title": "Dashboard",
    "welcome": "Welcome"
  }
}
```

**tr.json:**
```json
{
  "common": {
    "login": "Giriş",
    "logout": "Çıkış",
    "username": "Kullanıcı Adı",
    "password": "Şifre",
    "save": "Kaydet",
    "cancel": "İptal"
  },
  "auth": {
    "loginTitle": "Barkod Takip Sistemi'ne Giriş",
    "invalidCredentials": "Geçersiz kullanıcı adı veya şifre"
  },
  "dashboard": {
    "title": "Ana Sayfa",
    "welcome": "Hoş Geldiniz"
  }
}
```

## 🎯 Usage in Components

### Basic Usage

```javascript
import { useTranslation } from 'react-i18next'

const Component = () => {
  const { t } = useTranslation()

  return (
    <div>
      <h1>{t('dashboard.title')}</h1>
      <p>{t('dashboard.welcome')}</p>
      <button>{t('common.save')}</button>
    </div>
  )
}
```

### With Variables (Interpolation)

**Translation:**
```json
{
  "welcome": "Welcome, {{name}}!",
  "itemCount": "You have {{count}} items"
}
```

**Usage:**
```javascript
const { t } = useTranslation()

<p>{t('welcome', { name: 'John' })}</p>
// Output: "Welcome, John!"

<p>{t('itemCount', { count: 5 })}</p>
// Output: "You have 5 items"
```

### With Pluralization

**Translation:**
```json
{
  "item": "item",
  "item_plural": "items",
  "message": "{{count}} item",
  "message_plural": "{{count}} items"
}
```

**Usage:**
```javascript
const { t } = useTranslation()

<p>{t('message', { count: 1 })}</p>
// Output: "1 item"

<p>{t('message', { count: 5 })}</p>
// Output: "5 items"
```

### With HTML Content

**Not Recommended (Security Risk):**
```javascript
// ❌ Avoid dangerouslySetInnerHTML
<div dangerouslySetInnerHTML={{ __html: t('key') }} />
```

**Recommended (Safe):**
```javascript
// ✅ Use Trans component for rich text
import { Trans } from 'react-i18next'

<Trans i18nKey="message">
  Hello <strong>{{name}}</strong>!
</Trans>
```

## 🔄 Language Switching

### Language Toggle Button

```javascript
import { useTranslation } from 'react-i18next'
import { Globe } from 'lucide-react'

const LanguageToggle = () => {
  const { i18n } = useTranslation()

  const toggleLanguage = () => {
    const newLang = i18n.language === 'en' ? 'tr' : 'en'
    i18n.changeLanguage(newLang)
  }

  return (
    <button onClick={toggleLanguage} className="language-toggle">
      <Globe size={20} />
      <span>{i18n.language === 'en' ? 'TR' : 'EN'}</span>
    </button>
  )
}
```

### Dropdown Language Selector

```javascript
const LanguageSelector = () => {
  const { i18n } = useTranslation()

  return (
    <select 
      value={i18n.language} 
      onChange={(e) => i18n.changeLanguage(e.target.value)}
    >
      <option value="en">English</option>
      <option value="tr">Türkçe</option>
    </select>
  )
}
```

### Persistence

Language preference is automatically saved to localStorage by i18next:

```javascript
// Automatic by i18next
localStorage.setItem('i18nextLng', 'en')

// On app load
const savedLanguage = localStorage.getItem('i18nextLng') || 'en'
i18n.changeLanguage(savedLanguage)
```

## 📋 Translation Keys Structure

### Recommended Organization

```json
{
  "common": {
    // Common words used across app
    "save": "Save",
    "cancel": "Cancel",
    "delete": "Delete"
  },
  "auth": {
    // Authentication related
    "loginTitle": "Login",
    "invalidCredentials": "Invalid credentials"
  },
  "navigation": {
    // Navigation items
    "dashboard": "Dashboard",
    "users": "Users"
  },
  "pages": {
    // Page-specific translations
    "dashboard": {
      "title": "Dashboard",
      "welcome": "Welcome"
    },
    "users": {
      "title": "User Management",
      "createUser": "Create User"
    }
  },
  "errors": {
    // Error messages
    "network": "Network error",
    "notFound": "Not found"
  },
  "validation": {
    // Form validation messages
    "required": "This field is required",
    "minLength": "Minimum length is {{min}}"
  }
}
```

### Naming Conventions

**Good:**
```json
{
  "users": {
    "title": "User Management",
    "createButton": "Create User",
    "editButton": "Edit User",
    "deleteButton": "Delete User",
    "confirmDelete": "Are you sure?"
  }
}
```

**Bad:**
```json
{
  "usersPageTitle": "User Management",
  "createUserBtn": "Create User",
  "editUserButton": "Edit User",
  "delete_user": "Delete User"
}
```

**Rules:**
- Use camelCase for keys
- Group related translations
- Be descriptive but concise
- Use consistent naming patterns

## 🌐 Supported Languages

### Currently Implemented

| Code | Language | Status | Completeness |
|------|----------|--------|--------------|
| en | English | ✅ Active | 100% |
| tr | Turkish | ✅ Active | 100% |

### Adding New Language

1. **Create translation file:**
```bash
touch src/locales/de.json
```

2. **Add translations:**
```json
{
  "common": {
    "login": "Anmelden",
    "logout": "Abmelden",
    ...
  }
}
```

3. **Import in i18n.js:**
```javascript
import de from './locales/de.json'

i18n.init({
  resources: {
    en: { translation: en },
    tr: { translation: tr },
    de: { translation: de }  // Add new language
  }
})
```

4. **Update language selector:**
```javascript
<option value="de">Deutsch</option>
```

## 🔍 Best Practices

### 1. Extract All Text

```javascript
// ❌ Bad: Hardcoded text
<button>Save Changes</button>

// ✅ Good: Translated text
<button>{t('common.saveChanges')}</button>
```

### 2. Use Namespaces

```javascript
// Group related translations
{
  "users": {
    "title": "...",
    "list": "...",
    "create": "..."
  },
  "auth": {
    "login": "...",
    "logout": "..."
  }
}
```

### 3. Avoid Over-Nesting

```javascript
// ❌ Too nested
t('pages.dashboard.sections.stats.users.count')

// ✅ Balanced
t('dashboard.userCount')
```

### 4. Handle Missing Translations

```javascript
// i18next config
i18n.init({
  fallbackLng: 'en',
  // Show key if translation missing
  parseMissingKeyHandler: (key) => {
    console.warn(`Missing translation: ${key}`)
    return key
  }
})
```

### 5. Date/Time Formatting

```javascript
import { format } from 'date-fns'
import { enUS, tr } from 'date-fns/locale'

const { i18n } = useTranslation()
const locale = i18n.language === 'tr' ? tr : enUS

format(new Date(), 'PPP', { locale })
// en: January 1, 2025
// tr: 1 Ocak 2025
```

### 6. Number Formatting

```javascript
const { i18n } = useTranslation()

const number = 1234.56

// Format according to locale
const formatted = new Intl.NumberFormat(i18n.language, {
  style: 'currency',
  currency: 'USD'
}).format(number)

// en: $1,234.56
// tr: 1.234,56 $
```

## 🐛 Common Issues

### Issue 1: Translation Not Updating

**Cause:** Component not re-rendering on language change

**Solution:** Use `useTranslation` hook
```javascript
// ✅ Good: Hook triggers re-render
const { t } = useTranslation()

// ❌ Bad: Direct import
import i18n from './i18n'
i18n.t('key')  // Won't update on language change
```

### Issue 2: Missing Translation

**Symptom:** Key displayed instead of translation

**Solution:**
```javascript
// Check if key exists
const hasTranslation = i18n.exists('key')

// Provide fallback
t('key', 'Default text')

// Or handle in config
i18n.init({
  returnEmptyString: false,
  returnNull: false
})
```

### Issue 3: Translation Not Loading

**Cause:** Async loading of translations

**Solution:** Use Suspense
```javascript
import { Suspense } from 'react'

<Suspense fallback={<div>Loading...</div>}>
  <App />
</Suspense>
```

## 📊 Translation Coverage

### Check Coverage

```javascript
// Count keys
const countKeys = (obj, count = 0) => {
  Object.values(obj).forEach(val => {
    if (typeof val === 'object') {
      count = countKeys(val, count)
    } else {
      count++
    }
  })
  return count
}

const enKeys = countKeys(en)
const trKeys = countKeys(tr)

console.log(`EN: ${enKeys} keys`)
console.log(`TR: ${trKeys} keys`)
console.log(`Coverage: ${(trKeys / enKeys * 100).toFixed(2)}%`)
```

### Find Missing Translations

```javascript
const findMissing = (source, target, path = '') => {
  Object.keys(source).forEach(key => {
    const newPath = path ? `${path}.${key}` : key
    
    if (!(key in target)) {
      console.log(`Missing: ${newPath}`)
    } else if (typeof source[key] === 'object') {
      findMissing(source[key], target[key], newPath)
    }
  })
}

findMissing(en, tr)
```

## 🚀 Future Enhancements

### Planned Features

1. **Additional Languages**
   - German (de)
   - Spanish (es)
   - French (fr)
   - Arabic (ar)

2. **RTL Support**
   - Right-to-left languages
   - Automatic direction switching
   - RTL-specific styles

3. **Translation Management**
   - Admin panel for translations
   - In-context editing
   - Translation memory
   - Machine translation integration

4. **Advanced Features**
   - Context-aware translations
   - Gender-specific translations
   - Locale-specific formatting
   - Translation analytics

---

**Last Updated:** 2025-11-05
