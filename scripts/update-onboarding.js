const { createClient } = require('@supabase/supabase-js')
require('dotenv').config({ path: '.env.local' })

// Initialize Supabase client with service role key
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
)

async function updateOnboardingStatus() {
  try {
    console.log('=== Updating Onboarding Status ===')
    
    // First, let's check current user status
    const { data: currentUser, error: checkError } = await supabase
      .from('users')
      .select('email, hascompletedonboarding')
      .eq('email', 'joshamni.dev@gmail.com')
      .single()
    
    if (checkError) {
      console.error('Error checking current status:', checkError)
      return
    }
    
    console.log('Current status:', currentUser)
    
    // Update the user's onboarding status
    const { data, error } = await supabase
      .from('users')
      .update({ hascompletedonboarding: true })
      .eq('email', 'joshamni.dev@gmail.com')
      .select()
    
    if (error) {
      console.error('Error updating onboarding status:', error)
      
      // Try alternative approach - use raw SQL
      console.log('Trying raw SQL approach...')
      
      const { data: sqlData, error: sqlError } = await supabase
        .rpc('exec', {
          sql: 'UPDATE users SET hascompletedonboarding = true WHERE email = \'joshamni.dev@gmail.com\''
        })
      
      if (sqlError) {
        console.error('SQL approach also failed:', sqlError)
        return
      }
      
      console.log('SQL update successful:', sqlData)
      return
    }
    
    console.log('Successfully updated onboarding status:', data)
    console.log('User can now access all features without onboarding redirects!')
    
    // Verify the update
    const { data: updatedUser, error: verifyError } = await supabase
      .from('users')
      .select('email, hascompletedonboarding')
      .eq('email', 'joshamni.dev@gmail.com')
      .single()
    
    if (verifyError) {
      console.error('Error verifying update:', verifyError)
    } else {
      console.log('Verified new status:', updatedUser)
    }
    
  } catch (error) {
    console.error('Unexpected error:', error)
  }
}

updateOnboardingStatus()
