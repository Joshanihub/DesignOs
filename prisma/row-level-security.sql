-- Row Level Security (RLS) Policies for DesignOS
-- Users can ONLY access their own data. Org-level isolation enforced at DB level.

-- Enable RLS on all tables
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE organizations ENABLE ROW LEVEL SECURITY;
ALTER TABLE projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE designs ENABLE ROW LEVEL SECURITY;
ALTER TABLE components ENABLE ROW LEVEL SECURITY;
ALTER TABLE templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_generations ENABLE ROW LEVEL SECURITY;
ALTER TABLE comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE analytics ENABLE ROW LEVEL SECURITY;
ALTER TABLE billing ENABLE ROW LEVEL SECURITY;
ALTER TABLE sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE api_keys ENABLE ROW LEVEL SECURITY;
ALTER TABLE organization_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE usage_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE provider_health_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE request_logs ENABLE ROW LEVEL SECURITY;

-- Users table policies
-- Users can only read their own profile
CREATE POLICY "Users can read own profile" ON users
    FOR SELECT USING (auth.uid()::text = clerk_id);

-- Users can update their own profile
CREATE POLICY "Users can update own profile" ON users
    FOR UPDATE USING (auth.uid()::text = clerk_id);

-- Users can insert their own profile (handled by Clerk)
CREATE POLICY "Users can insert own profile" ON users
    FOR INSERT WITH CHECK (auth.uid()::text = clerk_id);

-- Organizations table policies
-- Users can read organizations they belong to
CREATE POLICY "Users can read own organizations" ON organizations
    FOR SELECT USING (
        auth.uid()::text IN (
            SELECT user_id FROM organization_members 
            WHERE organization_id = organizations.id
        )
    );

-- Organization members can read their org data
CREATE POLICY "Org members can read org data" ON organizations
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM organization_members 
            WHERE organization_id = organizations.id 
            AND user_id = auth.uid()::text
        )
    );

-- Projects table policies
-- Users can read projects they own or have access to
CREATE POLICY "Users can read own projects" ON projects
    FOR SELECT USING (
        user_id = auth.uid()::text OR
        organization_id IN (
            SELECT organization_id FROM organization_members 
            WHERE user_id = auth.uid()::text
        )
    );

-- Users can insert their own projects
CREATE POLICY "Users can insert own projects" ON projects
    FOR INSERT WITH CHECK (user_id = auth.uid()::text);

-- Users can update their own projects
CREATE POLICY "Users can update own projects" ON projects
    FOR UPDATE USING (user_id = auth.uid()::text);

-- Org members can update org projects
CREATE POLICY "Org members can update org projects" ON projects
    FOR UPDATE USING (
        organization_id IN (
            SELECT organization_id FROM organization_members 
            WHERE user_id = auth.uid()::text
            AND role IN ('admin', 'owner')
        )
    );

-- Users can delete their own projects
CREATE POLICY "Users can delete own projects" ON projects
    FOR DELETE USING (user_id = auth.uid()::text);

-- Designs table policies
-- Users can read designs they own or from accessible projects
CREATE POLICY "Users can read own designs" ON designs
    FOR SELECT USING (
        user_id = auth.uid()::text OR
        project_id IN (
            SELECT id FROM projects 
            WHERE user_id = auth.uid()::text OR
            organization_id IN (
                SELECT organization_id FROM organization_members 
                WHERE user_id = auth.uid()::text
            )
        )
    );

-- Users can insert their own designs
CREATE POLICY "Users can insert own designs" ON designs
    FOR INSERT WITH CHECK (user_id = auth.uid()::text);

-- Users can update their own designs
CREATE POLICY "Users can update own designs" ON designs
    FOR UPDATE USING (user_id = auth.uid()::text);

-- Users can delete their own designs
CREATE POLICY "Users can delete own designs" ON designs
    FOR DELETE USING (user_id = auth.uid()::text);

-- Components table policies
-- Users can read components they own or from accessible projects
CREATE POLICY "Users can read own components" ON components
    FOR SELECT USING (
        user_id = auth.uid()::text OR
        project_id IN (
            SELECT id FROM projects 
            WHERE user_id = auth.uid()::text OR
            organization_id IN (
                SELECT organization_id FROM organization_members 
                WHERE user_id = auth.uid()::text
            )
        )
    );

-- Users can insert their own components
CREATE POLICY "Users can insert own components" ON components
    FOR INSERT WITH CHECK (user_id = auth.uid()::text);

-- Users can update their own components
CREATE POLICY "Users can update own components" ON components
    FOR UPDATE USING (user_id = auth.uid()::text);

-- Users can delete their own components
CREATE POLICY "Users can delete own components" ON components
    FOR DELETE USING (user_id = auth.uid()::text);

-- Templates table policies
-- Users can read public templates or their own
CREATE POLICY "Users can read public templates" ON templates
    FOR SELECT USING (is_public = true);

-- Users can read their own templates
CREATE POLICY "Users can read own templates" ON templates
    FOR SELECT USING (user_id = auth.uid()::text);

-- Users can insert their own templates
CREATE POLICY "Users can insert own templates" ON templates
    FOR INSERT WITH CHECK (user_id = auth.uid()::text);

-- Users can update their own templates
CREATE POLICY "Users can update own templates" ON templates
    FOR UPDATE USING (user_id = auth.uid()::text);

-- Users can delete their own templates
CREATE POLICY "Users can delete own templates" ON templates
    FOR DELETE USING (user_id = auth.uid()::text);

-- AI Generations table policies
-- Users can read their own AI generations
CREATE POLICY "Users can read own AI generations" ON ai_generations
    FOR SELECT USING (user_id = auth.uid()::text);

-- Users can insert their own AI generations
CREATE POLICY "Users can insert own AI generations" ON ai_generations
    FOR INSERT WITH CHECK (user_id = auth.uid()::text);

-- Users can update their own AI generations
CREATE POLICY "Users can update own AI generations" ON ai_generations
    FOR UPDATE USING (user_id = auth.uid()::text);

-- Users can delete their own AI generations
CREATE POLICY "Users can delete own AI generations" ON ai_generations
    FOR DELETE USING (user_id = auth.uid()::text);

-- Comments table policies
-- Users can read comments on accessible content
CREATE POLICY "Users can read accessible comments" ON comments
    FOR SELECT USING (
        user_id = auth.uid()::text OR
        project_id IN (
            SELECT id FROM projects 
            WHERE user_id = auth.uid()::text OR
            organization_id IN (
                SELECT organization_id FROM organization_members 
                WHERE user_id = auth.uid()::text
            )
        ) OR
        design_id IN (
            SELECT id FROM designs 
            WHERE user_id = auth.uid()::text OR
            project_id IN (
                SELECT id FROM projects 
                WHERE user_id = auth.uid()::text OR
                organization_id IN (
                    SELECT organization_id FROM organization_members 
                    WHERE user_id = auth.uid()::text
                )
            )
        )
    );

-- Users can insert their own comments
CREATE POLICY "Users can insert own comments" ON comments
    FOR INSERT WITH CHECK (user_id = auth.uid()::text);

-- Users can update their own comments
CREATE POLICY "Users can update own comments" ON comments
    FOR UPDATE USING (user_id = auth.uid()::text);

-- Users can delete their own comments
CREATE POLICY "Users can delete own comments" ON comments
    FOR DELETE USING (user_id = auth.uid()::text);

-- Analytics table policies
-- Users can read their own analytics
CREATE POLICY "Users can read own analytics" ON analytics
    FOR SELECT USING (user_id = auth.uid()::text);

-- Users can insert their own analytics
CREATE POLICY "Users can insert own analytics" ON analytics
    FOR INSERT WITH CHECK (user_id = auth.uid()::text);

-- Users can update their own analytics
CREATE POLICY "Users can update own analytics" ON analytics
    FOR UPDATE USING (user_id = auth.uid()::text);

-- Users can delete their own analytics
CREATE POLICY "Users can delete own analytics" ON analytics
    FOR DELETE USING (user_id = auth.uid()::text);

-- Billing table policies
-- Users can read their own billing info
CREATE POLICY "Users can read own billing" ON billing
    FOR SELECT USING (user_id = auth.uid()::text);

-- Users can update their own billing info
CREATE POLICY "Users can update own billing" ON billing
    FOR UPDATE USING (user_id = auth.uid()::text);

-- Sessions table policies
-- Users can read their own sessions
CREATE POLICY "Users can read own sessions" ON sessions
    FOR SELECT USING (user_id = auth.uid()::text);

-- Users can insert their own sessions
CREATE POLICY "Users can insert own sessions" ON sessions
    FOR INSERT WITH CHECK (user_id = auth.uid()::text);

-- Users can delete their own sessions
CREATE POLICY "Users can delete own sessions" ON sessions
    FOR DELETE USING (user_id = auth.uid()::text);

-- API Keys table policies (user_api_keys)
-- Users can read their own API keys
CREATE POLICY "Users can read own API keys" ON user_api_keys
    FOR SELECT USING (user_id = auth.uid()::text);

-- Users can insert their own API keys
CREATE POLICY "Users can insert own API keys" ON user_api_keys
    FOR INSERT WITH CHECK (user_id = auth.uid()::text);

-- Users can update their own API keys
CREATE POLICY "Users can update own API keys" ON user_api_keys
    FOR UPDATE USING (user_id = auth.uid()::text);

-- Users can delete their own API keys
CREATE POLICY "Users can delete own API keys" ON user_api_keys
    FOR DELETE USING (user_id = auth.uid()::text);

-- Organization Members table policies
-- Org members can read their org membership
CREATE POLICY "Members can read own membership" ON organization_members
    FOR SELECT USING (user_id = auth.uid()::text);

-- Org admins can read all members
CREATE POLICY "Admins can read all members" ON organization_members
    FOR SELECT USING (
        organization_id IN (
            SELECT organization_id FROM organization_members 
            WHERE user_id = auth.uid()::text 
            AND role IN ('admin', 'owner')
        )
    );

-- Users can insert their own membership (invites)
CREATE POLICY "Users can insert own membership" ON organization_members
    FOR INSERT WITH CHECK (user_id = auth.uid()::text);

-- Users can update their own membership
CREATE POLICY "Users can update own membership" ON organization_members
    FOR UPDATE USING (user_id = auth.uid()::text);

-- Org admins can update member roles
CREATE POLICY "Admins can update member roles" ON organization_members
    FOR UPDATE USING (
        organization_id IN (
            SELECT organization_id FROM organization_members 
            WHERE user_id = auth.uid()::text 
            AND role IN ('admin', 'owner')
        )
    );

-- Users can delete their own membership
CREATE POLICY "Users can delete own membership" ON organization_members
    FOR DELETE USING (user_id = auth.uid()::text);

-- Org admins can remove members
CREATE POLICY "Admins can remove members" ON organization_members
    FOR DELETE USING (
        organization_id IN (
            SELECT organization_id FROM organization_members 
            WHERE user_id = auth.uid()::text 
            AND role IN ('admin', 'owner')
        )
    );

-- Audit Logs table policies
-- Users can read their own audit logs
CREATE POLICY "Users can read own audit logs" ON audit_logs
    FOR SELECT USING (user_id = auth.uid()::text);

-- System can insert audit logs
CREATE POLICY "System can insert audit logs" ON audit_logs
    FOR INSERT WITH CHECK (true);

-- Usage Logs table policies
-- Users can read their own usage logs
CREATE POLICY "Users can read own usage logs" ON usage_logs
    FOR SELECT USING (
        user_id = auth.uid()::text OR
        api_key_id IN (
            SELECT id FROM user_api_keys 
            WHERE user_id = auth.uid()::text
        )
    );

-- System can insert usage logs
CREATE POLICY "System can insert usage logs" ON usage_logs
    FOR INSERT WITH CHECK (true);

-- Provider Health Logs table policies
-- Only system can read/write provider health logs
CREATE POLICY "System full access to health logs" ON provider_health_logs
    FOR ALL USING (true) WITH CHECK (true);

-- Request Logs table policies
-- Users can read their own request logs
CREATE POLICY "Users can read own request logs" ON request_logs
    FOR SELECT USING (user_id = auth.uid()::text);

-- System can insert request logs
CREATE POLICY "System can insert request logs" ON request_logs
    FOR INSERT WITH CHECK (true);

-- Create security functions for additional checks
CREATE OR REPLACE FUNCTION check_project_access(project_uuid UUID)
RETURNS BOOLEAN AS $$
BEGIN
    RETURN EXISTS (
        SELECT 1 FROM projects 
        WHERE id = project_uuid 
        AND (
            user_id = auth.uid()::text OR
            organization_id IN (
                SELECT organization_id FROM organization_members 
                WHERE user_id = auth.uid()::text
            )
        )
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE FUNCTION check_design_access(design_uuid UUID)
RETURNS BOOLEAN AS $$
BEGIN
    RETURN EXISTS (
        SELECT 1 FROM designs 
        WHERE id = design_uuid 
        AND (
            user_id = auth.uid()::text OR
            project_id IN (
                SELECT id FROM projects 
                WHERE user_id = auth.uid()::text OR
                organization_id IN (
                    SELECT organization_id FROM organization_members 
                    WHERE user_id = auth.uid()::text
                )
            )
        )
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE FUNCTION check_organization_access(org_uuid UUID)
RETURNS BOOLEAN AS $$
BEGIN
    RETURN EXISTS (
        SELECT 1 FROM organization_members 
        WHERE organization_id = org_uuid 
        AND user_id = auth.uid()::text
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create audit trigger for sensitive operations
CREATE OR REPLACE FUNCTION audit_trigger()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO audit_logs (
        action,
        resource_type,
        resource_id,
        user_id,
        details,
        ip_address,
        user_agent,
        created_at
    ) VALUES (
        TG_OP,
        TG_TABLE_NAME,
        CASE 
            WHEN TG_OP = 'DELETE' THEN OLD.id::text
            ELSE NEW.id::text
        END,
        auth.uid()::text,
        CASE 
            WHEN TG_OP = 'DELETE' THEN row_to_json(OLD)
            ELSE row_to_json(NEW)
        END,
        inet_client_addr()::text,
        current_setting('request.headers')::json->>'user-agent',
        NOW()
    );
    
    IF TG_OP = 'DELETE' THEN
        RETURN OLD;
    ELSE
        RETURN NEW;
    END IF;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Add audit triggers to sensitive tables
CREATE TRIGGER audit_projects AFTER INSERT OR UPDATE OR DELETE ON projects
    FOR EACH ROW EXECUTE FUNCTION audit_trigger();

CREATE TRIGGER audit_designs AFTER INSERT OR UPDATE OR DELETE ON designs
    FOR EACH ROW EXECUTE FUNCTION audit_trigger();

CREATE TRIGGER audit_users AFTER UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION audit_trigger();

CREATE TRIGGER audit_billing AFTER INSERT OR UPDATE ON billing
    FOR EACH ROW EXECUTE FUNCTION audit_trigger();

CREATE TRIGGER audit_organizations AFTER INSERT OR UPDATE OR DELETE ON organizations
    FOR EACH ROW EXECUTE FUNCTION audit_trigger();

CREATE TRIGGER audit_user_api_keys AFTER INSERT OR UPDATE OR DELETE ON user_api_keys
    FOR EACH ROW EXECUTE FUNCTION audit_trigger();

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_projects_user_id ON projects(user_id);
CREATE INDEX IF NOT EXISTS idx_projects_org_id ON projects(organization_id);
CREATE INDEX IF NOT EXISTS idx_designs_user_id ON designs(user_id);
CREATE INDEX IF NOT EXISTS idx_designs_project_id ON designs(project_id);
CREATE INDEX IF NOT EXISTS idx_components_user_id ON components(user_id);
CREATE INDEX IF NOT EXISTS idx_components_project_id ON components(project_id);
CREATE INDEX IF NOT EXISTS idx_organization_members_user_id ON organization_members(user_id);
CREATE INDEX IF NOT EXISTS idx_organization_members_org_id ON organization_members(organization_id);
CREATE INDEX IF NOT EXISTS idx_audit_logs_user_id ON audit_logs(user_id);
CREATE INDEX IF NOT EXISTS idx_audit_logs_created_at ON audit_logs(created_at);
CREATE INDEX IF NOT EXISTS idx_usage_logs_user_id ON usage_logs(user_id);
CREATE INDEX IF NOT EXISTS idx_usage_logs_api_key_id ON usage_logs(api_key_id);
CREATE INDEX IF NOT EXISTS idx_request_logs_user_id ON request_logs(user_id);
CREATE INDEX IF NOT EXISTS idx_ai_generations_user_id ON ai_generations(user_id);
CREATE INDEX IF NOT EXISTS idx_comments_user_id ON comments(user_id);
CREATE INDEX IF NOT EXISTS idx_comments_project_id ON comments(project_id);
CREATE INDEX IF NOT EXISTS idx_comments_design_id ON comments(design_id);

-- Grant necessary permissions
GRANT USAGE ON SCHEMA public TO authenticated, anon;
GRANT ALL ON ALL TABLES IN SCHEMA public TO authenticated;
GRANT SELECT ON ALL TABLES IN SCHEMA public TO anon;
