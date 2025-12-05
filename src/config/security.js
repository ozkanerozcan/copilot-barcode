// Security configuration and validation
export const SECURITY_CONFIG = {
  // Environment variable validation
  requiredEnvVars: [
    'VITE_SUPABASE_URL',
    'VITE_SUPABASE_ANON_KEY',
    'VITE_SUPABASE_SERVICE_ROLE_KEY',
    'VITE_SUPABASE_EMAIL_DOMAIN'
  ],

  // Admin role validation
  adminRoles: ['admin', 'supervisor'],

  // Password requirements
  passwordRequirements: {
    minLength: 6,
    maxLength: 100,
    requireUppercase: false,
    requireLowercase: false,
    requireNumbers: false,
    requireSpecialChars: false
  },

  // Username requirements
  usernameRequirements: {
    minLength: 3,
    maxLength: 50,
    pattern: /^[a-zA-Z0-9_-]+$/
  }
}

// Validate environment variables
export const validateEnvironment = () => {
  const missing = []
  const warnings = []

  SECURITY_CONFIG.requiredEnvVars.forEach(envVar => {
    const value = import.meta.env[envVar]
    if (!value) {
      missing.push(envVar)
    } else if (envVar.includes('KEY') && value.length < 20) {
      warnings.push(`${envVar} seems too short, please verify it's correct`)
    }
  })

  if (missing.length > 0) {
    console.error('Missing required environment variables:', missing)
    return {
      valid: false,
      missing,
      warnings,
      message: `Missing required environment variables: ${missing.join(', ')}`
    }
  }

  if (warnings.length > 0) {
    console.warn('Environment warnings:', warnings)
  }

  return {
    valid: true,
    missing: [],
    warnings,
    message: 'Environment variables are properly configured'
  }
}

// Check if current user has admin privileges
export const hasAdminPrivileges = (userProfile) => {
  if (!userProfile) return false
  return SECURITY_CONFIG.adminRoles.includes(userProfile.role)
}

// Validate password against requirements
export const validatePassword = (password) => {
  const { minLength, maxLength } = SECURITY_CONFIG.passwordRequirements
  
  if (!password) {
    return { valid: false, message: 'Password is required' }
  }
  
  if (password.length < minLength) {
    return { valid: false, message: `Password must be at least ${minLength} characters long` }
  }
  
  if (password.length > maxLength) {
    return { valid: false, message: `Password must be no more than ${maxLength} characters long` }
  }
  
  return { valid: true }
}

// Validate username against requirements
export const validateUsername = (username) => {
  const { minLength, maxLength, pattern } = SECURITY_CONFIG.usernameRequirements
  
  if (!username) {
    return { valid: false, message: 'Username is required' }
  }
  
  if (username.length < minLength) {
    return { valid: false, message: `Username must be at least ${minLength} characters long` }
  }
  
  if (username.length > maxLength) {
    return { valid: false, message: `Username must be no more than ${maxLength} characters long` }
  }
  
  if (!pattern.test(username)) {
    return { valid: false, message: 'Username can only contain letters, numbers, underscores, and hyphens' }
  }
  
  return { valid: true }
}

// Sanitize user input
export const sanitizeInput = (input) => {
  if (typeof input !== 'string') return input
  
  return input
    .trim()
    .replace(/[<>]/g, '') // Remove potential HTML tags
    .replace(/javascript:/gi, '') // Remove potential JavaScript URLs
    .replace(/on\w+=/gi, '') // Remove potential event handlers
}

// Security headers for API requests
export const getSecurityHeaders = () => {
  return {
    'Content-Type': 'application/json',
    'X-Requested-With': 'XMLHttpRequest'
  }
}

// Rate limiting configuration
export const RATE_LIMIT_CONFIG = {
  userCreation: {
    maxRequests: 5,
    windowMs: 60000 // 1 minute
  },
  userUpdate: {
    maxRequests: 10,
    windowMs: 60000 // 1 minute
  },
  userDeletion: {
    maxRequests: 3,
    windowMs: 300000 // 5 minutes
  }
}

// Initialize security on app start
export const initializeSecurity = () => {
  const envValidation = validateEnvironment()
  
  if (!envValidation.valid) {
    console.error('Security initialization failed:', envValidation.message)
    return false
  }
  
  console.log('Security initialized successfully')
  return true
}

export default {
  SECURITY_CONFIG,
  validateEnvironment,
  hasAdminPrivileges,
  validatePassword,
  validateUsername,
  sanitizeInput,
  getSecurityHeaders,
  RATE_LIMIT_CONFIG,
  initializeSecurity
}