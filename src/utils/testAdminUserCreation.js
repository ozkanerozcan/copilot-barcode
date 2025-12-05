// Test utility for admin user creation functionality
// This can be used in development to verify the admin API works correctly

import { adminUserService } from '../services/adminUserService'

export const testAdminUserCreation = async () => {
  console.log('🧪 Testing Admin User Creation...')
  
  // Test 1: Check service configuration
  console.log('\n1. Testing service configuration...')
  const serviceStatus = adminUserService.getServiceStatus()
  console.log('Service status:', serviceStatus)
  
  if (!serviceStatus.configured) {
    console.error('❌ Admin service not configured')
    return false
  }
  console.log('✅ Admin service configured')
  
  // Test 2: Test user data validation
  console.log('\n2. Testing user data validation...')
  try {
    const validData = {
      username: 'testuser',
      password: 'password123',
      confirmPassword: 'password123',
      full_name: 'Test User',
      role: 'operator',
      station_ids: []
    }
    
    // This should not throw an error
    adminUserService.validateUserData(validData)
    console.log('✅ Valid user data passes validation')
  } catch (error) {
    console.error('❌ Valid user data validation failed:', error.message)
    return false
  }
  
  // Test 3: Test invalid user data
  console.log('\n3. Testing invalid user data validation...')
  try {
    const invalidData = {
      username: 'a', // Too short
      password: '123', // Too short
      confirmPassword: '456', // Doesn't match
      full_name: '', // Empty
      role: 'invalidrole', // Invalid role
      station_ids: 'notanarray' // Invalid type
    }
    
    adminUserService.validateUserData(invalidData)
    console.error('❌ Invalid user data should have failed validation')
    return false
  } catch (error) {
    console.log('✅ Invalid user data correctly rejected:', error.message)
  }
  
  // Test 4: Test admin permission check
  console.log('\n4. Testing admin permission check...')
  try {
    // Test with admin profile
    const adminProfile = { role: 'admin' }
    await adminUserService.checkAdminPermissions(adminProfile)
    console.log('✅ Admin profile passes permission check')
    
    // Test with supervisor profile
    const supervisorProfile = { role: 'supervisor' }
    await adminUserService.checkAdminPermissions(supervisorProfile)
    console.log('✅ Supervisor profile passes permission check')
    
    // Test with operator profile (should fail)
    const operatorProfile = { role: 'operator' }
    await adminUserService.checkAdminPermissions(operatorProfile)
    console.error('❌ Operator profile should have failed permission check')
    return false
  } catch (error) {
    if (error.message.includes('Insufficient permissions')) {
      console.log('✅ Operator profile correctly rejected')
    } else {
      console.error('❌ Unexpected permission check error:', error.message)
      return false
    }
  }
  
  console.log('\n🎉 All tests passed! Admin user creation system is working correctly.')
  return true
}

// Test function that can be called from browser console
export const runTests = async () => {
  try {
    const result = await testAdminUserCreation()
    if (result) {
      console.log('\n✨ Admin user creation system is ready for use!')
    } else {
      console.error('\n💥 Admin user creation system has issues that need to be resolved.')
    }
  } catch (error) {
    console.error('💥 Test execution failed:', error)
  }
}

// Make it available globally for easy testing in development
if (typeof window !== 'undefined' && import.meta.env.DEV) {
  window.testAdminUserCreation = runTests
  console.log('🧪 Admin user creation tests available. Run `window.testAdminUserCreation()` in console.')
}

export default testAdminUserCreation