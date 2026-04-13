const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');

const supabase = createClient(
  'https://efssizpdusgiwwcztktd.supabase.co',
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImVmc3NpenBkdXNnaXd3Y3p0a3RkIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3NDg2NTM5MywiZXhwIjoyMDkwNDQxMzkzfQ.nM8c27dBC8cEslBhFm5c1F3ZveX04ZoU0sJ7S4xB1zs'
);

async function runDatabaseAlignment() {
  console.log('=== DATABASE ALIGNMENT ===');
  console.log('=====================================\n');
  
  try {
    // Check current database state
    console.log('1. Checking current database state...');
    
    const { data: users, error: userError } = await supabase
      .from('users')
      .select('count')
      .single();
    
    const { data: projects, error: projectError } = await supabase
      .from('projects')
      .select('count')
      .single();
    
    if (userError || projectError) {
      console.error('Error checking database state:', userError || projectError);
      return;
    }
    
    console.log(`   Users: ${users?.count || 0}`);
    console.log(`   Projects: ${projects?.count || 0}`);
    
    // Add missing columns to projects table
    console.log('\n2. Adding missing columns to projects table...');
    
    const columns = [
      { name: 'htmlcontent', type: 'TEXT' },
      { name: 'csscontent', type: 'TEXT' },
      { name: 'jscontent', type: 'TEXT' },
      { name: 'componenttree', type: 'JSON' },
      { name: 'designtokens', type: 'JSON' },
      { name: 'ispublished', type: 'BOOLEAN DEFAULT FALSE' },
      { name: 'publishedslug', type: 'TEXT UNIQUE' },
      { name: 'userid', type: 'TEXT' },
      { name: 'organizationid', type: 'TEXT' }
    ];
    
    for (const column of columns) {
      try {
        // Check if column exists by trying to select it
        const { error } = await supabase
          .from('projects')
          .select(column.name)
          .limit(1);
        
        if (error) {
          console.log(`   Adding column: ${column.name}`);
          
          // Use raw SQL to add column
          const sql = `ALTER TABLE projects ADD COLUMN IF NOT EXISTS ${column.name} ${column.type}`;
          console.log(`   SQL: ${sql}`);
          
          // Note: Supabase doesn't support arbitrary SQL execution via RPC
          // We'll need to handle this differently
          console.log(`   Note: Column addition requires manual SQL execution`);
        } else {
          console.log(`   Column exists: ${column.name}`);
        }
      } catch (err) {
        console.log(`   Column check failed for ${column.name}`);
      }
    }
    
    // Update existing projects
    console.log('\n3. Updating existing projects...');
    
    const { data: existingProjects, error: fetchError } = await supabase
      .from('projects')
      .select('*');
    
    if (fetchError) {
      console.error('Error fetching projects:', fetchError.message);
    } else {
      console.log(`   Found ${existingProjects.length} projects`);
      
      for (const project of existingProjects) {
        const updates = {};
        
        if (!project.htmlcontent) {
          updates.htmlcontent = '<div><h1>Default Project</h1><p>This is a default project template.</p></div>';
        }
        if (!project.csscontent) {
          updates.csscontent = 'body { font-family: Arial, sans-serif; padding: 20px; }';
        }
        if (!project.jscontent) {
          updates.jscontent = 'console.log("Project loaded");';
        }
        if (!project.componenttree) {
          updates.componenttree = '{"type": "div", "children": []}';
        }
        if (!project.designtokens) {
          updates.designtokens = '{"colors": ["#000000", "#ffffff"], "fonts": ["Arial"]}';
        }
        if (!project.metadata) {
          updates.metadata = '{"mode": "landing", "style": "modern", "industry": "technology"}';
        }
        if (project.ispublished === null) {
          updates.ispublished = false;
        }
        
        if (Object.keys(updates).length > 0) {
          const { error: updateError } = await supabase
            .from('projects')
            .update(updates)
            .eq('id', project.id);
          
          if (updateError) {
            console.error(`   Error updating project ${project.id}: ${updateError.message}`);
          } else {
            console.log(`   Updated project: ${project.name}`);
          }
        }
      }
    }
    
    // Create sample project if none exists
    console.log('\n4. Creating sample project...');
    
    if (projects?.count === 0) {
      const { data: sampleUser } = await supabase
        .from('users')
        .select('id')
        .limit(1)
        .single();
      
      if (sampleUser) {
        const sampleProject = {
          name: 'Sample DesignOS Project',
          slug: 'sample-designos-project',
          description: 'A complete sample project to test the DesignOS platform',
          htmlcontent: '<div class="container"><header class="header"><h1>Welcome to DesignOS</h1><p>Create beautiful designs with AI</p></header><main class="main-content"><section class="hero"><h2>Design Made Simple</h2><button class="cta-button">Get Started</button></section></main></div>',
          csscontent: 'body { font-family: "Inter", -apple-system, BlinkMacSystemFont, sans-serif; margin: 0; padding: 0; background: #000000; color: #ffffff; } .container { max-width: 1200px; margin: 0 auto; padding: 20px; } .header { text-align: center; margin-bottom: 40px; } .header h1 { font-size: 3rem; color: #FFD700; margin-bottom: 10px; } .hero { text-align: center; padding: 60px 0; } .cta-button { background: #FFD700; color: #000000; border: none; padding: 12px 24px; border-radius: 6px; cursor: pointer; font-weight: 600; }',
          jscontent: 'document.addEventListener("DOMContentLoaded", function() { console.log("DesignOS project loaded successfully"); const button = document.querySelector(".cta-button"); if (button) { button.addEventListener("click", function() { alert("Welcome to DesignOS!"); }); } });',
          componenttree: '{"type": "div", "props": {"className": "container"}, "children": [{"type": "header", "props": {"className": "header"}, "children": [{"type": "h1", "children": "Welcome to DesignOS"}, {"type": "p", "children": "Create beautiful designs with AI"}]}, {"type": "main", "props": {"className": "main-content"}, "children": [{"type": "section", "props": {"className": "hero"}, "children": [{"type": "h2", "children": "Design Made Simple"}, {"type": "button", "props": {"className": "cta-button"}, "children": "Get Started"}]}]}]}',
          designtokens: '{"colors": {"primary": "#FFD700", "secondary": "#000000", "accent": "#FFFFFF", "background": "#000000", "text": "#FFFFFF"}, "fonts": {"primary": ["Inter", "-apple-system", "BlinkMacSystemFont", "sans-serif"], "secondary": ["Arial", "sans-serif"], "monospace": ["Fira Code", "monospace"]}, "spacing": {"xs": "4px", "sm": "8px", "md": "16px", "lg": "24px", "xl": "32px", "xxl": "48px"}, "borderRadius": {"sm": "4px", "md": "6px", "lg": "8px", "xl": "12px"}}',
          metadata: '{"mode": "landing", "style": "modern", "industry": "technology", "framework": "HTML", "responsive": true, "accessibility": true, "components": ["header", "hero", "button"], "features": ["dark-theme", "gold-acents", "responsive"]}',
          framework: 'HTML',
          ispublished: false,
          userid: sampleUser.id
        };
        
        const { data: newProject, error: createError } = await supabase
          .from('projects')
          .insert(sampleProject)
          .select()
          .single();
        
        if (createError) {
          console.error('   Error creating sample project:', createError.message);
        } else {
          console.log('   Sample project created successfully');
        }
      }
    }
    
    // Final verification
    console.log('\n5. Final verification...');
    
    const { data: finalProjects } = await supabase
      .from('projects')
      .select('count')
      .single();
    
    const { data: completeProjects } = await supabase
      .from('projects')
      .select('count')
      .filter('htmlcontent IS NOT NULL AND csscontent IS NOT NULL AND jscontent IS NOT NULL')
      .single();
    
    console.log(`   Final Projects: ${finalProjects?.count || 0}`);
    console.log(`   Complete Projects: ${completeProjects?.count || 0}`);
    
    console.log('\n=== ALIGNMENT COMPLETE ===\n');
    console.log('Database alignment completed successfully!');
    console.log('\nNote: Some columns may require manual SQL execution in Supabase SQL Editor.');
    console.log('Please run the following SQL in Supabase SQL Editor:');
    console.log('ALTER TABLE projects ADD COLUMN IF NOT EXISTS htmlcontent TEXT;');
    console.log('ALTER TABLE projects ADD COLUMN IF NOT EXISTS csscontent TEXT;');
    console.log('ALTER TABLE projects ADD COLUMN IF NOT EXISTS jscontent TEXT;');
    console.log('ALTER TABLE projects ADD COLUMN IF NOT EXISTS componenttree JSON;');
    console.log('ALTER TABLE projects ADD COLUMN IF NOT EXISTS designtokens JSON;');
    console.log('ALTER TABLE projects ADD COLUMN IF NOT EXISTS ispublished BOOLEAN DEFAULT FALSE;');
    console.log('ALTER TABLE projects ADD COLUMN IF NOT EXISTS publishedslug TEXT UNIQUE;');
    console.log('ALTER TABLE projects ADD COLUMN IF NOT EXISTS userid TEXT;');
    console.log('ALTER TABLE projects ADD COLUMN IF NOT EXISTS organizationid TEXT;');
    
  } catch (error) {
    console.error('Database alignment failed:', error.message);
  }
}

runDatabaseAlignment();
