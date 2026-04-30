import { createAdminClient } from './utils/supabase/server';

async function main() {
  const userId = 'fbbf4488-ae51-45e0-aebb-4a9428e41cc9';
  const supabase = createAdminClient();

  const { data, error } = await supabase
    .from('user_api_keys')
    .select('*')
    .eq('user_id', userId);

  if (error) {
    console.error('Failed to fetch keys:', error);
  } else {
    console.log('User API Keys:', data);
  }
}

main().catch(console.error);
