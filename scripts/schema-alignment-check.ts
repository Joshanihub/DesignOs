// DesignOS Schema Alignment Check
// Compares Prisma schema with database migration to identify inconsistencies

import { readFileSync } from 'fs';
import { join } from 'path';

// Read Prisma schema
const prismaSchema = readFileSync(join(__dirname, '../prisma/schema.prisma'), 'utf8');

// Read migration SQL
const migrationSQL = readFileSync(join(__dirname, '../prisma/migrations/002_complete_schema_setup.sql'), 'utf8');

interface TableSchema {
  name: string;
  columns: ColumnSchema[];
  relationships: RelationshipSchema[];
}

interface ColumnSchema {
  name: string;
  type: string;
  nullable: boolean;
  default?: string;
  unique?: boolean;
}

interface RelationshipSchema {
  from: string;
  to: string;
  type: 'one-to-one' | 'one-to-many' | 'many-to-many';
}

// Extract table information from migration SQL
function parseMigrationSchema(sql: string): TableSchema[] {
  const tables: TableSchema[] = [];
  const tableRegex = /CREATE TABLE IF NOT EXISTS (\w+)\s*\(([\s\S]*?)\);/g;
  let match;

  while ((match = tableRegex.exec(sql)) !== null) {
    const tableName = match[1];
    const tableContent = match[2];
    
    const columns: ColumnSchema[] = [];
    const lines = tableContent.split(',\n').map(line => line.trim());
    
    for (const line of lines) {
      if (line.startsWith('CONSTRAINT') || line.includes('FOREIGN KEY')) continue;
      
      const parts = line.split(/\s+/);
      if (parts.length >= 2) {
        const columnName = parts[0];
        const columnType = parts[1];
        const nullable = !line.includes('NOT NULL');
        const unique = line.includes('UNIQUE');
        const defaultMatch = line.match(/DEFAULT\s+(.+?)(?:\s|$)/);
        const defaultValue = defaultMatch ? defaultMatch[1] : undefined;
        
        columns.push({
          name: columnName,
          type: columnType,
          nullable,
          default: defaultValue,
          unique
        });
      }
    }
    
    tables.push({ name: tableName, columns, relationships: [] });
  }
  
  return tables;
}

// Extract table information from Prisma schema
function parsePrismaSchema(schema: string): TableSchema[] {
  const tables: TableSchema[] = [];
  const modelRegex = /model\s+(\w+)\s*\{([\s\S]*?)\n\}/g;
  let match;

  while ((match = modelRegex.exec(schema)) !== null) {
    const modelName = match[1];
    const modelContent = match[2];
    
    const columns: ColumnSchema[] = [];
    const lines = modelContent.split('\n').map(line => line.trim());
    
    for (const line of lines) {
      if (line.startsWith('//') || line.startsWith('@') || line === '') continue;
      if (line.includes('@relation') || line.includes('@@')) continue;
      
      const parts = line.split(/\s+/);
      if (parts.length >= 2) {
        const columnName = parts[0];
        const columnType = parts[1];
        const nullable = line.includes('?');
        const unique = line.includes('@unique');
        const defaultMatch = line.match(/@default\((.+?)\)/);
        const defaultValue = defaultMatch ? defaultMatch[1] : undefined;
        
        columns.push({
          name: columnName,
          type: columnType,
          nullable,
          default: defaultValue,
          unique
        });
      }
    }
    
    tables.push({ name: modelName, columns, relationships: [] });
  }
  
  return tables;
}

// Compare schemas and find differences
function compareSchemas(prismaTables: TableSchema[], migrationTables: TableSchema[]) {
  console.log('=== DESIGNOS SCHEMA ALIGNMENT REPORT ===\n');
  
  // Check for missing tables
  const prismaTableNames = prismaTables.map(t => t.name.toLowerCase());
  const migrationTableNames = migrationTables.map(t => t.name.toLowerCase());
  
  const missingInMigration = prismaTableNames.filter(name => !migrationTableNames.includes(name));
  const missingInPrisma = migrationTableNames.filter(name => !prismaTableNames.includes(name));
  
  if (missingInMigration.length > 0) {
    console.log('TABLES IN PRISMA BUT NOT IN MIGRATION:');
    missingInMigration.forEach(name => console.log(`  - ${name}`));
    console.log('');
  }
  
  if (missingInPrisma.length > 0) {
    console.log('TABLES IN MIGRATION BUT NOT IN PRISMA:');
    missingInPrisma.forEach(name => console.log(`  - ${name}`));
    console.log('');
  }
  
  // Compare table structures
  for (const prismaTable of prismaTables) {
    const migrationTable = migrationTables.find(t => t.name.toLowerCase() === prismaTable.name.toLowerCase());
    
    if (!migrationTable) continue;
    
    console.log(`TABLE: ${prismaTable.name}`);
    
    const prismaColumns = prismaTable.columns;
    const migrationColumns = migrationTable.columns;
    
    const missingColumns = prismaColumns.filter(col => 
      !migrationColumns.some(mcol => mcol.name.toLowerCase() === col.name.toLowerCase())
    );
    
    const extraColumns = migrationColumns.filter(col => 
      !prismaColumns.some(pcol => pcol.name.toLowerCase() === col.name.toLowerCase())
    );
    
    if (missingColumns.length > 0) {
      console.log('  MISSING IN MIGRATION:');
      missingColumns.forEach(col => console.log(`    - ${col.name}: ${col.type}`));
    }
    
    if (extraColumns.length > 0) {
      console.log('  EXTRA IN MIGRATION:');
      extraColumns.forEach(col => console.log(`    - ${col.name}: ${col.type}`));
    }
    
    if (missingColumns.length === 0 && extraColumns.length === 0) {
      console.log('  COLUMNS: ALIGNED');
    }
    
    console.log('');
  }
  
  console.log('=== END ALIGNMENT REPORT ===');
}

// Run the comparison
const prismaTables = parsePrismaSchema(prismaSchema);
const migrationTables = parseMigrationSchema(migrationSQL);
compareSchemas(prismaTables, migrationTables);
