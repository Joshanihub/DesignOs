// Supabase Migration Helper
// Provides SQL execution capabilities for migrations

import { createClient } from '@supabase/supabase-js';

// Create Supabase admin client
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

const supabase = createClient(supabaseUrl, supabaseKey);

/**
 * Execute raw SQL in Supabase
 * Note: This requires the service role key and should be used carefully
 */
export async function executeSQL(sql: string): Promise<any> {
  try {
    // Use PostgreSQL client through Supabase
    const { data, error } = await supabase
      .from('_temp_sql_execution')
      .select('*')
      .limit(1);

    // If the temp table doesn't exist, we need a different approach
    if (error && error.code === 'PGRST116') {
      // Create a temporary function for SQL execution
      const { data: result, error: funcError } = await supabase
        .rpc('exec_sql', { query: sql });

      if (funcError) {
        throw new Error(`SQL execution failed: ${funcError.message}`);
      }

      return result;
    }

    return data;
  } catch (error) {
    console.error('SQL execution error:', error);
    throw error;
  }
}

/**
 * Check if table exists
 */
export async function tableExists(tableName: string): Promise<boolean> {
  try {
    const { data, error } = await supabase
      .from('information_schema.tables')
      .select('table_name')
      .eq('table_name', tableName)
      .eq('table_schema', 'public')
      .single();

    return !error && !!data;
  } catch {
    return false;
  }
}

/**
 * Check if column exists in table
 */
export async function columnExists(tableName: string, columnName: string): Promise<boolean> {
  try {
    const { data, error } = await supabase
      .from('information_schema.columns')
      .select('column_name')
      .eq('table_name', tableName)
      .eq('column_name', columnName)
      .eq('table_schema', 'public')
      .single();

    return !error && !!data;
  } catch {
    return false;
  }
}

/**
 * Get table columns
 */
export async function getTableColumns(tableName: string): Promise<Array<{column_name: string, data_type: string}>> {
  try {
    const { data, error } = await supabase
      .from('information_schema.columns')
      .select('column_name, data_type')
      .eq('table_name', tableName)
      .eq('table_schema', 'public')
      .order('ordinal_position');

    if (error) {
      throw new Error(`Failed to get columns: ${error.message}`);
    }

    return data || [];
  } catch (error) {
    console.error('Error getting table columns:', error);
    throw error;
  }
}

/**
 * Create backup table
 */
export async function createBackup(tableName: string): Promise<void> {
  const backupTableName = `${tableName}_backup`;
  
  try {
    // Check if backup already exists
    const exists = await tableExists(backupTableName);
    if (exists) {
      console.log(`Backup table ${backupTableName} already exists`);
      return;
    }

    // Create backup
    const { error } = await supabase
      .rpc('exec_sql', { 
        query: `CREATE TABLE ${backupTableName} AS SELECT * FROM ${tableName}` 
      });

    if (error) {
      throw new Error(`Failed to create backup: ${error.message}`);
    }

    console.log(`✅ Created backup table: ${backupTableName}`);
  } catch (error) {
    console.error('Backup creation failed:', error);
    throw error;
  }
}

/**
 * Drop column safely
 */
export async function dropColumn(tableName: string, columnName: string): Promise<void> {
  try {
    const exists = await columnExists(tableName, columnName);
    if (!exists) {
      console.log(`Column ${tableName}.${columnName} does not exist`);
      return;
    }

    const { error } = await supabase
      .rpc('exec_sql', { 
        query: `ALTER TABLE ${tableName} DROP COLUMN IF EXISTS ${columnName}` 
      });

    if (error) {
      throw new Error(`Failed to drop column: ${error.message}`);
    }

    console.log(`✅ Dropped column: ${tableName}.${columnName}`);
  } catch (error) {
    console.error(`Failed to drop column ${tableName}.${columnName}:`, error);
    throw error;
  }
}
