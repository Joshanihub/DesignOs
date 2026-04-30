import { createAdminClient } from './src/utils/supabase/server'

async function main() {
  const supabase = createAdminClient()
  const { data, error } = await supabase.from('user_api_keys').select('*')
  console.log('User API Keys:', data)
  console.log('Error:', error)
}

main()
