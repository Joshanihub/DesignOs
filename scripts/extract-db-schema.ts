import { createClient } from '@supabase/supabase-js';

// Supabase connection
const supabaseUrl = 'https://efssizpdusgiwwcztktd.supabase.co';
const supabaseServiceKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImVmc3NpenBkdXNnaXd3Y3p0a3RkIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3NDg2NTM5MywiZXhwIjoyMDkwNDQxMzkzfQ.nM8c27dBC8cEslBhFm5c1F3ZveX04ZoU0sJ7S4xB1zs';

const supabase = createClient(supabaseUrl, supabaseServiceKey);

async function extractSchema() {
  console.log('=== DESIGNOS DATABASE SCHEMA ===\n');
  
  try {
    // Get all tables
    const { data: tables, error: tablesError } = await supabase
      .from('information_schema.tables')
      .select('table_name')
      .eq('table_schema', 'public')
      .eq('table_type', 'BASE TABLE')
      .order('table_name');

    if (tablesError) {
      console.error('Error fetching tables:', tablesError);
      return;
    }

    console.log('TABLES FOUND:');
    tables?.forEach(table => {
      console.log(`- ${table.table_name}`);
    });
    console.log('\n');

    // Get columns for each table
    for (const table of tables || []) {
      const tableName = table.table_name;
      
      const { data: columns, error: columnsError } = await supabase
        .from('information_schema.columns')
        .select(`
          column_name,
          data_type,
          is_nullable,
          column_default,
          character_maximum_length
        `)
        .eq('table_schema', 'public')
        .eq('table_name', tableName)
        .order('ordinal_position');

      if (columnsError) {
        console.error(`Error fetching columns for ${tableName}:`, columnsError);
        continue;
      }

      console.log(`TABLE ${tableName}:`);
      columns?.forEach(col => {
        const nullable = col.is_nullable === 'YES' ? '?' : '';
        const length = col.character_maximum_length ? `(${col.character_maximum_length})` : '';
        const defaultVal = col.column_default ? ` @default(${col.column_default})` : '';
        console.log(`  ${col.column_name}${nullable} ${col.data_type}${length}${defaultVal}`);
      });
      console.log('');
    }

    // Get foreign key relationships
    console.log('FOREIGN KEY RELATIONSHIPS:');
    const { data: foreignKeys, error: fkError } = await supabase
      .from('information_schema.table_constraints')
      .select('table_name, column_name, foreign_table, foreign_column')
      .eq('constraint_type', 'FOREIGN KEY')
      .eq('table_schema', 'public');

    if (fkError) {
      console.error('Error fetching foreign keys:', fkError);
    } else {
      foreignKeys?.forEach(fk => {
        console.log(`  ${fk.table_name}.${fk.column_name} -> ${fk.foreign_table}.${fk.foreign_column}`);
      });
    }

    console.log('\n=== END SCHEMA ===');

  } catch (error) {
    console.error('Error extracting schema:', error);
  }
}

extractSchema();
