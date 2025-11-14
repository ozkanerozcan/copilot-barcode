# Barcode Tracking System - Project Overview

## 📋 Project Information

**Project Name**: Barcode Tracking System  
**Version**: 0.0.0  
**Status**: Phase 1 - Authentication System Completed  
**Tech Stack**: React + Vite + Supabase  
**Language**: JavaScript (No TypeScript)  
**Created**: 2025  
**Last Updated**: 2025-11-05

## 🎯 Project Goal

Build a comprehensive barcode tracking web application with role-based access control (RBAC), multi-language support, and dark/light theme. The system will allow administrators to manage users and stations while operators can perform barcode tracking operations.

## 📊 Development Phases

### ✅ Phase 1: Authentication System (COMPLETED)
- [x] User authentication with username-based login
- [x] Role-based access control (Admin/Operator)
- [x] User management (CRUD)
- [x] Profile management
- [x] Light/Dark theme
- [x] Multi-language support (EN/TR)
- [x] Protected routes
- [x] Session management
- [x] Fixed loading screen issues

### 🔄 Phase 2: Station Management (PLANNED)
- [ ] Station CRUD operations
- [ ] Station assignment to operators
- [ ] Station dashboard
- [ ] Station analytics

### 🔄 Phase 3: Barcode Tracking (PLANNED)
- [ ] Barcode scanning interface
- [ ] Barcode generation
- [ ] Barcode tracking history
- [ ] Real-time tracking updates
- [ ] Barcode analytics

### 🔄 Phase 4: Advanced Features (PLANNED)
- [ ] Notifications system
- [ ] Advanced analytics
- [ ] Report generation
- [ ] Data export
- [ ] System logs
- [ ] Activity tracking

## 🏗️ Architecture

### Frontend
- **Framework**: React 18.3.1
- **Build Tool**: Vite 7.2.0
- **Routing**: React Router DOM 6.30.1
- **Styling**: Plain CSS (No Tailwind)
- **Icons**: Lucide React 0.446.0
- **State Management**: React Context API

### Backend
- **BaaS**: Supabase
- **Authentication**: Supabase Auth
- **Database**: PostgreSQL (via Supabase)
- **Storage**: Supabase Storage (future use)
- **Real-time**: Supabase Realtime (future use)

### Internationalization
- **Library**: i18next 23.16.8 + react-i18next 14.1.3
- **Languages**: English (en), Turkish (tr)
- **Default**: English

## 🔑 Key Features

### Authentication
- Username-based login (converted to email internally)
- Email format: `username@barcodetracking.com`
- Role-based access (Admin/Operator)
- Session persistence
- Automatic token refresh
- Secure logout

### User Management
- Admin can create, update, delete users
- Username is unique and immutable
- Full name and role management
- Station assignment
- Profile viewing and editing

### Theme System
- Light mode (default)
- Dark mode
- System-wide theme preference
- Persistent theme selection

### Localization
- Turkish and English support
- Runtime language switching
- Persistent language preference
- All UI elements translated

### Security
- Row Level Security (RLS) on all tables
- JWT-based authentication
- Secure password handling
- Protected API routes
- XSS protection
- CSRF protection

## 📁 Project Structure

```
copilot_barcode/
├── documents/              # Project documentation (THIS FOLDER)
├── database/               # Database schemas and migrations
│   ├── schema.sql         # Main database schema
│   └── fix_rls_policies.sql  # RLS policy fixes
├── public/                # Static assets
├── src/
│   ├── assets/           # Images, fonts, etc.
│   ├── components/       # React components
│   │   ├── Layout.jsx           # Main layout wrapper
│   │   └── ProtectedRoute.jsx  # Route protection
│   ├── config/          # Configuration files
│   │   └── supabase.js         # Supabase client config
│   ├── contexts/        # React contexts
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
│   │   └── authHelpers.js      # Auth helper functions
│   ├── App.jsx          # Main app component
│   ├── App.css          # Global styles
│   ├── i18n.js          # i18n configuration
│   ├── index.css        # Root styles
│   └── main.jsx         # Application entry point
├── .env                 # Environment variables
├── .gitignore          # Git ignore rules
├── index.html          # HTML template
├── package.json        # Dependencies
├── vite.config.js      # Vite configuration
└── eslint.config.js    # ESLint configuration
```

## 🌐 Environment Variables

```env
VITE_SUPABASE_URL=https://supabase-barcode.ozkanerozcan.com
VITE_SUPABASE_ANON_KEY=eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9...
VITE_SUPABASE_EMAIL_DOMAIN=barcodetracking.com
```

## 👥 User Roles

### Admin
- Full system access
- User management (CRUD)
- Station management
- System configuration
- View all data
- Access to all pages

### Operator
- Limited access
- Own profile management
- Barcode operations
- Assigned station access
- Limited analytics

## 🗄️ Database Schema

### Tables
1. **user_profiles** - User information and roles
2. **stations** - Station information
3. **auth.users** - Supabase auth users (managed by Supabase)

### Key Relationships
- User → Station (Many to One)
- Station → Users (One to Many)

## 🔐 Security Features

### Row Level Security (RLS)
- Enabled on all tables
- User can view own profile
- Admin can view all profiles
- Admin-only operations protected

### Authentication
- JWT tokens
- Secure session management
- Automatic token refresh
- Timeout handling

### Input Validation
- Username format validation
- Password strength requirements
- SQL injection prevention
- XSS protection

## 🎨 Design System

### Colors
- **Primary**: #2563eb (Blue)
- **Success**: #10b981 (Green)
- **Danger**: #ef4444 (Red)
- **Warning**: #f59e0b (Orange)

### Theme Variables
- Light mode background: #ffffff
- Dark mode background: #1a1a1a
- Smooth transitions between themes

### Typography
- Font Family: system-ui, -apple-system, sans-serif
- Responsive font sizes
- Accessible contrast ratios

## 📱 Responsive Design

- Mobile-first approach
- Breakpoints:
  - Mobile: < 768px
  - Tablet: 768px - 1024px
  - Desktop: > 1024px

## 🧪 Testing Strategy

### Current Testing
- Manual testing of authentication flow
- User management operations
- Theme switching
- Language switching
- Page refresh behavior

### Future Testing Plans
- Unit tests with Vitest
- Integration tests
- E2E tests with Playwright
- Performance testing

## 📚 Documentation Files

This documents folder contains:
1. `00-PROJECT-OVERVIEW.md` - This file (Project overview)
2. `01-TECH-STACK.md` - Detailed tech stack information
3. `02-DATABASE-SCHEMA.md` - Database design and relationships
4. `03-AUTHENTICATION.md` - Authentication system details
5. `04-USER-MANAGEMENT.md` - User management system
6. `05-FRONTEND-STRUCTURE.md` - Frontend architecture
7. `06-STYLING-THEMING.md` - Styling and theme system
8. `07-LOCALIZATION.md` - Multi-language support
9. `08-API-REFERENCE.md` - API endpoints and usage
10. `09-DEVELOPMENT-GUIDE.md` - Development workflow
11. `10-DEPLOYMENT.md` - Deployment instructions
12. `11-TROUBLESHOOTING.md` - Common issues and solutions
13. `12-FUTURE-FEATURES.md` - Planned features and roadmap

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ installed
- npm or yarn package manager
- Supabase account
- Modern web browser

### Installation
```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

### Default Admin Login
- Username: `admin`
- Password: (Set in Supabase)

## 🔄 Git Workflow

### Branches
- `main` - Production-ready code
- `develop` - Development branch
- `feature/*` - Feature branches
- `bugfix/*` - Bug fix branches

### Commit Convention
- `feat:` - New feature
- `fix:` - Bug fix
- `docs:` - Documentation changes
- `style:` - Code style changes
- `refactor:` - Code refactoring
- `test:` - Test additions/changes
- `chore:` - Build/config changes

## 📞 Support

For issues, questions, or contributions:
1. Check documentation in `documents/` folder
2. Review `TROUBLESHOOTING.md`
3. Check existing issues
4. Create new issue with details

## 📝 License

Private project - All rights reserved

## 🎉 Acknowledgments

- React team for excellent framework
- Supabase team for amazing BaaS platform
- Vite team for fast build tool
- Open source community

---

**Note**: This is a living document. Update as the project evolves.
