# NexaForge UI Studio

AI-powered next-generation frontend design platform that combines the best of Figma, v0.dev, Framer, Webflow, and Claude Artifacts into one immersive, intelligent design operating system.

## 🚀 Quick Start

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Set up environment variables:**
   ```bash
   cp .env.example .env
   ```
   Fill in your API keys for Clerk, Anthropic, Supabase, and Stripe.

3. **Set up the database:**
   ```bash
   npx prisma generate
   npx prisma db push
   ```

4. **Run the development server:**
   ```bash
   npm run dev
   ```

## 🏗️ Architecture

### Monorepo Structure
```
nexaforge/
├── apps/
│   ├── web/                 # Next.js 14 main application
│   └── mcp-server/         # MCP server for integrations
├── packages/
│   ├── ui/                  # Shared design system (shadcn/ui)
│   ├── db/                  # Prisma database client
│   └── types/               # Shared TypeScript types
└── prisma/
    └── schema.prisma        # Database schema
```

### Tech Stack
- **Frontend:** Next.js 14.2, React 18.3, TypeScript 5.4
- **Styling:** Tailwind CSS 3.4, shadcn/ui, Framer Motion 11
- **3D & Canvas:** Three.js, React Three Fiber, Fabric.js, Konva.js
- **AI:** Anthropic Claude, OpenAI GPT-4o, Replicate
- **Database:** PostgreSQL, Prisma ORM, Supabase
- **Auth:** Clerk (social login, MFA, organizations)
- **Payments:** Stripe (subscriptions, usage billing)
- **Real-time:** Supabase Realtime, WebSockets

## ✨ Features Built

### ✅ Core Infrastructure
- [x] Turborepo monorepo setup
- [x] Next.js 14.2 with App Router
- [x] Clerk authentication with middleware
- [x] Prisma database schema
- [x] TypeScript configuration

### ✅ AI Design Generation
- [x] Claude API integration with streaming
- [x] Production-grade design generation
- [x] WCAG 2.2 AA accessibility
- [x] Responsive design by default
- [x] Multiple framework support (HTML, React, Vue, Next.js)

### ✅ Visual Editor
- [x] Fabric.js canvas integration
- [x] Drag & drop interface
- [x] Shape tools (rectangle, circle, text)
- [x] Properties panel (colors, opacity)
- [x] Export functionality

### ✅ Shuffle Engine
- [x] AI-powered layout shuffling
- [x] Color palette generation
- [x] Typography updates
- [x] Shuffle history tracking
- [x] Multiple shuffle modes (Layout, Color, Typography, Full, Subtle)

### ✅ User Interface
- [x] Beautiful landing page
- [x] Sign-in/sign-up flows
- [x] Dashboard with project management
- [x] Dark/light theme support
- [x] Responsive design

## 🚧 In Progress

### 🔄 Stripe Integration
- Subscription management
- Usage-based billing
- Webhook handlers

### 📱 Responsive Preview
- Device frame simulation
- Multi-device preview
- Orientation toggle

### 🎨 3D Components
- Three.js integration
- 3D shapes and animations
- WebGL backgrounds

## 📋 TODO

### High Priority
- [ ] Complete Stripe integration
- [ ] Project CRUD operations
- [ ] Component library (200+ components)

### Medium Priority
- [ ] Animation studio with GSAP
- [ ] Export engine (multiple formats)
- [ ] Publish engine with public URLs
- [ ] Real-time collaboration

### Low Priority
- [ ] MCP server for integrations
- [ ] Advanced analytics
- [ ] CLI tool

## 🔧 Development

### Scripts
```bash
# Development
npm run dev              # Start development server
npm run build            # Build for production
npm run start            # Start production server

# Database
npm run db:generate      # Generate Prisma client
npm run db:push          # Push schema to database
npm run db:studio        # Open Prisma Studio

# Linting
npm run lint             # Run ESLint
npm run type-check       # Run TypeScript check
```

### Environment Variables
Copy `.env.example` to `.env` and configure:

- `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` - Clerk authentication
- `CLERK_SECRET_KEY` - Clerk server key
- `ANTHROPIC_API_KEY` - Claude AI API
- `DATABASE_URL` - PostgreSQL connection
- `NEXT_PUBLIC_SUPABASE_URL` - Supabase URL
- `STRIPE_SECRET_KEY` - Stripe payments

## 🎯 Design Philosophy

NexaForge is built on these principles:

1. **Production-First:** Every generated design is ready for production
2. **Accessibility by Default:** WCAG 2.2 AA compliance built-in
3. **AI-Powered Creativity:** AI enhances, doesn't replace human creativity
4. **Developer Experience:** Clean code, proper TypeScript, excellent DX
5. **Performance First:** Optimized for Core Web Vitals

## 📄 License

MIT License - see LICENSE file for details.

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

---

Built with ❤️ using Next.js, TypeScript, and modern web technologies.
