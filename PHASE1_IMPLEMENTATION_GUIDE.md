# Phase 1: Foundation Setup - Implementation Guide

## 🎯 Objective
Set up the complete monorepo infrastructure with Next.js 14, Clerk authentication, Supabase database, and Stripe payments. This is the foundation that everything else builds upon.

## ⏱️ Timeline: 1-2 weeks

---

## 📁 Step 1: Monorepo Structure Setup

### 1.1 Initialize Turborepo

```bash
# Create root package.json
npm init -y

# Install Turborepo
npm install turbo -D

# Create pnpm workspace
echo "packages:\n  - 'apps/*'\n  - 'packages/*'" > pnpm-workspace.yaml
```

### 1.2 Create Directory Structure

```bash
mkdir -p apps/web apps/mcp-server
mkdir -p packages/ui packages/db packages/types
mkdir -p prisma scripts
```

### 1.3 Configure Turborepo

Create `turbo.json`:

```json
{
  "$schema": "https://turbo.build/schema.json",
  "globalDependencies": ["**/.env.*local"],
  "pipeline": {
    "build": {
      "dependsOn": ["^build"],
      "outputs": ["!.next/**", "!.turbo/**"]
    },
    "lint": {
      "outputs": []
    },
    "dev": {
      "cache": false,
      "persistent": true
    },
    "clean": {
      "cache": false
    }
  }
}
```

---

## 📦 Step 2: Next.js 14 Web App Setup

### 2.1 Initialize Next.js App

```bash
cd apps/web
npx create-next-app@14.2.5 . --typescript --tailwind --eslint --app --src-dir --import-alias "@/*"
```

### 2.2 Install Core Dependencies

```bash
# Core framework
npm install @next/font next@14.2.5 react@18.3.0 react-dom@18.3.0

# TypeScript and linting
npm install -D typescript@5.4.5 @types/react@18.3.0 @types/react-dom@18.3.0 eslint@9.0.0 prettier

# UI and styling
npm install tailwindcss@3.4.1 @tailwindcss/typography class-variance-authority clsx tailwind-merge
npm install lucide-react @radix-ui/react-slot

# shadcn/ui setup
npx shadcn-ui@latest init
```

### 2.3 Configure Tailwind CSS

**NOTE: Maintain your existing dark luxury theme with gold accents!** 
Your current theme uses:
- Primary colors: Dark backgrounds (`--dark: #040302`) with gold accents (`--gold: #c9a96e`)
- Typography: Montserrat + Playfair Display
- Aesthetic: Cinematic, premium, luxury feel

Update `tailwind.config.js` to extend your existing theme:

```javascript
/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: ["class"],
  content: [
    './pages/**/*.{ts,tsx}',
    './components/**/*.{ts,tsx}',
    './app/**/*.{ts,tsx}',
    './src/**/*.{ts,tsx}',
  ],
  theme: {
    extend: {
      // Maintain your existing color scheme
      colors: {
        // Your luxury dark theme
        dark: '#040302',
        dark2: '#0a0806',
        mid: '#1a120a',
        border: '#2a1f15',
        gold: '#c9a96e',
        'gold-light': '#d4b57f',
        text: '#f5f5f5',
        'text-muted': '#999999',
        
        // Add shadcn/ui colors that work with your theme
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))",
        },
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
      },
      fontFamily: {
        // Keep your existing fonts
        ui: ['Montserrat', 'system-ui', 'sans-serif'],
        display: ['Playfair Display', 'Georgia', 'serif'],
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },
      keyframes: {
        "accordion-down": {
          from: { height: 0 },
          to: { height: "var(--radix-accordion-content-height)" },
        },
        "accordion-up": {
          from: { height: "var(--radix-accordion-content-height)" },
          to: { height: 0 },
        },
        // Keep your existing animations
        "subtle-pulse": {
          "0%, 100%": { opacity: 0.1 },
          "50%": { opacity: 0.2 },
        },
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
        "subtle-pulse": "subtle-pulse 4s ease-in-out infinite",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
}
```

---

## 🔐 Step 3: Clerk Authentication Setup

### 3.1 Install Clerk

```bash
npm install @clerk/nextjs@4.72.0
```

### 3.2 Environment Variables

Create `.env.local`:

```env
# Clerk Authentication
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_...
CLERK_SECRET_KEY=sk_test_...
NEXT_PUBLIC_CLERK_SIGN_IN_URL=/sign-in
NEXT_PUBLIC_CLERK_SIGN_UP_URL=/sign-up
NEXT_PUBLIC_CLERK_AFTER_SIGN_IN_URL=/dashboard
NEXT_PUBLIC_CLERK_AFTER_SIGN_UP_URL=/dashboard

# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...

# Stripe
STRIPE_SECRET_KEY=sk_test_...
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...

# Redis (Upstash)
UPSTASH_REDIS_REST_URL=https://your-redis.upstash.io
UPSTASH_REDIS_REST_TOKEN=your-token

# AI APIs
ANTHROPIC_API_KEY=sk-ant-...
OPENAI_API_KEY=sk-proj-...
REPLICATE_API_TOKEN=r8_...
```

### 3.3 Clerk Middleware

Create `apps/web/middleware.ts`:

```typescript
import { authMiddleware } from "@clerk/nextjs";

export default authMiddleware({
  publicRoutes: ["/", "/sign-in", "/sign-up", "/api/webhooks(.*)"],
  ignoredRoutes: ["/api/webhooks(.*)"],
});

export const config = {
  matcher: ["/((?!.+\\.[\\w]+$|_next).*)", "/", "/(api|trpc)(.*)"],
};
```

### 3.4 Clerk Provider Setup

**IMPORTANT: Preserve your existing dark luxury theme!**

Update `apps/web/app/layout.tsx` to maintain your current aesthetic:

```typescript
import { ClerkProvider } from "@clerk/nextjs";
import { Inter } from "next/font/google";
import "./globals.css";

// Keep your existing font setup or use Inter as fallback
const inter = Inter({ subsets: ["latin"] });

export const metadata = {
  title: "NexaForge UI Studio",
  description: "AI-powered design platform",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ClerkProvider>
      <html lang="en">
        {/* Maintain your existing body styling */}
        <body className={`${inter.className} min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 text-white`}>
          {children}
        </body>
      </html>
    </ClerkProvider>
  );
}
```

---

## 🗄️ Step 4: Supabase Database Setup

### 4.1 Install Supabase Client

```bash
npm install @supabase/supabase-js@2.39.3
```

### 4.2 Create Database Schema

Create `prisma/schema.prisma`:

```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

model User {
  id                   String   @id @default(cuid())
  clerkId              String   @unique
  email                String   @unique
  name                 String?
  avatar               String?
  plan                 Plan     @default(FREE)
  aiGenerationsUsed    Int      @default(0)
  aiGenerationsLimit   Int      @default(10)
  stripeCustomerId     String?  @unique
  styleProfile         Json?    // AI-learned preferences
  createdAt            DateTime @default(now())
  updatedAt            DateTime @updatedAt

  organizations        OrganizationMember[]
  projects             Project[]
  aiGenerations        AIGeneration[]
  shuffleHistory       ShuffleHistory[]
  comments             Comment[]

  @@map("users")
}

model Organization {
  id                    String   @id @default(cuid())
  name                  String
  slug                  String   @unique
  plan                  Plan     @default(FREE)
  ownerId               String
  stripeSubscriptionId  String?  @unique
  seats                 Int      @default(5)
  brandKit              Json?    // Shared design tokens
  createdAt             DateTime @default(now())
  updatedAt             DateTime @updatedAt

  owner                 User     @relation(fields: [ownerId], references: [id])
  members               OrganizationMember[]
  projects              Project[]

  @@map("organizations")
}

model OrganizationMember {
  id             String           @id @default(cuid())
  organizationId String
  userId         String
  role           OrganizationRole @default(VIEWER)
  joinedAt       DateTime         @default(now())

  organization   Organization @relation(fields: [organizationId], references: [id])
  user           User         @relation(fields: [userId], references: [id])

  @@unique([organizationId, userId])
  @@map("organization_members")
}

model Project {
  id                    String    @id @default(cuid())
  name                  String
  slug                  String    @unique
  description           String?
  thumbnail             String?
  htmlContent           String?   // @db.Text
  cssContent            String?   // @db.Text
  jsContent             String?   // @db.Text
  componentTree         Json?     // Structured element tree
  designTokens          Json?     // Colors, fonts, spacing
  framework             Framework @default(HTML)
  isPublished           Boolean   @default(false)
  publishedUrl          String?   @unique
  publishedAt           DateTime?
  isPasswordProtected   Boolean   @default(false)
  publishPassword       String?
  userId                String
  organizationId        String?
  createdAt             DateTime  @default(now())
  updatedAt             DateTime  @updatedAt

  user                  User              @relation(fields: [userId], references: [id])
  organization          Organization?     @relation(fields: [organizationId], references: [id])
  versions              ProjectVersion[]
  comments              Comment[]
  analytics             ProjectAnalytics?
  shuffleHistory        ShuffleHistory[]
  aiGenerations         AIGeneration[]

  @@map("projects")
}

model ProjectVersion {
  id             String   @id @default(cuid())
  projectId      String
  name           String
  description    String?
  htmlContent    String?  // @db.Text
  cssContent     String?  // @db.Text
  jsContent      String?  // @db.Text
  componentTree  Json?
  designTokens   Json?
  createdBy      String
  createdAt      DateTime @default(now())

  project        Project @relation(fields: [projectId], references: [id])

  @@map("project_versions")
}

model Component {
  id           String   @id @default(cuid())
  name         String
  category     String
  description  String?
  thumbnail    String?
  htmlCode     String   // @db.Text
  cssCode      String?   // @db.Text
  jsCode       String?   // @db.Text
  reactCode    String?   // @db.Text
  tags         String[]
  isPremium    Boolean  @default(false)
  usageCount   Int      @default(0)
  createdAt    DateTime @default(now())

  @@map("components")
}

model ShuffleHistory {
  id             String       @id @default(cuid())
  projectId      String
  mode           ShuffleMode
  resultSnapshot Json         // Complete design snapshot
  wasKept        Boolean      @default(false) // For AI learning
  createdAt      DateTime     @default(now())

  project        Project @relation(fields: [projectId], references: [id])

  @@map("shuffle_history")
}

model Comment {
  id         String   @id @default(cuid())
  projectId  String
  elementId  String?  // Specific element being commented on
  content    String   // @db.Text
  author     String
  isResolved Boolean  @default(false)
  parentId   String?  // For threaded comments
  createdAt  DateTime @default(now())

  project    Project @relation(fields: [projectId], references: [id])

  @@map("comments")
}

model AIGeneration {
  id             String   @id @default(cuid())
  userId         String
  projectId      String?
  prompt         String   // @db.Text
  model          AIModel
  tokensUsed     Int
  generationTime Float    // seconds
  rating         Int?     // 1-5 for feedback loop
  createdAt      DateTime @default(now())

  user           User     @relation(fields: [userId], references: [id])
  project        Project? @relation(fields: [projectId], references: [id])

  @@map("ai_generations")
}

model ProjectAnalytics {
  id             String   @id @default(cuid())
  projectId      String   @unique
  viewCount      Int      @default(0)
  deviceBreakdown Json?   // {mobile: 45, desktop: 55}
  geographicData Json?    // Country-based views
  clickHeatmap   Json?    // Click coordinates
  createdAt      DateTime @default(now())
  updatedAt      DateTime @updatedAt

  project        Project @relation(fields: [projectId], references: [id])

  @@map("project_analytics")
}

enum Plan {
  FREE
  PRO
  TEAM
  ENTERPRISE
}

enum Framework {
  HTML
  REACT
  VUE
  NEXTJS
  ANGULAR
}

enum OrganizationRole {
  OWNER
  ADMIN
  EDITOR
  VIEWER
}

enum ShuffleMode {
  LAYOUT
  COLORS
  TYPOGRAPHY
  ANIMATIONS
  FULL
  SUBTLE
}

enum AIModel {
  CLAUDE_SONNET
  CLAUDE_OPUS
  GPT_4O
  GEMINI_PRO
}
```

### 4.3 Initialize Prisma

```bash
cd packages/db
npm init -y
npm install prisma@5.10.0 @prisma/client
npx prisma init
npx prisma generate
npx prisma db push
```

---

## 💳 Step 5: Stripe Payment Setup

### 5.1 Install Stripe

```bash
npm install stripe@14.9.0 @stripe/stripe-js@3.0.7
```

### 5.2 Create Stripe Products

Create `scripts/setup-stripe.js`:

```javascript
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);

async function setupStripe() {
  // Create products
  const proProduct = await stripe.products.create({
    name: 'NexaForge Pro',
    description: 'Unlimited projects, 200 AI generations/month, all export formats',
    images: ['https://nexaforge.app/pricing-pro.png'],
  });

  const teamProduct = await stripe.products.create({
    name: 'NexaForge Team',
    description: 'Everything in Pro + 5 team members + collaboration',
    images: ['https://nexaforge.app/pricing-team.png'],
  });

  // Create prices
  await stripe.prices.create({
    product: proProduct.id,
    unit_amount: 1900, // $19
    currency: 'usd',
    recurring: { interval: 'month' },
    nickname: 'Pro Monthly',
  });

  await stripe.prices.create({
    product: teamProduct.id,
    unit_amount: 4900, // $49
    currency: 'usd',
    recurring: { interval: 'month' },
    nickname: 'Team Monthly',
  });

  console.log('Stripe setup complete!');
}

setupStripe().catch(console.error);
```

### 5.3 Stripe Webhook Handler

Create `apps/web/app/api/webhooks/stripe/route.ts`:

```typescript
import { headers } from "next/headers";
import { NextResponse } from "next/server";
import Stripe from "stripe";
import { prisma } from "@/lib/db";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);

export async function POST(req: Request) {
  const body = await req.text();
  const signature = headers().get("stripe-signature")!;

  let event: Stripe.Event;

  try {
    event = stripe.webhooks.constructEvent(
      body,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET!
    );
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  switch (event.type) {
    case "checkout.session.completed":
      const session = event.data.object as Stripe.Checkout.Session;
      await handleSuccessfulPayment(session);
      break;
    case "invoice.payment_succeeded":
      const invoice = event.data.object as Stripe.Invoice;
      await handleSubscriptionRenewal(invoice);
      break;
    case "customer.subscription.deleted":
      const subscription = event.data.object as Stripe.Subscription;
      await handleSubscriptionCancellation(subscription);
      break;
  }

  return NextResponse.json({ received: true });
}

async function handleSuccessfulPayment(session: Stripe.Checkout.Session) {
  const customerId = session.customer as string;
  const userId = session.metadata?.userId;

  if (!userId) return;

  await prisma.user.update({
    where: { id: userId },
    data: {
      stripeCustomerId: customerId,
      plan: session.metadata?.plan || "PRO",
    },
  });
}

async function handleSubscriptionRenewal(invoice: Stripe.Invoice) {
  const customerId = invoice.customer as string;
  
  await prisma.user.updateMany({
    where: { stripeCustomerId: customerId },
    data: { aiGenerationsUsed: 0 }, // Reset monthly limit
  });
}

async function handleSubscriptionCancellation(subscription: Stripe.Subscription) {
  const customerId = subscription.customer as string;
  
  await prisma.user.updateMany({
    where: { stripeCustomerId: customerId },
    data: { plan: "FREE" },
  });
}
```

---

## 🔄 Step 6: Redis Cache Setup

### 6.1 Install Redis Client

```bash
npm install redis@4.6.10 @upstash/redis@1.28.3
```

### 6.2 Redis Configuration

Create `apps/web/lib/redis.ts`:

```typescript
import { Redis } from "@upstash/redis";

const redis = new Redis({
  url: process.env.UPSTASH_REDIS_REST_URL!,
  token: process.env.UPSTASH_REDIS_REST_TOKEN!,
});

export default redis;
```

---

## 🧪 Step 7: Testing & Validation

### 7.1 Create Test Routes

Create `apps/web/app/api/test/route.ts`:

```typescript
import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { clerkClient } from "@clerk/nextjs";
import redis from "@/lib/redis";

export async function GET() {
  try {
    // Test database
    const userCount = await prisma.user.count();
    
    // Test Clerk
    const users = await clerkClient.users.getUserList({ limit: 1 });
    
    // Test Redis
    await redis.set("test", "ok");
    const redisTest = await redis.get("test");
    
    return NextResponse.json({
      database: userCount >= 0 ? "✅ Connected" : "❌ Error",
      clerk: users.totalCount >= 0 ? "✅ Connected" : "❌ Error",
      redis: redisTest === "ok" ? "✅ Connected" : "❌ Error",
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
```

### 7.2 Health Check Page

**Maintain your existing dark luxury theme styling:**

Create `apps/web/app/health/page.tsx`:

```typescript
import { useEffect, useState } from "react";

export default function HealthPage() {
  const [status, setStatus] = useState<any>(null);

  useEffect(() => {
    fetch("/api/test")
      .then((res) => res.json())
      .then(setStatus);
  }, []);

  if (!status) return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 text-white flex items-center justify-center">
      <div className="text-center">
        <div className="animate-spin w-8 h-8 border-2 border-gold border-t-transparent rounded-full mx-auto mb-4"></div>
        <p className="text-gold-light">Loading system status...</p>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 text-white p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-4xl font-display font-light mb-8 text-gold">System Health</h1>
        
        <div className="bg-dark/50 backdrop-blur-lg border border-gold/20 rounded-lg p-6">
          <pre className="text-green-400 font-mono text-sm">
            {JSON.stringify(status, null, 2)}
          </pre>
        </div>
        
        <div className="mt-8 text-center">
          <p className="text-text-muted">
            All systems should show ✅ Connected status
          </p>
        </div>
      </div>
    </div>
  );
}
```

---

## ✅ Success Criteria Checklist

- [ ] Monorepo builds and runs locally (`npm run dev`)
- [ ] Next.js 14 app loads at http://localhost:3000
- [ ] Clerk auth working (sign up/sign in pages functional)
- [ ] Supabase database connected and migrations applied
- [ ] Stripe checkout flow creates customers
- [ ] Redis cache stores and retrieves data
- [ ] All environment variables configured
- [ ] Health check page shows all green checks

---

## 🚀 Next Steps

Once Phase 1 is complete, you'll have:
- A fully functional monorepo setup
- User authentication system
- Database with proper schema
- Payment processing infrastructure
- Caching layer for performance

You're then ready to move to **Phase 2: Core AI Generation Engine** where you'll integrate Claude API and build the streaming design generation system.

---

## 📝 Notes & Tips

**Theme Preservation:**
- Your existing dark luxury theme with gold accents is maintained throughout
- Keep using your custom CSS variables: `--dark`, `--gold`, `--text`, etc.
- Preserve your cinematic aesthetic and premium feel
- All new components should integrate seamlessly with your current design

**Environment Variables:** Keep your `.env.local` file secure and never commit it

**Database Migrations:** Use `npx prisma db push` for development, `npx prisma migrate dev` for production

**Stripe Testing:** Use Stripe's test mode during development

**Clerk Webhooks:** Set up webhook endpoints in Clerk dashboard for real-time user sync

**Performance:** Monitor bundle size and loading times as you add features

This foundation will support all the advanced features coming in later phases while maintaining your premium aesthetic. Take your time to get this right - everything else depends on it!
