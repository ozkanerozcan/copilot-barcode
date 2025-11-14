# 🏷️ Barcode Tracking System

A modern, professional web application for barcode tracking with role-based access control, beautiful UI, and comprehensive user management.

## 🎯 Quick Links

- **📚 Complete Documentation:** [`documents/`](./documents/)
- **🗄️ Database Scripts:** [`database/`](./database/)
- **📖 System Documentation:** [`documents/SYSTEM-DOCUMENTATION.md`](./documents/SYSTEM-DOCUMENTATION.md)

---

## ✨ Features

### Core Features
- 🔐 **Username-based Authentication** - Secure login system
- 👥 **Role-Based Access Control** - Admin & Operator roles
- 📊 **User Management** - Modern CRUD operations with search
- 🎨 **Modern UI** - Professional design with animations

### UI/UX
- 🌓 **Dark/Light Theme** - Persistent theme switching
- 🌍 **Multi-language** - English & Turkish (i18n)
- 📱 **Fully Responsive** - Mobile, tablet, and desktop
- 🎭 **Collapsible Sidebar** - Space-efficient navigation
- 🔔 **Toast Notifications** - Modern feedback system
- ✅ **Confirm Dialogs** - Professional confirmation modals

### Technical
- ⚡ **Fast Performance** - Vite 7.2.0 build tool
- 🔒 **Row-Level Security** - Supabase RLS policies
- 🎯 **Type Safety** - Modern JavaScript patterns
- 📦 **Modular Architecture** - Clean code structure

---

## 🚀 Quick Start

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build
```

**Development Server:** http://localhost:5173

---

## 💻 Tech Stack

**Frontend:**
- React 18.3.1
- Vite 7.2.0 (Build tool)
- React Router DOM 6.30.1
- Plain CSS (No Tailwind)
- Lucide React 0.446.0 (Icons)
- i18next 23.16.8 + react-i18next 14.1.3

**Backend:**
- Supabase (BaaS)
  - PostgreSQL Database
  - Authentication
  - Row Level Security
  - Real-time (planned)
  - Storage (planned)

---

## 📁 Project Structure

```
copilot_barcode/
├── documents/              # 📚 Complete documentation
│   ├── SYSTEM-DOCUMENTATION.md  # Master documentation
│   ├── SIDEBAR-FEATURE.md       # Sidebar feature doc
│   └── 00-12 detailed docs      # Specific topics
│
├── database/               # 🗄️ Database schemas
│   ├── schema.sql              # Database schema
│   └── fix_rls_policies.sql    # RLS policies
│
├── src/
│   ├── components/        # 🧩 React components
│   │   ├── Layout.jsx          # Main layout with sidebar
│   │   └── ProtectedRoute.jsx  # Route protection
│   │
│   ├── contexts/         # 🔄 State management
│   │   ├── AuthContext.jsx     # Authentication state
│   │   └── ThemeContext.jsx    # Theme state
│   │
│   ├── pages/            # 📄 Page components
│   │   ├── Dashboard.jsx       # Dashboard
│   │   ├── Login.jsx           # Login
│   │   ├── Users.jsx           # User management (admin)
│   │   ├── Profile.jsx         # User profile
│   │   └── Settings.jsx        # Settings
│   │
│   ├── locales/          # 🌐 Translations
│   │   ├── en.json             # English
│   │   └── tr.json             # Turkish
│   │
│   ├── config/           # ⚙️ Configuration
│   │   └── supabase.js         # Supabase client
│   │
│   ├── utils/            # 🛠️ Utilities
│   │   └── authHelpers.js      # Auth helpers
│   │
│   ├── App.jsx           # Main app component
│   ├── i18n.js           # i18n configuration
│   └── index.css         # Global styles
│
├── .env                  # 🔐 Environment variables
├── package.json          # 📦 Dependencies
├── vite.config.js        # ⚡ Vite config
├── PROJECT-SUMMARY.md    # 📋 Quick reference
└── README.md            # This file
```

---

## 🔧 Setup Instructions

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment Variables

Create or update `.env` file:

```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
VITE_SUPABASE_EMAIL_DOMAIN=barcodetracking.com
```

### 3. Set Up Database

1. Go to your Supabase project dashboard
2. Navigate to SQL Editor
3. Copy and execute `database/schema.sql`
4. Copy and execute `database/fix_rls_policies.sql`

### 4. Create First Admin User

**In Supabase Dashboard:**
1. Go to Authentication > Users
2. Click "Add User"
3. Email: `admin@barcodetracking.com`
4. Password: Choose a secure password
5. Click "Create User"

**Then in SQL Editor:**

```sql
INSERT INTO user_profiles (id, username, full_name, is_admin)
VALUES (
  (SELECT id FROM auth.users WHERE email = 'admin@barcodetracking.com'),
  'admin',
  'System Administrator',
  TRUE
);
```

### 5. Start Development Server

```bash
npm run dev
```

Application available at: `http://localhost:5173`

### 6. Login

- **Username**: `admin`
- **Password**: (password from step 4)

---

## 👥 User Roles

### Admin
- ✅ Full system access
- ✅ User management (CRUD operations)
- ✅ Can assign users to stations
- ✅ Dashboard with system statistics
- ✅ Access to all pages

### Operator
- ✅ View and edit own profile
- ✅ Operational features (planned)
- ✅ Limited analytics (planned)
- ❌ Cannot manage users
- ❌ Limited page access

---

## 🗄️ Database Schema

### Tables

#### `user_profiles`
```sql
- id (UUID, PK, FK to auth.users)
- username (TEXT, Unique)
- full_name (TEXT)
- station (UUID, FK to stations)
- is_admin (BOOLEAN)
- created_at (TIMESTAMP)
- updated_at (TIMESTAMP)
```

#### `stations`
```sql
- id (UUID, PK)
- name (TEXT, Unique)
- description (TEXT)
- created_at (TIMESTAMP)
- updated_at (TIMESTAMP)
```

### Row-Level Security (RLS)

✅ All tables have RLS enabled:
- Users can view their own profile
- Admins can view all profiles
- Only admins can create/update/delete users
- Secure by design

---

## 🔐 Authentication Flow

```
1. User enters username and password
   ↓
2. System converts username → email
   (username@barcodetracking.com)
   ↓
3. Supabase authenticates with email
   ↓
4. Fetch user profile from database
   ↓
5. Set authentication state
   ↓
6. Redirect to dashboard
```

---

## 🆕 Latest Updates

### Collapsible Sidebar (2025-11-05)

**New Feature:**
- Toggle button to collapse/expand sidebar
- Expanded: Full labels and user info
- Collapsed: Icons only with tooltips
- Smooth animations
- Saves screen space

**See:** [documents/SIDEBAR-FEATURE.md](./documents/SIDEBAR-FEATURE.md)

### Documentation Complete (2025-11-05)

**New Files:**
- `PROJECT-SUMMARY.md` - Quick reference guide
- `documents/SYSTEM-DOCUMENTATION.md` - Complete system docs
- `documents/SIDEBAR-FEATURE.md` - Sidebar feature docs
- 13 detailed documentation files

---

## 📚 Documentation

### Complete Documentation

All documentation is in the `/documents` folder:

| File | Description |
|------|-------------|
| **[PROJECT-SUMMARY.md](./PROJECT-SUMMARY.md)** | Quick reference and overview |
| **[SYSTEM-DOCUMENTATION.md](./documents/SYSTEM-DOCUMENTATION.md)** | Complete system documentation |
| [00-PROJECT-OVERVIEW.md](./documents/00-PROJECT-OVERVIEW.md) | Project goals and phases |
| [01-TECH-STACK.md](./documents/01-TECH-STACK.md) | Technology stack |
| [02-DATABASE-SCHEMA.md](./documents/02-DATABASE-SCHEMA.md) | Database design |
| [03-AUTHENTICATION.md](./documents/03-AUTHENTICATION.md) | Authentication system |
| [04-USER-MANAGEMENT.md](./documents/04-USER-MANAGEMENT.md) | User management |
| [05-FRONTEND-STRUCTURE.md](./documents/05-FRONTEND-STRUCTURE.md) | Frontend architecture |
| [06-STYLING-THEMING.md](./documents/06-STYLING-THEMING.md) | Design system |
| [07-LOCALIZATION.md](./documents/07-LOCALIZATION.md) | Multi-language |
| [08-API-REFERENCE.md](./documents/08-API-REFERENCE.md) | API endpoints |
| [09-DEVELOPMENT-GUIDE.md](./documents/09-DEVELOPMENT-GUIDE.md) | Development guide |
| [10-DEPLOYMENT.md](./documents/10-DEPLOYMENT.md) | Deployment instructions |
| [11-TROUBLESHOOTING.md](./documents/11-TROUBLESHOOTING.md) | Common issues |
| [12-FUTURE-FEATURES.md](./documents/12-FUTURE-FEATURES.md) | Roadmap |
| [SIDEBAR-FEATURE.md](./documents/SIDEBAR-FEATURE.md) | Sidebar documentation |

---

## 🚦 Development Status

### ✅ Phase 1: Authentication & User Management (COMPLETE)
- Authentication system
- User management CRUD
- Profile management
- Dark/Light theme
- Multi-language support
- Collapsible sidebar
- Complete documentation

### 🔄 Phase 2: Station Management (PLANNED)
- Station CRUD operations
- Station assignments
- Station dashboard

### 🔄 Phase 3: Barcode Tracking (PLANNED)
- Barcode scanning
- Tracking system
- History and analytics

### 🔄 Phase 4: Advanced Features (PLANNED)
- Real-time notifications
- Advanced analytics
- Report generation

---

## 🛠️ Development

### Available Scripts

```bash
npm run dev      # Start dev server (localhost:5173)
npm run build    # Build for production
npm run preview  # Preview production build
```

### Adding New Languages

1. Create new JSON in `src/locales/` (e.g., `de.json`)
2. Add translations following existing structure
3. Import and add to `src/i18n.js`

### Theme Customization

Modify CSS variables in `src/index.css`:

```css
:root {
  --color-primary: #14b8a6;
  --color-success: #10b981;
  /* ... */
}
```

---

## 🔒 Security Features

- ✅ Username-based login (email hidden)
- ✅ Row-Level Security enabled
- ✅ JWT token authentication
- ✅ Automatic token refresh
- ✅ Protected routes
- ✅ Role-based access control
- ✅ Input validation
- ✅ XSS protection
- ✅ CSRF protection
- ✅ Secure session management

**Recommendations:**
- Use HTTPS in production
- Regular password updates
- Consider 2FA for admin accounts

---

## 🐛 Troubleshooting

### Cannot Login
- Verify Supabase credentials in `.env`
- Check user exists in Supabase Auth
- Ensure user_profiles record exists

### RLS Policy Errors
- Apply fixed policies from `database/fix_rls_policies.sql`
- Check `is_admin` flag is set correctly
- Review Supabase logs

### Theme Not Persisting
- Check browser localStorage is enabled
- Clear browser cache

### Loading Screen Stuck
- Already fixed with timeout protection
- Check browser console for errors

**More Help:** See [documents/11-TROUBLESHOOTING.md](./documents/11-TROUBLESHOOTING.md)

---

## 📞 Support

**For Issues:**
1. Check documentation in `/documents` folder
2. Review troubleshooting guide
3. Check browser console for errors
4. Verify Supabase configuration

**When Reporting Issues:**
- Clear description
- Steps to reproduce
- Error messages
- Browser and OS info
- Screenshots

---

## 🎉 Highlights

What makes this project special:

✨ Username-based authentication  
🔐 Secure by design with RLS  
🎨 Beautiful UI with dark mode  
🌐 Multi-language support  
📱 Fully responsive  
📚 Comprehensive documentation  
🚀 Fast development with Vite  
🔧 Easy to extend  
🆕 Collapsible sidebar  

---

## 📜 License

Private project - All rights reserved

---

## 🙏 Acknowledgments

- React Team - Amazing framework
- Supabase Team - Excellent BaaS
- Vite Team - Lightning-fast build
- i18next Team - Powerful i18n
- Lucide - Beautiful icons
- Open Source Community

---

**Version:** 1.0.0  
**Last Updated:** 2025-11-05  
**Status:** Phase 1 Complete

---

**📖 For detailed information, see:**
- [`PROJECT-SUMMARY.md`](./PROJECT-SUMMARY.md) - Quick reference
- [`documents/SYSTEM-DOCUMENTATION.md`](./documents/SYSTEM-DOCUMENTATION.md) - Complete docs

## Project Structure

```
copilot_barcode/
├── src/
│   ├── components/
│   │   ├── Layout.jsx           # Main layout with sidebar
│   │   └── ProtectedRoute.jsx   # Route protection with role-based access
│   ├── contexts/
│   │   ├── AuthContext.jsx      # Authentication state management
│   │   └── ThemeContext.jsx     # Theme state management
│   ├── pages/
│   │   ├── Login.jsx            # Login page
│   │   ├── Dashboard.jsx        # Dashboard page
│   │   ├── Users.jsx            # User management (Admin only)
│   │   ├── Profile.jsx          # User profile page
│   │   └── Settings.jsx         # Settings page
│   ├── utils/
│   │   └── authHelpers.js       # Username/email conversion utilities
│   ├── locales/
│   │   ├── en.json              # English translations
│   │   └── tr.json              # Turkish translations
│   ├── config/
│   │   └── supabase.js          # Supabase client configuration
│   ├── App.jsx                  # Main app component with routing
│   ├── main.jsx                 # App entry point
│   └── i18n.js                  # i18n configuration
├── database/
│   └── schema.sql               # Database schema and RLS policies
├── .env                         # Environment variables
├── package.json
├── tailwind.config.js
└── vite.config.js
```

## 🔧 Setup Instructions

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment Variables

Create or update `.env` file:

```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
VITE_SUPABASE_EMAIL_DOMAIN=barcodetracking.com
```

### 3. Set Up Database

1. Go to your Supabase project dashboard
2. Navigate to SQL Editor
3. Copy and execute `database/schema.sql`
4. Copy and execute `database/fix_rls_policies.sql`

### 4. Create First Admin User

**In Supabase Dashboard:**
1. Go to Authentication > Users
2. Click "Add User"
3. Email: `admin@barcodetracking.com`
4. Password: Choose a secure password
5. Click "Create User"

**Then in SQL Editor:**

```sql
INSERT INTO user_profiles (id, username, full_name, is_admin)
VALUES (
  (SELECT id FROM auth.users WHERE email = 'admin@barcodetracking.com'),
  'admin',
  'System Administrator',
  TRUE
);
```

### 5. Start Development Server

```bash
npm run dev
```

Application available at: `http://localhost:5173`

### 6. Login

- **Username**: `admin`
- **Password**: (password from step 4)

---
