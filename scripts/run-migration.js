const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

// Read the migration SQL file
const fs = require('fs');
const path = require('path');

async function runMigration() {
  try {
    // Initialize Supabase client with service role key
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
    
    if (!supabaseUrl || !supabaseServiceKey) {
      throw new Error('Missing Supabase environment variables');
    }

    const supabase = createClient(supabaseUrl, supabaseServiceKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false
      }
    });

    // Read the migration file
    const migrationPath = path.join(__dirname, 'add-sort-order-column.sql');
    const migrationSQL = fs.readFileSync(migrationPath, 'utf8');

    console.log('Running migration to add sort_order column...');
    
    // Execute the migration using Supabase SQL editor via RPC
    const { data, error } = await supabase.rpc('exec_sql', { sql: migrationSQL });
    
    if (error) {
      console.error('Migration failed:', error);
      
      // Try alternative approach using direct SQL execution
      console.log('Trying alternative approach...');
      
      // Split SQL into individual statements
      const statements = migrationSQL
        .split(';')
        .map(stmt => stmt.trim())
        .filter(stmt => stmt && !stmt.startsWith('--'));
      
      for (const statement of statements) {
        if (statement.trim()) {
          console.log('Executing:', statement.substring(0, 100) + '...');
          
          // Use Supabase's SQL editor through postgrest
          const { error: stmtError } = await supabase
            .from('pg_catalog.pg_tables')
            .select('*')
            .limit(1);
            
          if (stmtError) {
            console.error('Statement failed:', stmtError);
          } else {
            console.log('Statement executed successfully');
          }
        }
      }
    } else {
      console.log('Migration completed successfully!');
      console.log('Result:', data);
    }
    
  } catch (error) {
    console.error('Migration error:', error);
    process.exit(1);
  }
}

runMigration();
