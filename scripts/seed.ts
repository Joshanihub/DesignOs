#!/usr/bin/env tsx

/**
 * Database Seed Script
 * 
 * This script seeds the database with initial data for development,
 * testing, and production deployment.
 */

import { PrismaClient, Plan, Framework } from '@prisma/client'

interface SeedData {
  users: any[]
  projects: any[]
  components: any[]
  aiProviders: any[]
  organizations: any[]
}

class DatabaseSeeder {
  private db: PrismaClient
  private isProduction: boolean

  constructor() {
    this.db = new PrismaClient()
    this.isProduction = process.env.NODE_ENV === 'production'
  }

  async seedAll() {
    try {
      console.log('🌱 Starting database seeding...')
      
      if (this.isProduction) {
        console.log('⚠️  Production environment detected - seeding with production data only')
        await this.seedProductionData()
      } else {
        console.log('🧪 Development environment detected - seeding with sample data')
        await this.seedDevelopmentData()
      }
      
      console.log('✅ Database seeding completed successfully')
    } catch (error) {
      console.error('❌ Database seeding failed:', error)
      throw error
    } finally {
      await this.db.$disconnect()
    }
  }

  private async seedProductionData() {
    // Seed AI providers
    await this.seedAIProviders()
    
    // Seed essential components
    await this.seedComponents()
    
    console.log('✅ Production data seeded')
  }

  private async seedDevelopmentData() {
    // Clear existing data (only in development)
    await this.clearDatabase()
    
    // Seed all data
    await this.seedUsers()
    await this.seedOrganizations()
    await this.seedProjects()
    await this.seedComponents()
    await this.seedAIProviders()
    
    console.log('✅ Development data seeded')
  }

  private async clearDatabase() {
    console.log('🧹 Clearing existing data...')
    
    // Delete in order of dependencies
    await this.db.comment.deleteMany()
    await this.db.aIGeneration.deleteMany()
    await this.db.projectAnalytics.deleteMany()
    await this.db.projectVersion.deleteMany()
    await this.db.shuffleHistory.deleteMany()
    await this.db.project.deleteMany()
    await this.db.component.deleteMany()
    await this.db.organizationMember.deleteMany()
    await this.db.organization.deleteMany()
    await this.db.userAPIKey.deleteMany()
    await this.db.auditLog.deleteMany()
    await this.db.requestLog.deleteMany()
    await this.db.usageLog.deleteMany()
    await this.db.providerHealthLog.deleteMany()
    await this.db.aIProviderKey.deleteMany()
    await this.db.aIProvider.deleteMany()
    await this.db.user.deleteMany()
    
    console.log('✅ Database cleared')
  }

  private async seedUsers() {
    console.log('👥 Seeding users...')
    
    const users = [
      {
        uuid: '00000000-0000-0000-0000-000000000001',
        email: 'admin@designos.ai',
        name: 'Admin User',
        plan: 'ENTERPRISE' as Plan,
        aigenerationsused: 0,
        aigenerationslimit: 1000,
        styleProfile: {
          preferredColors: ['#000000', '#FFD700', '#FFFFFF'],
          typography: 'modern',
          layoutStyle: 'minimalist'
        },
        brandKit: {
          primaryColor: '#FFD700',
          secondaryColor: '#000000',
          logo: '/assets/logo.png'
        }
      },
      {
        uuid: '00000000-0000-0000-0000-000000000002',
        email: 'pro@designos.ai',
        name: 'Pro User',
        plan: 'PRO' as Plan,
        aigenerationsused: 15,
        aigenerationslimit: 100,
        styleProfile: {
          preferredColors: ['#1a1a1a', '#FFD700', '#f0f0f0'],
          typography: 'elegant',
          layoutStyle: 'bold'
        }
      },
      {
        uuid: '00000000-0000-0000-0000-000000000003',
        email: 'free@designos.ai',
        name: 'Free User',
        plan: 'FREE' as Plan,
        aigenerationsused: 5,
        aigenerationslimit: 10
      }
    ]

    for (const userData of users) {
      await this.db.user.create({ data: userData })
    }

    console.log(`✅ Created ${users.length} users`)
  }

  private async seedOrganizations() {
    console.log('🏢 Seeding organizations...')
    
    const organizations = [
      {
        name: 'DesignOS Team',
        slug: 'designos-team',
        plan: 'ENTERPRISE' as Plan,
        ownerId: 'user_1',
        brandKit: {
          primaryColor: '#FFD700',
          secondaryColor: '#000000',
          logo: '/assets/org-logo.png'
        }
      },
      {
        name: 'Creative Agency',
        slug: 'creative-agency',
        plan: 'TEAM' as Plan,
        ownerId: 'user_2'
      }
    ]

    for (const orgData of organizations) {
      await this.db.organization.create({ data: orgData })
    }

    console.log(`✅ Created ${organizations.length} organizations`)
  }

  private async seedProjects() {
    console.log('🎨 Seeding projects...')
    
    const projects = [
      {
        name: 'Landing Page Redesign',
        slug: 'landing-page-redesign',
        description: 'Modern landing page with dark theme and gold accents',
        thumbnail: '/assets/projects/landing-thumb.png',
        htmlcontent: this.generateSampleHTML('Landing Page'),
        csscontent: this.generateSampleCSS(),
        componenttree: JSON.stringify({
          type: 'div',
          props: { className: 'landing-page' },
          children: [
            { type: 'header', props: { className: 'hero' } },
            { type: 'section', props: { className: 'features' } },
            { type: 'footer', props: { className: 'footer' } }
          ]
        }),
        designtokens: JSON.stringify({
          colors: {
            primary: '#FFD700',
            secondary: '#000000',
            background: '#1a1a1a'
          },
          typography: {
            heading: 'Inter',
            body: 'Inter'
          }
        }),
        metadata: JSON.stringify({
          mode: 'landing-page',
          styles: ['modern', 'minimalist'],
          industry: 'technology',
          framework: 'HTML'
        }),
        framework: 'HTML' as Framework,
        ispublished: true,
        publishedslug: 'landing-page-redesign',
        publishedAt: new Date(),
        user_id: 'user_1'
      },
      {
        name: 'Dashboard Interface',
        slug: 'dashboard-interface',
        description: 'Analytics dashboard with real-time data visualization',
        thumbnail: '/assets/projects/dashboard-thumb.png',
        htmlcontent: this.generateSampleHTML('Dashboard'),
        componenttree: JSON.stringify({
          type: 'div',
          props: { className: 'dashboard' },
          children: [
            { type: 'nav', props: { className: 'sidebar' } },
            { type: 'main', props: { className: 'content' } }
          ]
        }),
        metadata: JSON.stringify({
          mode: 'dashboard',
          styles: ['modern', 'data-driven'],
          industry: 'analytics',
          framework: 'REACT'
        }),
        framework: 'REACT' as Framework,
        user_id: 'user_2'
      },
      {
        name: 'Portfolio Website',
        slug: 'portfolio-website',
        description: 'Personal portfolio with project showcase',
        htmlcontent: this.generateSampleHTML('Portfolio'),
        csscontent: this.generateSampleCSS(),
        componenttree: JSON.stringify({
          type: 'div',
          props: { className: 'portfolio' },
          children: [
            { type: 'header', props: { className: 'hero' } },
            { type: 'section', props: { className: 'projects' } }
          ]
        }),
        designtokens: JSON.stringify({
          colors: {
            primary: '#FFD700',
            secondary: '#000000',
            background: '#1a1a1a'
          },
          typography: {
            heading: 'Inter',
            body: 'Inter'
          }
        }),
        metadata: JSON.stringify({
          mode: 'portfolio',
          styles: ['creative', 'personal'],
          industry: 'creative',
          framework: 'NEXTJS'
        }),
        framework: 'NEXTJS' as Framework,
        user_id: 'user_3'
      }
    ]

    for (const projectData of projects) {
      await this.db.project.create({ data: projectData })
    }

    console.log(`✅ Created ${projects.length} projects`)
  }

  private async seedComponents() {
    console.log('🧩 Seeding components...')
    
    const components = [
      {
        name: 'Hero Section',
        category: 'layout',
        description: 'Full-width hero section with call-to-action',
        thumbnail: '/assets/components/hero-thumb.png',
        htmlCode: `<section class="hero">
  <div class="container">
    <h1>Welcome to DesignOS</h1>
    <p>Create stunning designs with AI</p>
    <button class="cta-button">Get Started</button>
  </div>
</section>`,
        cssCode: `.hero {
  background: linear-gradient(135deg, #000000, #1a1a1a);
  color: #ffffff;
  padding: 100px 0;
  text-align: center;
}

.cta-button {
  background: #FFD700;
  color: #000000;
  padding: 12px 24px;
  border: none;
  border-radius: 8px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
}

.cta-button:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 16px rgba(255, 215, 0, 0.3);
}`,
        reactCode: `const HeroSection = () => {
  return (
    <section className="hero">
      <div className="container">
        <h1>Welcome to DesignOS</h1>
        <p>Create stunning designs with AI</p>
        <button className="cta-button">Get Started</button>
      </div>
    </section>
  )
}`,
        tags: ['hero', 'landing', 'cta', 'modern'],
        isPremium: false,
        usageCount: 1250
      },
      {
        name: 'Navigation Bar',
        category: 'navigation',
        description: 'Responsive navigation with dropdown menu',
        htmlCode: `<nav class="navbar">
  <div class="nav-brand">DesignOS</div>
  <ul class="nav-menu">
    <li><a href="#home">Home</a></li>
    <li><a href="#features">Features</a></li>
    <li><a href="#pricing">Pricing</a></li>
    <li><a href="#contact">Contact</a></li>
  </ul>
  <button class="nav-toggle">☰</button>
</nav>`,
        cssCode: `.navbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1rem 2rem;
  background: rgba(0, 0, 0, 0.95);
  backdrop-filter: blur(10px);
}

.nav-brand {
  font-size: 1.5rem;
  font-weight: bold;
  color: #FFD700;
}

.nav-menu {
  display: flex;
  list-style: none;
  gap: 2rem;
}

.nav-menu a {
  color: #ffffff;
  text-decoration: none;
  transition: color 0.3s ease;
}

.nav-menu a:hover {
  color: #FFD700;
}`,
        tags: ['navigation', 'navbar', 'responsive', 'menu'],
        isPremium: false,
        usageCount: 890
      },
      {
        name: 'Feature Card',
        category: 'cards',
        description: 'Animated feature card with hover effects',
        htmlCode: `<div class="feature-card">
  <div class="card-icon">🚀</div>
  <h3 class="card-title">AI-Powered</h3>
  <p class="card-description">Generate designs instantly with advanced AI technology</p>
  <a href="#" class="card-link">Learn More →</a>
</div>`,
        cssCode: `.feature-card {
  background: linear-gradient(135deg, #1a1a1a, #2a2a2a);
  border: 1px solid rgba(255, 215, 0, 0.2);
  border-radius: 16px;
  padding: 2rem;
  text-align: center;
  transition: all 0.3s ease;
}

.feature-card:hover {
  transform: translateY(-8px);
  border-color: #FFD700;
  box-shadow: 0 16px 32px rgba(255, 215, 0, 0.2);
}

.card-icon {
  font-size: 3rem;
  margin-bottom: 1rem;
}

.card-title {
  color: #FFD700;
  font-size: 1.25rem;
  margin-bottom: 0.5rem;
}

.card-link {
  color: #FFD700;
  text-decoration: none;
  font-weight: 600;
}`,
        tags: ['card', 'feature', 'hover', 'animated'],
        isPremium: true,
        usageCount: 567
      }
    ]

    for (const componentData of components) {
      await this.db.component.create({ data: componentData })
    }

    console.log(`✅ Created ${components.length} components`)
  }

  private async seedAIProviders() {
    console.log('🤖 Seeding AI providers...')
    
    const providers = [
      {
        name: 'Anthropic Claude',
        type: 'anthropic',
        isActive: true,
        priority: 1,
        models: JSON.stringify({
          'claude-3-5-sonnet-20241022': {
            maxTokens: 200000,
            costPerInputToken: 0.000003,
            costPerOutputToken: 0.000015,
            capabilities: ['text', 'code', 'analysis']
          },
          'claude-3-haiku-20240307': {
            maxTokens: 200000,
            costPerInputToken: 0.00000025,
            costPerOutputToken: 0.00000125,
            capabilities: ['text', 'code']
          }
        }),
        config: JSON.stringify({
          baseUrl: 'https://api.anthropic.com',
          timeout: 30000,
          retries: 3
        }),
        healthStatus: JSON.stringify({
          status: 'healthy',
          lastCheck: new Date().toISOString(),
          responseTime: 245
        }),
        lastHealthCheck: new Date()
      },
      {
        name: 'OpenAI GPT',
        type: 'openai',
        isActive: false,
        priority: 2,
        models: JSON.stringify({
          'gpt-4-turbo': {
            maxTokens: 128000,
            costPerInputToken: 0.00001,
            costPerOutputToken: 0.00003,
            capabilities: ['text', 'code', 'vision']
          },
          'gpt-3.5-turbo': {
            maxTokens: 16384,
            costPerInputToken: 0.0000005,
            costPerOutputToken: 0.0000015,
            capabilities: ['text', 'code']
          }
        }),
        config: JSON.stringify({
          baseUrl: 'https://api.openai.com',
          timeout: 30000,
          retries: 3
        }),
        healthStatus: JSON.stringify({
          status: 'inactive',
          lastCheck: new Date().toISOString()
        })
      }
    ]

    for (const providerData of providers) {
      await this.db.aIProvider.create({ data: providerData })
    }

    console.log(`✅ Created ${providers.length} AI providers`)
  }

  private generateSampleHTML(pageType: string): string {
    return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${pageType} - DesignOS</title>
    <link rel="stylesheet" href="styles.css">
</head>
<body>
    <header class="header">
        <nav class="navbar">
            <div class="logo">DesignOS</div>
            <ul class="nav-links">
                <li><a href="#home">Home</a></li>
                <li><a href="#features">Features</a></li>
                <li><a href="#pricing">Pricing</a></li>
            </ul>
        </nav>
    </header>
    
    <main class="main">
        <section class="hero">
            <h1>Welcome to ${pageType}</h1>
            <p>Create stunning designs with AI-powered tools</p>
            <button class="cta-button">Get Started</button>
        </section>
        
        <section class="features">
            <div class="container">
                <h2>Features</h2>
                <div class="feature-grid">
                    <div class="feature-card">
                        <h3>AI Generation</h3>
                        <p>Generate designs instantly with advanced AI</p>
                    </div>
                    <div class="feature-card">
                        <h3>Real-time Collaboration</h3>
                        <p>Work together with your team in real-time</p>
                    </div>
                    <div class="feature-card">
                        <h3>Export Options</h3>
                        <p>Export to multiple formats and platforms</p>
                    </div>
                </div>
            </div>
        </section>
    </main>
    
    <footer class="footer">
        <div class="container">
            <p>&copy; 2024 DesignOS. All rights reserved.</p>
        </div>
    </footer>
</body>
</html>`
  }

  private generateSampleCSS(): string {
    return `/* DesignOS Default Styles */
:root {
  --primary-color: #FFD700;
  --secondary-color: #000000;
  --background-color: #1a1a1a;
  --text-color: #ffffff;
  --text-muted: #a0a0a0;
  --border-color: #333333;
}

* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
  background-color: var(--background-color);
  color: var(--text-color);
  line-height: 1.6;
}

.container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 2rem;
}

.header {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  background: rgba(0, 0, 0, 0.95);
  backdrop-filter: blur(10px);
  z-index: 1000;
}

.navbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1rem 2rem;
}

.logo {
  font-size: 1.5rem;
  font-weight: bold;
  color: var(--primary-color);
}

.nav-links {
  display: flex;
  list-style: none;
  gap: 2rem;
}

.nav-links a {
  color: var(--text-color);
  text-decoration: none;
  transition: color 0.3s ease;
}

.nav-links a:hover {
  color: var(--primary-color);
}

.hero {
  padding: 150px 0 100px;
  text-align: center;
  background: linear-gradient(135deg, var(--background-color), #2a2a2a);
}

.hero h1 {
  font-size: 3.5rem;
  margin-bottom: 1rem;
  background: linear-gradient(135deg, var(--primary-color), #fff);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.cta-button {
  background: var(--primary-color);
  color: var(--secondary-color);
  padding: 1rem 2rem;
  border: none;
  border-radius: 8px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  margin-top: 2rem;
}

.cta-button:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 16px rgba(255, 215, 0, 0.3);
}

.features {
  padding: 100px 0;
}

.features h2 {
  text-align: center;
  font-size: 2.5rem;
  margin-bottom: 3rem;
  color: var(--primary-color);
}

.feature-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 2rem;
}

.feature-card {
  background: linear-gradient(135deg, #2a2a2a, #333333);
  border: 1px solid rgba(255, 215, 0, 0.2);
  border-radius: 16px;
  padding: 2rem;
  text-align: center;
  transition: all 0.3s ease;
}

.feature-card:hover {
  transform: translateY(-8px);
  border-color: var(--primary-color);
  box-shadow: 0 16px 32px rgba(255, 215, 0, 0.2);
}

.feature-card h3 {
  color: var(--primary-color);
  margin-bottom: 1rem;
}

.footer {
  padding: 2rem 0;
  text-align: center;
  border-top: 1px solid var(--border-color);
}

@media (max-width: 768px) {
  .hero h1 {
    font-size: 2.5rem;
  }
  
  .nav-links {
    display: none;
  }
  
  .feature-grid {
    grid-template-columns: 1fr;
  }
}`
  }

  async seedSpecific(type: string) {
    switch (type) {
      case 'users':
        await this.seedUsers()
        break
      case 'projects':
        await this.seedProjects()
        break
      case 'components':
        await this.seedComponents()
        break
      case 'providers':
        await this.seedAIProviders()
        break
      default:
        console.log('❌ Unknown seed type:', type)
    }
  }

  async reset() {
    if (this.isProduction) {
      console.error('❌ Cannot reset database in production')
      return
    }
    
    await this.clearDatabase()
    console.log('✅ Database reset completed')
  }
}

// CLI interface
async function main() {
  const command = process.argv[2]
  const type = process.argv[3]
  
  const seeder = new DatabaseSeeder()
  
  switch (command) {
    case 'all':
      await seeder.seedAll()
      break
    case 'reset':
      await seeder.reset()
      break
    case 'seed':
      if (type) {
        await seeder.seedSpecific(type)
      } else {
        console.error('❌ Please specify a type to seed')
        process.exit(1)
      }
      break
    default:
      console.log(`
🌱 Database Seed CLI

Usage:
  npm run seed all                    # Seed all data
  npm run seed reset                  # Clear all data (dev only)
  npm run seed seed <type>            # Seed specific type

Types:
  users        - Seed users
  projects     - Seed projects
  components   - Seed UI components
  providers    - Seed AI providers

Examples:
  npm run seed all
  npm run seed seed users
  npm run seed seed components
      `)
  }
}

if (require.main === module) {
  main().catch(console.error)
}

export { DatabaseSeeder }
