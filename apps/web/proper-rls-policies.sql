-- Create proper RLS policies for profiles table
-- These policies work with Clerk authentication

-- 1. Allow service role to do everything (for server operations)
CREATE POLICY "Service role full access" ON profiles
  FOR ALL USING (auth.role() = 'service_role');

-- 2. Allow users to read their own profile
CREATE POLICY "Users can read own profile" ON profiles
  FOR SELECT USING (auth.jwt() ->> 'clerk_id' = clerk_id);

-- 3. Allow users to insert their own profile (self-registration)
CREATE POLICY "Users can insert own profile" ON profiles
  FOR INSERT WITH CHECK (auth.jwt() ->> 'clerk_id' = clerk_id);

-- 4. Allow users to update their own profile
CREATE POLICY "Users can update own profile" ON profiles
  FOR UPDATE USING (auth.jwt() ->> 'clerk_id' = clerk_id);

-- 5. Allow users to delete their own profile
CREATE POLICY "Users can delete own profile" ON profiles
  FOR DELETE USING (auth.jwt() ->> 'clerk_id' = clerk_id);

-- Make sure RLS is enabled
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
