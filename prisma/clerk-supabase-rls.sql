-- DesignOS Clerk-Supabase RLS Setup Script
-- This script sets up Row Level Security for all DesignOS tables using Clerk authentication

-- First, enable RLS on all user-specific tables and add user_id columns where needed

-- Projects Table
ALTER TABLE "public"."projects" 
ADD COLUMN IF NOT EXISTS user_id TEXT NOT NULL DEFAULT auth.jwt()->>'sub';

CREATE INDEX IF NOT EXISTS idx_projects_user_id ON "public"."projects"(user_id);
ALTER TABLE "public"."projects" ENABLE ROW LEVEL SECURITY;

-- Project Versions Table
ALTER TABLE "public"."project_versions" 
ADD COLUMN IF NOT EXISTS user_id TEXT NOT NULL DEFAULT auth.jwt()->>'sub';

CREATE INDEX IF NOT EXISTS idx_project_versions_user_id ON "public"."project_versions"(user_id);
ALTER TABLE "public"."project_versions" ENABLE ROW LEVEL SECURITY;

-- Comments Table
ALTER TABLE "public"."comments" 
ADD COLUMN IF NOT EXISTS user_id TEXT NOT NULL DEFAULT auth.jwt()->>'sub';

CREATE INDEX IF NOT EXISTS idx_comments_user_id ON "public"."comments"(user_id);
ALTER TABLE "public"."comments" ENABLE ROW LEVEL SECURITY;

-- AI Generations Table
ALTER TABLE "public"."ai_generations" 
ADD COLUMN IF NOT EXISTS user_id TEXT NOT NULL DEFAULT auth.jwt()->>'sub';

CREATE INDEX IF NOT EXISTS idx_ai_generations_user_id ON "public"."ai_generations"(user_id);
ALTER TABLE "public"."ai_generations" ENABLE ROW LEVEL SECURITY;

-- User API Keys Table
ALTER TABLE "public"."user_api_keys" 
ADD COLUMN IF NOT EXISTS user_id TEXT NOT NULL DEFAULT auth.jwt()->>'sub';

CREATE INDEX IF NOT EXISTS idx_user_api_keys_user_id ON "public"."user_api_keys"(user_id);
ALTER TABLE "public"."user_api_keys" ENABLE ROW LEVEL SECURITY;

-- Request Logs Table
ALTER TABLE "public"."request_logs" 
ADD COLUMN IF NOT EXISTS user_id TEXT;

CREATE INDEX IF NOT EXISTS idx_request_logs_user_id ON "public"."request_logs"(user_id);
ALTER TABLE "public"."request_logs" ENABLE ROW LEVEL SECURITY;

-- Usage Logs Table
ALTER TABLE "public"."usage_logs" 
ADD COLUMN IF NOT EXISTS user_id TEXT;

CREATE INDEX IF NOT EXISTS idx_usage_logs_user_id ON "public"."usage_logs"(user_id);
ALTER TABLE "public"."usage_logs" ENABLE ROW LEVEL SECURITY;

-- Audit Logs Table
ALTER TABLE "public"."audit_logs" 
ADD COLUMN IF NOT EXISTS user_id TEXT;

CREATE INDEX IF NOT EXISTS idx_audit_logs_user_id ON "public"."audit_logs"(user_id);
ALTER TABLE "public"."audit_logs" ENABLE ROW LEVEL SECURITY;

-- User Consent Table
ALTER TABLE "public"."user_consent" 
ADD COLUMN IF NOT EXISTS user_id TEXT NOT NULL DEFAULT auth.jwt()->>'sub';

CREATE INDEX IF NOT EXISTS idx_user_consent_user_id ON "public"."user_consent"(user_id);
ALTER TABLE "public"."user_consent" ENABLE ROW LEVEL SECURITY;

-- Data Requests Table
ALTER TABLE "public"."data_requests" 
ADD COLUMN IF NOT EXISTS user_id TEXT NOT NULL DEFAULT auth.jwt()->>'sub';

CREATE INDEX IF NOT EXISTS idx_data_requests_user_id ON "public"."data_requests"(user_id);
ALTER TABLE "public"."data_requests" ENABLE ROW LEVEL SECURITY;

-- Project Analytics Table (through project relationship)
ALTER TABLE "public"."project_analytics" ENABLE ROW LEVEL SECURITY;

-- Gallery Designs Table
ALTER TABLE "public"."gallery_designs" 
ADD COLUMN IF NOT EXISTS user_id TEXT NOT NULL DEFAULT auth.jwt()->>'sub';

CREATE INDEX IF NOT EXISTS idx_gallery_designs_user_id ON "public"."gallery_designs"(user_id);
ALTER TABLE "public"."gallery_designs" ENABLE ROW LEVEL SECURITY;

-- Project Collaborators Table
ALTER TABLE "public"."project_collaborators" 
ADD COLUMN IF NOT EXISTS user_id TEXT NOT NULL DEFAULT auth.jwt()->>'sub';

CREATE INDEX IF NOT EXISTS idx_project_collaborators_user_id ON "public"."project_collaborators"(user_id);
ALTER TABLE "public"."project_collaborators" ENABLE ROW LEVEL SECURITY;

-- Shuffle History Table
ALTER TABLE "public"."shuffle_history" 
ADD COLUMN IF NOT EXISTS user_id TEXT NOT NULL DEFAULT auth.jwt()->>'sub';

CREATE INDEX IF NOT EXISTS idx_shuffle_history_user_id ON "public"."shuffle_history"(user_id);
ALTER TABLE "public"."shuffle_history" ENABLE ROW LEVEL SECURITY;

-- Now create RLS policies for each table

-- Projects RLS Policies
CREATE POLICY "Users can view their own projects" ON "public"."projects"
FOR SELECT TO authenticated
USING ((select auth.jwt()->>'sub') = (user_id)::text);

CREATE POLICY "Users can insert their own projects" ON "public"."projects"
FOR INSERT TO authenticated
WITH CHECK (((select auth.jwt()->>'sub') = (user_id)::text));

CREATE POLICY "Users can update their own projects" ON "public"."projects"
FOR UPDATE TO authenticated
USING ((select auth.jwt()->>'sub') = (user_id)::text)
WITH CHECK (((select auth.jwt()->>'sub') = (user_id)::text));

CREATE POLICY "Users can delete their own projects" ON "public"."projects"
FOR DELETE TO authenticated
USING ((select auth.jwt()->>'sub') = (user_id)::text));

-- Project Versions RLS Policies
CREATE POLICY "Users can view their own project versions" ON "public"."project_versions"
FOR SELECT TO authenticated
USING ((select auth.jwt()->>'sub') = (user_id)::text);

CREATE POLICY "Users can insert their own project versions" ON "public"."project_versions"
FOR INSERT TO authenticated
WITH CHECK (((select auth.jwt()->>'sub') = (user_id)::text));

CREATE POLICY "Users can update their own project versions" ON "public"."project_versions"
FOR UPDATE TO authenticated
USING ((select auth.jwt()->>'sub') = (user_id)::text)
WITH CHECK (((select auth.jwt()->>'sub') = (user_id)::text));

CREATE POLICY "Users can delete their own project versions" ON "public"."project_versions"
FOR DELETE TO authenticated
USING ((select auth.jwt()->>'sub') = (user_id)::text));

-- Comments RLS Policies
CREATE POLICY "Users can view their own comments" ON "public"."comments"
FOR SELECT TO authenticated
USING ((select auth.jwt()->>'sub') = (user_id)::text);

CREATE POLICY "Users can insert their own comments" ON "public"."comments"
FOR INSERT TO authenticated
WITH CHECK (((select auth.jwt()->>'sub') = (user_id)::text));

CREATE POLICY "Users can update their own comments" ON "public"."comments"
FOR UPDATE TO authenticated
USING ((select auth.jwt()->>'sub') = (user_id)::text)
WITH CHECK (((select auth.jwt()->>'sub') = (user_id)::text));

CREATE POLICY "Users can delete their own comments" ON "public"."comments"
FOR DELETE TO authenticated
USING ((select auth.jwt()->>'sub') = (user_id)::text));

-- AI Generations RLS Policies
CREATE POLICY "Users can view their own AI generations" ON "public"."ai_generations"
FOR SELECT TO authenticated
USING ((select auth.jwt()->>'sub') = (user_id)::text);

CREATE POLICY "Users can insert their own AI generations" ON "public"."ai_generations"
FOR INSERT TO authenticated
WITH CHECK (((select auth.jwt()->>'sub') = (user_id)::text));

CREATE POLICY "Users can update their own AI generations" ON "public"."ai_generations"
FOR UPDATE TO authenticated
USING ((select auth.jwt()->>'sub') = (user_id)::text)
WITH CHECK (((select auth.jwt()->>'sub') = (user_id)::text));

CREATE POLICY "Users can delete their own AI generations" ON "public"."ai_generations"
FOR DELETE TO authenticated
USING ((select auth.jwt()->>'sub') = (user_id)::text));

-- User API Keys RLS Policies
CREATE POLICY "Users can view their own API keys" ON "public"."user_api_keys"
FOR SELECT TO authenticated
USING ((select auth.jwt()->>'sub') = (user_id)::text);

CREATE POLICY "Users can insert their own API keys" ON "public"."user_api_keys"
FOR INSERT TO authenticated
WITH CHECK (((select auth.jwt()->>'sub') = (user_id)::text));

CREATE POLICY "Users can update their own API keys" ON "public"."user_api_keys"
FOR UPDATE TO authenticated
USING ((select auth.jwt()->>'sub') = (user_id)::text)
WITH CHECK (((select auth.jwt()->>'sub') = (user_id)::text));

CREATE POLICY "Users can delete their own API keys" ON "public"."user_api_keys"
FOR DELETE TO authenticated
USING ((select auth.jwt()->>'sub') = (user_id)::text));

-- Request Logs RLS Policies (allow viewing own logs, system can view all)
CREATE POLICY "Users can view their own request logs" ON "public"."request_logs"
FOR SELECT TO authenticated
USING ((select auth.jwt()->>'sub') = (user_id)::text OR user_id IS NULL);

CREATE POLICY "Users can insert their own request logs" ON "public"."request_logs"
FOR INSERT TO authenticated
WITH CHECK ((select auth.jwt()->>'sub') = (user_id)::text OR user_id IS NULL);

-- Usage Logs RLS Policies
CREATE POLICY "Users can view their own usage logs" ON "public"."usage_logs"
FOR SELECT TO authenticated
USING ((select auth.jwt()->>'sub') = (user_id)::text OR user_id IS NULL);

CREATE POLICY "Users can insert their own usage logs" ON "public"."usage_logs"
FOR INSERT TO authenticated
WITH CHECK ((select auth.jwt()->>'sub') = (user_id)::text OR user_id IS NULL);

-- Audit Logs RLS Policies
CREATE POLICY "Users can view their own audit logs" ON "public"."audit_logs"
FOR SELECT TO authenticated
USING ((select auth.jwt()->>'sub') = (user_id)::text OR user_id IS NULL);

CREATE POLICY "Users can insert their own audit logs" ON "public"."audit_logs"
FOR INSERT TO authenticated
WITH CHECK ((select auth.jwt()->>'sub') = (user_id)::text OR user_id IS NULL);

-- User Consent RLS Policies
CREATE POLICY "Users can view their own consent" ON "public"."user_consent"
FOR SELECT TO authenticated
USING ((select auth.jwt()->>'sub') = (user_id)::text);

CREATE POLICY "Users can insert their own consent" ON "public"."user_consent"
FOR INSERT TO authenticated
WITH CHECK (((select auth.jwt()->>'sub') = (user_id)::text));

CREATE POLICY "Users can update their own consent" ON "public"."user_consent"
FOR UPDATE TO authenticated
USING ((select auth.jwt()->>'sub') = (user_id)::text)
WITH CHECK (((select auth.jwt()->>'sub') = (user_id)::text));

CREATE POLICY "Users can delete their own consent" ON "public"."user_consent"
FOR DELETE TO authenticated
USING ((select auth.jwt()->>'sub') = (user_id)::text));

-- Data Requests RLS Policies
CREATE POLICY "Users can view their own data requests" ON "public"."data_requests"
FOR SELECT TO authenticated
USING ((select auth.jwt()->>'sub') = (user_id)::text);

CREATE POLICY "Users can insert their own data requests" ON "public"."data_requests"
FOR INSERT TO authenticated
WITH CHECK (((select auth.jwt()->>'sub') = (user_id)::text));

CREATE POLICY "Users can update their own data requests" ON "public"."data_requests"
FOR UPDATE TO authenticated
USING ((select auth.jwt()->>'sub') = (user_id)::text)
WITH CHECK (((select auth.jwt()->>'sub') = (user_id)::text));

CREATE POLICY "Users can delete their own data requests" ON "public"."data_requests"
FOR DELETE TO authenticated
USING ((select auth.jwt()->>'sub') = (user_id)::text));

-- Project Analytics RLS Policies (through project relationship)
CREATE POLICY "Users can view analytics for their own projects" ON "public"."project_analytics"
FOR SELECT TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM "public"."projects" 
    WHERE "projects"."id" = "project_analytics"."project_id" 
    AND "projects"."user_id" = auth.jwt()->>'sub'
  )
);

CREATE POLICY "Users can update analytics for their own projects" ON "public"."project_analytics"
FOR UPDATE TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM "public"."projects" 
    WHERE "projects"."id" = "project_analytics"."project_id" 
    AND "projects"."user_id" = auth.jwt()->>'sub'
  )
)
WITH CHECK (
  EXISTS (
    SELECT 1 FROM "public"."projects" 
    WHERE "projects"."id" = "project_analytics"."project_id" 
    AND "projects"."user_id" = auth.jwt()->>'sub'
  )
);

-- Gallery Designs RLS Policies
CREATE POLICY "Users can view their own gallery designs" ON "public"."gallery_designs"
FOR SELECT TO authenticated
USING ((select auth.jwt()->>'sub') = (user_id)::text);

CREATE POLICY "Users can insert their own gallery designs" ON "public"."gallery_designs"
FOR INSERT TO authenticated
WITH CHECK (((select auth.jwt()->>'sub') = (user_id)::text));

CREATE POLICY "Users can update their own gallery designs" ON "public"."gallery_designs"
FOR UPDATE TO authenticated
USING ((select auth.jwt()->>'>'sub') = (user_id)::text)
WITH CHECK (((select auth.jwt()->>'sub') = (user_id)::text));

CREATE POLICY "Users can delete their own gallery designs" ON "public"."gallery_designs"
FOR DELETE TO authenticated
USING ((select auth.jwt()->>'sub') = (user_id)::text));

-- Project Collaborators RLS Policies
CREATE POLICY "Users can view their own project collaborations" ON "public"."project_collaborators"
FOR SELECT TO authenticated
USING ((select auth.jwt()->>'sub') = (user_id)::text);

CREATE POLICY "Users can insert their own project collaborations" ON "public"."project_collaborators"
FOR INSERT TO authenticated
WITH CHECK (((select auth.jwt()->>'sub') = (user_id)::text));

CREATE POLICY "Users can update their own project collaborations" ON "public"."project_collaborators"
FOR UPDATE TO authenticated
USING ((select auth.jwt()->>'sub') = (user_id)::text)
WITH CHECK (((select auth.jwt()->>'sub') = (user_id)::text));

CREATE POLICY "Users can delete their own project collaborations" ON "public"."project_collaborators"
FOR DELETE TO authenticated
USING ((select auth.jwt()->>'sub') = (user_id)::text));

-- Shuffle History RLS Policies
CREATE POLICY "Users can view their own shuffle history" ON "public"."shuffle_history"
FOR SELECT TO authenticated
USING ((select auth.jwt()->>'sub') = (user_id)::text);

CREATE POLICY "Users can insert their own shuffle history" ON "public"."shuffle_history"
FOR INSERT TO authenticated
WITH CHECK (((select auth.jwt()->>'sub') = (user_id)::text));

CREATE POLICY "Users can update their own shuffle history" ON "public"."shuffle_history"
FOR UPDATE TO authenticated
USING ((select auth.jwt()->>'sub') = (user_id)::text)
WITH CHECK (((select auth.jwt()->>'sub') = (user_id)::text));

CREATE POLICY "Users can delete their own shuffle history" ON "public"."shuffle_history"
FOR DELETE TO authenticated
USING ((select auth.jwt()->>'sub') = (user_id)::text));

-- Public access policies for published content
CREATE POLICY "Anyone can view published projects" ON "public"."projects"
FOR SELECT TO public
USING (is_published = true);

CREATE POLICY "Anyone can view featured gallery designs" ON "public"."gallery_designs"
FOR SELECT TO public
USING (is_featured = true);

-- Grant necessary permissions
GRANT USAGE ON SCHEMA public TO authenticated, anon;
GRANT ALL ON ALL TABLES IN SCHEMA public TO authenticated;
GRANT SELECT ON ALL TABLES IN SCHEMA public TO anon;
