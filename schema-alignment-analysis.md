# Database Schema Alignment Analysis

## 🔍 **Current Issues Identified:**

### **Users Table - Inconsistent Column Names:**

| Current Schema | Issue | Should Be |
|----------------|-------|-----------|
| `emailverified` | snake_case | ✅ `emailverified` |
| `authprovider` | snake_case | ✅ `authprovider` |
| `loginattempts` | snake_case | ✅ `loginattempts` |
| `lockeduntil` | snake_case | ✅ `lockeduntil` |
| `lastloginat` | snake_case | ✅ `lastloginat` |
| `ai_generations_used` | snake_case | ✅ `ai_generations_used` |
| `ai_generations_limit` | snake_case | ✅ `ai_generations_limit` |
| `stripe_customer_id` | snake_case | ✅ `stripe_customer_id` |
| `styleprofile` | snake_case | ✅ `styleprofile` |
| `customskills` | snake_case | ✅ `customskills` |
| `brandkit` | snake_case | ✅ `brandkit` |
| `passwordhash` | snake_case | ✅ `passwordhash` |
| `hascompletedonboarding` | snake_case | ✅ `hascompletedonboarding` |
| `project_limit` | snake_case | ✅ `project_limit` |
| `passwordresettoken` | snake_case | ✅ `passwordresettoken` |
| `passwordresetexpires` | snake_case | ✅ `passwordresetexpires` |

### **DUPLICATE COLUMNS - Critical Issue:**

| Duplicate Column | Type | Should Keep |
|------------------|------|-------------|
| `password_hash` | camelCase | ❌ Remove (use `passwordhash`) |
| `email_verified` | camelCase | ❌ Remove (use `emailverified`) |
| `last_login_at` | camelCase | ❌ Remove (use `lastloginat`) |
| `login_attempts` | camelCase | ❌ Remove (use `loginattempts`) |
| `locked_until` | camelCase | ❌ Remove (use `lockeduntil`) |
| `password_reset_token` | camelCase | ❌ Remove (use `passwordresettoken`) |
| `password_reset_expires` | camelCase | ❌ Remove (use `passwordresetexpires`) |
| `has_completed_onboarding` | camelCase | ❌ Remove (use `hascompletedonboarding`) |
| `style_profile` | camelCase | ❌ Remove (use `styleprofile`) |
| `custom_skills` | camelCase | ❌ Remove (use `customskills`) |
| `brand_kit` | camelCase | ❌ Remove (use `brandkit`) |
| `auth_provider` | camelCase | ❌ Remove (use `authprovider`) |

## 🎯 **Alignment Strategy:**

### **Phase 1: Database Cleanup**
1. **Remove duplicate camelCase columns** from database
2. **Keep all snake_case columns** (they're already being used correctly)
3. **Update Prisma schema** to match cleaned database

### **Phase 2: Code Consistency**
1. **Update all API endpoints** to use snake_case column names
2. **Update authentication code** to use snake_case column names
3. **Update frontend components** to use camelCase (mapped from snake_case)

### **Phase 3: Migration Script**
Create a migration to:
1. **Drop duplicate columns** safely
2. **Verify data integrity**
3. **Update constraints**

## 📋 **Migration Plan:**

### **Step 1: Backup Database**
```sql
CREATE TABLE users_backup AS SELECT * FROM users;
```

### **Step 2: Drop Duplicate Columns**
```sql
-- Drop duplicate camelCase columns
ALTER TABLE users DROP COLUMN IF EXISTS password_hash;
ALTER TABLE users DROP COLUMN IF EXISTS email_verified;
ALTER TABLE users DROP COLUMN IF EXISTS last_login_at;
ALTER TABLE users DROP COLUMN IF EXISTS login_attempts;
ALTER TABLE users DROP COLUMN IF EXISTS locked_until;
ALTER TABLE users DROP COLUMN IF EXISTS password_reset_token;
ALTER TABLE users DROP COLUMN IF EXISTS password_reset_expires;
ALTER TABLE users DROP COLUMN IF EXISTS has_completed_onboarding;
ALTER TABLE users DROP COLUMN IF EXISTS style_profile;
ALTER TABLE users DROP COLUMN IF EXISTS custom_skills;
ALTER TABLE users DROP COLUMN IF EXISTS brand_kit;
ALTER TABLE users DROP COLUMN IF EXISTS auth_provider;
```

### **Step 3: Update Prisma Schema**
```prisma
model User {
  id                String    @id @default(dbgenerated("gen_random_uuid()")) @map("id")
  uuid              String    @unique @map("uuid")
  email             String    @unique @map("email")
  name              String?   @map("name")
  avatar            String?   @map("avatar")
  plan              Plan      @default(FREE) @map("plan")
  emailverified     Boolean   @default(false) @map("emailverified")
  authprovider      String    @default("local") @map("authprovider")
  loginattempts     Int       @default(0) @map("loginattempts")
  lockeduntil       DateTime? @map("lockeduntil")
  lastloginat       DateTime? @map("lastloginat")
  created_at        DateTime  @default(now()) @map("created_at")
  updated_at        DateTime  @updatedAt @map("updated_at")
  ai_generations_used Int     @default(0) @map("ai_generations_used")
  ai_generations_limit Int    @default(10) @map("ai_generations_limit")
  stripe_customer_id String?  @unique @map("stripe_customer_id")
  styleprofile      Json?     @map("styleprofile")
  customskills      Json?     @map("customskills")
  brandkit          Json?     @map("brandkit")
  passwordhash      String?   @map("passwordhash")
  hascompletedonboarding Boolean @default(false) @map("hascompletedonboarding")
  project_limit     Int       @default(3) @map("project_limit")
  passwordresettoken String?  @unique @map("passwordresettoken")
  passwordresetexpires DateTime? @map("passwordresetexpires")

  // Relations
  projects          Project[]
  folders           Folder[]
  ai_generations    AiGeneration[]
  user_api_keys     UserApiKey[]
  // ... other relations
}
```

## 🚀 **Benefits of Alignment:**

1. **✅ Consistent Column Naming** - No more snake_case vs camelCase confusion
2. **✅ Simplified Authentication** - All auth code uses same column names
3. **✅ Better Performance** - No duplicate columns
4. **✅ Easier Maintenance** - Single source of truth for column names
5. **✅ Future-Proof** - No more schema mismatches

## 📊 **Impact Analysis:**

| Component | Current State | After Alignment |
|-----------|---------------|------------------|
| **Database** | Duplicate columns | Clean schema |
| **Prisma** | Mixed naming | Consistent snake_case |
| **API Code** | Mixed naming | Consistent snake_case |
| **Frontend** | Mixed naming | Consistent camelCase (mapped) |
| **Authentication** | Working but complex | Simplified and reliable |

## 🎯 **Next Steps:**

1. **Create migration script** to clean database
2. **Update Prisma schema** to match cleaned database
3. **Run migration** safely with backup
4. **Test authentication flow** thoroughly
5. **Verify all API endpoints** work correctly

This alignment will permanently solve the schema mismatch issues that caused the authentication problems we just fixed!
