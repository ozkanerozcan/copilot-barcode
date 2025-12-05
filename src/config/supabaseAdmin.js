import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseServiceKey = import.meta.env.VITE_SUPABASE_SERVICE_ROLE_KEY

// Admin client with service role key for privileged operations
// This client bypasses RLS policies and should only be used server-side or by admin users
export const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false
  },
  db: {
    schema: 'public'
  },
  global: {
    headers: {
      'apikey': supabaseServiceKey
    }
  }
})

// Helper function to check if admin client is properly configured
export const isAdminClientConfigured = () => {
return !!(supabaseUrl && supabaseServiceKey)
}

// Admin API service for user management operations
export const adminApi = {
// Create a new user without affecting current session
createUser: async (userData) => {
  console.log('🚀 Starting user creation with data:', userData)
  
  try {
    const { email, password, username, full_name, role = 'operator', station_ids = [] } = userData
    
    console.log('📧 Step 1: Creating auth user...')
    // Step 1: Create user in auth.users
    const { data: authData, error: authError } = await supabaseAdmin.auth.admin.createUser({
      email,
      password,
      email_confirm: true, // Auto-confirm email
      user_metadata: {
        username,
        full_name,
        role
      }
    })

    if (authError) {
      console.error('❌ Auth user creation error:', authError)
      throw new Error(`Auth error: ${authError.message}`)
    }

    console.log('✅ Auth user created successfully:', authData.user.id)
    const userId = authData.user.id

    console.log('👤 Step 2: Checking if profile exists...')
    // Step 2: Check if profile was created by trigger, skip manual creation
    // The database trigger should automatically create the profile
    let profileExists = false
    let attempts = 0
    const maxAttempts = 5
    
    while (!profileExists && attempts < maxAttempts) {
      await new Promise(resolve => setTimeout(resolve, 500)) // Wait 500ms
      const { data: profileData, error: profileCheckError } = await supabaseAdmin
        .from('user_profiles')
        .select('id, username, full_name, role, is_active')
        .eq('id', userId)
        .single()
      
      if (!profileCheckError && profileData) {
        profileExists = true
        console.log('✅ Profile created by trigger:', profileData)
      } else {
        attempts++
      }
    }

    if (!profileExists) {
      console.error('❌ Profile was not created by trigger')
      throw new Error('Profile creation failed - trigger did not create the profile')
    }

    console.log('✅ Profile exists, skipping manual creation')
    
    // Step 2.1: Update profile to set as inactive by default
    const { error: updateError } = await supabaseAdmin
      .from('user_profiles')
      .update({
        is_active: false // Set new users as inactive by default
      })
      .eq('id', userId)

    if (updateError) {
      console.error('❌ Profile update error:', updateError)
      // Don't throw error, continue with station assignment
    } else {
      console.log('✅ Profile set to inactive by default')
    }

    console.log('🏢 Step 3: Assigning stations...')
    // Step 3: Assign stations if provided
    if (station_ids.length > 0) {
      const stationAssignments = station_ids.map(station_id => ({
        user_id: userId,
        station_id
      }))

      const { error: stationError } = await supabaseAdmin
        .from('user_stations')
        .insert(stationAssignments)

      if (stationError) {
        console.error('❌ Station assignment error:', stationError)
        throw new Error(`Station error: ${stationError.message}`)
      }

      console.log('✅ Stations assigned successfully:', station_ids.length)
    } else {
      console.log('ℹ️ No stations to assign')
    }

    console.log('🎉 User creation completed successfully!')
    return {
      success: true,
      user: {
        id: userId,
        email,
        username,
        full_name,
        role,
        is_active: true
      }
    }

  } catch (error) {
    console.error('💥 Admin API createUser error:', error)
    return {
      success: false,
      error: error.message || 'Failed to create user'
    }
  }
},

  // Update user role
  updateUserRole: async (userId, newRole) => {
    try {
      const { error } = await supabaseAdmin
        .from('user_profiles')
        .update({ role: newRole })
        .eq('id', userId)

      if (error) {
        throw new Error(error.message)
      }

      return { success: true }
    } catch (error) {
      console.error('Admin API updateUserRole error:', error)
      return {
        success: false,
        error: error.message || 'Failed to update user role'
      }
    }
  },

  // Assign stations to user
  assignStations: async (userId, stationIds) => {
    try {
      // First, remove existing station assignments
      await supabaseAdmin
        .from('user_stations')
        .delete()
        .eq('user_id', userId)

      // Then, add new station assignments
      if (stationIds.length > 0) {
        const assignments = stationIds.map(stationId => ({
          user_id: userId,
          station_id: stationId
        }))

        const { error } = await supabaseAdmin
          .from('user_stations')
          .insert(assignments)

        if (error) {
          throw new Error(error.message)
        }
      }

      return { success: true }
    } catch (error) {
      console.error('Admin API assignStations error:', error)
      return {
        success: false,
        error: error.message || 'Failed to assign stations'
      }
    }
  },

  // Delete user
  deleteUser: async (userId) => {
    try {
      const { error } = await supabaseAdmin.auth.admin.deleteUser(userId)

      if (error) {
        throw new Error(error.message)
      }

      return { success: true }
    } catch (error) {
      console.error('Admin API deleteUser error:', error)
      return {
        success: false,
        error: error.message || 'Failed to delete user'
      }
    }
  }
}