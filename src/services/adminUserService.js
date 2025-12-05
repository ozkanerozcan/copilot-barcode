import { adminApi, isAdminClientConfigured } from '../config/supabaseAdmin'
import { usernameToEmail, getEmailDomain, isValidUsername } from '../utils/authHelpers'
import { 
  hasAdminPrivileges, 
  validatePassword, 
  validateUsername, 
  sanitizeInput,
  initializeSecurity 
} from '../config/security'

class AdminUserService {
  constructor() {
    this.isConfigured = isAdminClientConfigured()
    // Initialize security on service creation
    initializeSecurity()
  }

  // Check if current user has admin privileges
  async checkAdminPermissions(userProfile) {
    if (!userProfile) {
      throw new Error('User profile not found')
    }

    if (!hasAdminPrivileges(userProfile)) {
      throw new Error('Insufficient permissions. Admin or supervisor role required.')
    }

    return true
  }

  // Create a new user with admin API
  async createUser(userData, currentUserProfile) {
    console.log('🔐 AdminUserService: Starting user creation')
    
    try {
      // Check admin permissions first
      console.log('🔑 Checking admin permissions...')
      await this.checkAdminPermissions(currentUserProfile)
      console.log('✅ Admin permissions verified')

      // Check if admin client is configured
      if (!this.isConfigured) {
        console.error('❌ Admin API not configured')
        throw new Error('Admin API not properly configured')
      }

      console.log('⚙️ Admin API configured')

      // Validate input data
      console.log('📝 Validating user data...')
      const validatedData = this.validateUserData(userData)
      console.log('✅ User data validated:', validatedData)

      // Create email from username
      const email = usernameToEmail(validatedData.username, getEmailDomain())
      console.log('📧 Email generated:', email)

      console.log('🚀 Calling admin API...')
      // Use admin API to create user
      const result = await adminApi.createUser({
        email,
        username: validatedData.username,
        full_name: validatedData.full_name,
        password: validatedData.password,
        role: 'operator', // Default role
        station_ids: [] // Default empty stations
      })

      console.log('📊 Admin API result:', result)

      if (!result.success) {
        console.error('❌ Admin API failed:', result.error)
        throw new Error(result.error)
      }

      console.log('🎉 User creation completed successfully')
      return {
        success: true,
        user: result.user,
        message: 'User created successfully'
      }

    } catch (error) {
      console.error('💥 AdminUserService.createUser error:', error)
      return {
        success: false,
        error: error.message || 'Failed to create user'
      }
    }
  }

  // Update user role
  async updateUserRole(userId, newRole, currentUserProfile) {
    try {
      await this.checkAdminPermissions(currentUserProfile)

      if (!this.isConfigured) {
        throw new Error('Admin API not properly configured')
      }

      // Validate role
      const validRoles = ['admin', 'supervisor', 'operator']
      if (!validRoles.includes(newRole)) {
        throw new Error('Invalid role specified')
      }

      const result = await adminApi.updateUserRole(userId, newRole)

      if (!result.success) {
        throw new Error(result.error)
      }

      return {
        success: true,
        message: 'User role updated successfully'
      }

    } catch (error) {
      console.error('AdminUserService.updateUserRole error:', error)
      return {
        success: false,
        error: error.message || 'Failed to update user role'
      }
    }
  }

  // Assign stations to user
  async assignStations(userId, stationIds, currentUserProfile) {
    try {
      await this.checkAdminPermissions(currentUserProfile)

      if (!this.isConfigured) {
        throw new Error('Admin API not properly configured')
      }

      // Validate station IDs
      if (!Array.isArray(stationIds)) {
        throw new Error('Station IDs must be an array')
      }

      const result = await adminApi.assignStations(userId, stationIds)

      if (!result.success) {
        throw new Error(result.error)
      }

      return {
        success: true,
        message: 'Stations assigned successfully'
      }

    } catch (error) {
      console.error('AdminUserService.assignStations error:', error)
      return {
        success: false,
        error: error.message || 'Failed to assign stations'
      }
    }
  }

  // Delete user
  async deleteUser(userId, currentUserProfile) {
    try {
      await this.checkAdminPermissions(currentUserProfile)

      if (!this.isConfigured) {
        throw new Error('Admin API not properly configured')
      }

      const result = await adminApi.deleteUser(userId)

      if (!result.success) {
        throw new Error(result.error)
      }

      return {
        success: true,
        message: 'User deleted successfully'
      }

    } catch (error) {
      console.error('AdminUserService.deleteUser error:', error)
      return {
        success: false,
        error: error.message || 'Failed to delete user'
      }
    }
  }

  // Validate user data
  validateUserData(userData) {
    const { username, password, full_name, confirmPassword } = userData

    // Username validation
    if (!username || !isValidUsername(username)) {
      throw new Error('Invalid username format. Must be 3-50 characters, alphanumeric, underscore, or hyphen only.')
    }

    // Full name validation
    if (!full_name || !sanitizeInput(full_name).trim()) {
      throw new Error('Full name is required')
    }

    // Password validation
    if (!password || password.length < 6) {
      throw new Error('Password must be at least 6 characters long')
    }

    if (password !== confirmPassword) {
      throw new Error('Passwords do not match')
    }

    return {
      username: sanitizeInput(username).trim().toLowerCase(),
      password,
      full_name: sanitizeInput(full_name).trim()
    }
  }

  // Get service status
  getServiceStatus() {
    return {
      configured: this.isConfigured,
      message: this.isConfigured 
        ? 'Admin API is properly configured' 
        : 'Admin API is not configured. Check environment variables.'
    }
  }
}

// Export singleton instance
export const adminUserService = new AdminUserService()

// Export class for testing or multiple instances
export default AdminUserService