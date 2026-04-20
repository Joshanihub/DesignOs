import { db as prisma } from '../packages/db/src/index';
// import { PrismaClient } from '@prisma/client';
import type { Prisma } from '@prisma/client';

// const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seeding...');

  // Clean existing data
  await prisma.comment.deleteMany();
  await prisma.aIGeneration.deleteMany();
  await prisma.projectVersion.deleteMany();
  await prisma.projectAnalytics.deleteMany();
  await prisma.shuffleHistory.deleteMany();
  await prisma.project.deleteMany();
  await prisma.organizationMember.deleteMany();
  await prisma.organization.deleteMany();
  await prisma.user.deleteMany();
  await prisma.component.deleteMany();

  console.log('🧹 Cleaned existing data');

  // Create test users
  const testUsers = [
    {
      uuid: 'user-john-doe-uuid',
      email: 'john.doe@example.com',
      name: 'John Doe',
      avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=John',
      plan: 'PRO' as const,
      aiGenerationsLimit: 100,
    },
    {
      uuid: 'user-jane-smith-uuid',
      email: 'jane.smith@example.com',
      name: 'Jane Smith',
      avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Jane',
      plan: 'FREE' as const,
      aiGenerationsLimit: 10,
    },
    {
      uuid: 'user-alex-johnson-uuid',
      email: 'alex.johnson@example.com',
      name: 'Alex Johnson',
      avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Alex',
      plan: 'TEAM' as const,
      aiGenerationsLimit: 500,
    },
  ];

  const users = await Promise.all(
    testUsers.map(async (userData) => {
      return prisma.user.create({
        data: userData,
      });
    })
  );

  console.log(`👥 Created ${users.length} test users`);

  // Create test organization
  const organization = await prisma.organization.create({
    data: {
      name: 'DesignOS Team',
      slug: 'designos-team',
      plan: 'TEAM',
      ownerId: users[2].id, // Alex Johnson
      brandKit: {
        primaryColor: '#FFD700',
        secondaryColor: '#1a1a1a',
        fontFamily: 'Inter',
        logo: 'https://example.com/logo.png',
      } as Prisma.JsonObject,
    },
  });

  // Add organization members
  await prisma.organizationMember.createMany({
    data: [
      {
        organizationId: organization.id,
        userId: users[2].id, // Alex - Owner
        role: 'OWNER',
      },
      {
        organizationId: organization.id,
        userId: users[0].id, // John - Admin
        role: 'ADMIN',
      },
      {
        organizationId: organization.id,
        userId: users[1].id, // Jane - Editor
        role: 'EDITOR',
      },
    ],
  });

  console.log(`🏢 Created organization: ${organization.name}`);

  // Create test components
  const components = [
    {
      name: 'Hero Section',
      category: 'Landing Page',
      description: 'Modern hero section with gradient background and call-to-action',
      htmlCode: `<section class="hero"><h1>Welcome to DesignOS</h1><p>Create stunning designs</p><button>Get Started</button></section>`,
      cssCode: `.hero { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 4rem 2rem; text-align: center; color: white; }`,
      reactCode: `const Hero = () => (\n  <section className="hero">\n    <h1>Welcome to DesignOS</h1>\n    <p>Create stunning designs</p>\n    <button>Get Started</button>\n  </section>\n);`,
      tags: ['hero', 'landing', 'gradient', 'modern'],
      isPremium: false,
      usageCount: 145,
    },
    {
      name: 'Feature Card',
      category: 'Components',
      description: 'Elegant feature card with icon and hover effects',
      htmlCode: `<div class="feature-card"><div class="icon">🚀</div><h3>Fast Performance</h3><p>Lightning-fast design generation</p></div>`,
      cssCode: `.feature-card { background: white; padding: 2rem; border-radius: 12px; box-shadow: 0 4px 6px rgba(0,0,0,0.1); transition: transform 0.2s; } .feature-card:hover { transform: translateY(-4px); }`,
      tags: ['card', 'feature', 'hover', 'modern'],
      isPremium: true,
      usageCount: 89,
    },
    {
      name: 'Navigation Bar',
      category: 'Navigation',
      description: 'Clean navigation bar with dropdown menus',
      htmlCode: `<nav class="navbar"><div class="logo">DesignOS</div><ul><li>Features</li><li>Pricing</li><li>About</li></ul></nav>`,
      cssCode: `.navbar { display: flex; justify-content: space-between; align-items: center; padding: 1rem 2rem; background: white; box-shadow: 0 2px 4px rgba(0,0,0,0.1); }`,
      tags: ['navigation', 'navbar', 'header', 'responsive'],
      isPremium: false,
      usageCount: 234,
    },
  ];

  await prisma.component.createMany({
    data: components,
  });

  console.log(`🧩 Created ${components.length} components`);

  // Create test projects
  const projects = [
    {
      name: 'Modern SaaS Landing Page',
      slug: 'modern-saas-landing',
      description: 'A beautiful landing page for a modern SaaS product with hero section, features, and pricing',
      thumbnail: 'https://picsum.photos/seed/saas-landing/400/300.jpg',
      htmlContent: `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Modern SaaS</title>
</head>
<body>
    <nav class="navbar">
        <div class="logo">SaaSApp</div>
        <ul class="nav-links">
            <li><a href="#features">Features</a></li>
            <li><a href="#pricing">Pricing</a></li>
            <li><a href="#contact">Contact</a></li>
        </ul>
        <button class="cta-button">Get Started</button>
    </nav>
    
    <section class="hero">
        <h1>Build Better Products Faster</h1>
        <p>The modern platform for rapid development and deployment</p>
        <button class="hero-cta">Start Free Trial</button>
    </section>
    
    <section class="features">
        <h2>Powerful Features</h2>
        <div class="feature-grid">
            <div class="feature-card">
                <h3>Lightning Fast</h3>
                <p>Optimized performance for the best user experience</p>
            </div>
            <div class="feature-card">
                <h3>Secure by Default</h3>
                <p>Enterprise-grade security built into every layer</p>
            </div>
            <div class="feature-card">
                <h3>Scalable Architecture</h3>
                <p>Grow from startup to enterprise without limits</p>
            </div>
        </div>
    </section>
</body>
</html>`,
      cssContent: `:root {
    --primary: #6366f1;
    --primary-dark: #4f46e5;
    --secondary: #8b5cf6;
    --text: #1f2937;
    --text-light: #6b7280;
    --bg: #ffffff;
    --bg-light: #f9fafb;
}

* {
    margin: 0;
    padding: 0;
    box-sizing: border-box;
}

body {
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    line-height: 1.6;
    color: var(--text);
}

.navbar {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 1rem 2rem;
    background: var(--bg);
    border-bottom: 1px solid #e5e7eb;
}

.nav-links {
    display: flex;
    list-style: none;
    gap: 2rem;
}

.nav-links a {
    text-decoration: none;
    color: var(--text);
    font-weight: 500;
    transition: color 0.2s;
}

.nav-links a:hover {
    color: var(--primary);
}

.cta-button {
    background: var(--primary);
    color: white;
    border: none;
    padding: 0.5rem 1.5rem;
    border-radius: 0.5rem;
    font-weight: 600;
    cursor: pointer;
    transition: background 0.2s;
}

.cta-button:hover {
    background: var(--primary-dark);
}

.hero {
    padding: 6rem 2rem;
    text-align: center;
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    color: white;
}

.hero h1 {
    font-size: 3.5rem;
    font-weight: 800;
    margin-bottom: 1rem;
}

.hero p {
    font-size: 1.25rem;
    margin-bottom: 2rem;
    opacity: 0.9;
}

.hero-cta {
    background: white;
    color: var(--primary);
    border: none;
    padding: 1rem 2rem;
    border-radius: 0.5rem;
    font-size: 1.1rem;
    font-weight: 600;
    cursor: pointer;
    transition: transform 0.2s;
}

.hero-cta:hover {
    transform: translateY(-2px);
}

.features {
    padding: 6rem 2rem;
    background: var(--bg-light);
}

.features h2 {
    text-align: center;
    font-size: 2.5rem;
    margin-bottom: 3rem;
}

.feature-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
    gap: 2rem;
    max-width: 1200px;
    margin: 0 auto;
}

.feature-card {
    background: var(--bg);
    padding: 2rem;
    border-radius: 1rem;
    box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
    text-align: center;
    transition: transform 0.2s;
}

.feature-card:hover {
    transform: translateY(-4px);
}

.feature-card h3 {
    font-size: 1.5rem;
    margin-bottom: 1rem;
    color: var(--primary);
}

@media (max-width: 768px) {
    .navbar {
        flex-direction: column;
        gap: 1rem;
    }
    
    .nav-links {
        flex-direction: column;
        text-align: center;
        gap: 1rem;
    }
    
    .hero h1 {
        font-size: 2.5rem;
    }
    
    .feature-grid {
        grid-template-columns: 1fr;
    }
}`,
      jsContent: `// Interactive features for the landing page
document.addEventListener('DOMContentLoaded', function() {
    // Smooth scrolling for navigation links
    const navLinks = document.querySelectorAll('a[href^="#"]');
    navLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({ behavior: 'smooth' });
            }
        });
    });

    // Add scroll effect to navbar
    const navbar = document.querySelector('.navbar');
    window.addEventListener('scroll', function() {
        if (window.scrollY > 50) {
            navbar.style.boxShadow = '0 4px 12px rgba(0,0,0,0.1)';
        } else {
            navbar.style.boxShadow = '0 2px 4px rgba(0,0,0,0.1)';
        }
    });

    // Animate feature cards on scroll
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -100px 0px'
    };

    const observer = new IntersectionObserver(function(entries) {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
            }
        });
    }, observerOptions);

    document.querySelectorAll('.feature-card').forEach(card => {
        card.style.opacity = '0';
        card.style.transform = 'translateY(20px)';
        card.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
        observer.observe(card);
    });
});`,
      componentTree: {
        type: 'page',
        children: [
          { type: 'navbar', props: { logo: 'SaaSApp', links: ['Features', 'Pricing', 'Contact'] } },
          { type: 'hero', props: { title: 'Build Better Products Faster', subtitle: 'The modern platform for rapid development and deployment' } },
          { type: 'features', props: { title: 'Powerful Features', features: ['Lightning Fast', 'Secure by Default', 'Scalable Architecture'] } }
        ]
      } as Prisma.JsonObject,
      designTokens: {
        colors: {
          primary: '#6366f1',
          primaryDark: '#4f46e5',
          secondary: '#8b5cf6',
          text: '#1f2937',
          textLight: '#6b7280',
          bg: '#ffffff',
          bgLight: '#f9fafb'
        },
        typography: {
          fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
          headingScale: '1.25',
          lineHeight: '1.6'
        },
        spacing: {
          xs: '0.5rem',
          sm: '1rem',
          md: '2rem',
          lg: '3rem',
          xl: '6rem'
        }
      } as Prisma.JsonObject,
      framework: 'HTML' as const,
      isPublished: true,
      publishedUrl: 'https://designos.app/p/modern-saas-landing',
      publishedAt: new Date(),
      userId: users[0].id,
      organizationId: organization.id,
    },
    {
      name: 'E-commerce Product Page',
      slug: 'ecommerce-product-page',
      description: 'Beautiful product page with image gallery, specifications, and purchase options',
      thumbnail: 'https://picsum.photos/seed/ecommerce-product/400/300.jpg',
      htmlContent: `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Premium Headphones - AudioTech</title>
</head>
<body>
    <div class="container">
        <nav class="breadcrumb">
            <a href="/">Home</a> / <a href="/products">Products</a> / Premium Headphones
        </nav>
        
        <div class="product-layout">
            <div class="product-gallery">
                <div class="main-image">
                    <img src="https://picsum.photos/seed/headphones/600/600.jpg" alt="Premium Headphones">
                </div>
                <div class="thumbnail-grid">
                    <img src="https://picsum.photos/seed/headphones1/100/100.jpg" alt="View 1">
                    <img src="https://picsum.photos/seed/headphones2/100/100.jpg" alt="View 2">
                    <img src="https://picsum.photos/seed/headphones3/100/100.jpg" alt="View 3">
                    <img src="https://picsum.photos/seed/headphones4/100/100.jpg" alt="View 4">
                </div>
            </div>
            
            <div class="product-info">
                <h1>Premium Wireless Headphones</h1>
                <div class="rating">
                    <span class="stars">★★★★★</span>
                    <span class="count">(247 reviews)</span>
                </div>
                <div class="price">$299.99</div>
                
                <div class="description">
                    <p>Experience crystal-clear audio with our premium wireless headphones. Featuring advanced noise cancellation and 30-hour battery life.</p>
                </div>
                
                <div class="options">
                    <div class="color-options">
                        <h3>Color:</h3>
                        <div class="color-swatches">
                            <div class="swatch active" data-color="black"></div>
                            <div class="swatch" data-color="silver"></div>
                            <div class="swatch" data-color="blue"></div>
                        </div>
                    </div>
                    
                    <div class="quantity">
                        <h3>Quantity:</h3>
                        <div class="quantity-selector">
                            <button class="decrease">-</button>
                            <input type="number" value="1" min="1" max="10">
                            <button class="increase">+</button>
                        </div>
                    </div>
                </div>
                
                <div class="actions">
                    <button class="add-to-cart">Add to Cart</button>
                    <button class="buy-now">Buy Now</button>
                </div>
                
                <div class="features">
                    <div class="feature">
                        <span class="icon">🚚</span>
                        <span>Free Shipping</span>
                    </div>
                    <div class="feature">
                        <span class="icon">↩️</span>
                        <span>30-Day Returns</span>
                    </div>
                    <div class="feature">
                        <span class="icon">🔒</span>
                        <span>Secure Payment</span>
                    </div>
                </div>
            </div>
        </div>
        
        <div class="product-details">
            <div class="tabs">
                <button class="tab active" data-tab="description">Description</button>
                <button class="tab" data-tab="specifications">Specifications</button>
                <button class="tab" data-tab="reviews">Reviews</button>
            </div>
            
            <div class="tab-content active" id="description">
                <h2>About This Product</h2>
                <p>Our premium wireless headphones deliver exceptional sound quality with advanced noise cancellation technology. Whether you're commuting, working, or relaxing, these headphones provide the perfect audio experience.</p>
                <ul>
                    <li>Active Noise Cancellation</li>
                    <li>30-hour battery life</li>
                    <li>Premium leather cushions</li>
                    <li>Bluetooth 5.0 connectivity</li>
                </ul>
            </div>
        </div>
    </div>
</body>
</html>`,
      cssContent: `:root {
    --primary: #2563eb;
    --primary-hover: #1d4ed8;
    --secondary: #64748b;
    --accent: #f59e0b;
    --text: #1e293b;
    --text-light: #64748b;
    --bg: #ffffff;
    --bg-light: #f8fafc;
    --border: #e2e8f0;
}

* {
    margin: 0;
    padding: 0;
    box-sizing: border-box;
}

body {
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    line-height: 1.6;
    color: var(--text);
}

.container {
    max-width: 1200px;
    margin: 0 auto;
    padding: 0 2rem;
}

.breadcrumb {
    padding: 1rem 0;
    font-size: 0.9rem;
}

.breadcrumb a {
    color: var(--text-light);
    text-decoration: none;
}

.breadcrumb a:hover {
    color: var(--primary);
}

.product-layout {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 4rem;
    margin: 3rem 0;
}

.product-gallery {
    position: sticky;
    top: 2rem;
}

.main-image {
    margin-bottom: 1rem;
    border-radius: 1rem;
    overflow: hidden;
}

.main-image img {
    width: 100%;
    height: auto;
    display: block;
}

.thumbnail-grid {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 0.5rem;
}

.thumbnail-grid img {
    width: 100%;
    height: auto;
    border-radius: 0.5rem;
    cursor: pointer;
    opacity: 0.7;
    transition: opacity 0.2s;
}

.thumbnail-grid img:hover,
.thumbnail-grid img.active {
    opacity: 1;
}

.product-info h1 {
    font-size: 2.5rem;
    font-weight: 700;
    margin-bottom: 1rem;
}

.rating {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    margin-bottom: 1rem;
}

.stars {
    color: var(--accent);
    font-size: 1.2rem;
}

.count {
    color: var(--text-light);
}

.price {
    font-size: 2rem;
    font-weight: 700;
    color: var(--primary);
    margin-bottom: 1.5rem;
}

.description {
    margin-bottom: 2rem;
    color: var(--text-light);
}

.options {
    margin-bottom: 2rem;
}

.options h3 {
    font-size: 1rem;
    font-weight: 600;
    margin-bottom: 0.5rem;
}

.color-swatches {
    display: flex;
    gap: 0.5rem;
    margin-bottom: 1.5rem;
}

.swatch {
    width: 2rem;
    height: 2rem;
    border-radius: 50%;
    cursor: pointer;
    border: 2px solid transparent;
    transition: all 0.2s;
}

.swatch.active,
.swatch:hover {
    border-color: var(--primary);
    transform: scale(1.1);
}

.swatch[data-color="black"] { background: #000; }
.swatch[data-color="silver"] { background: #c0c0c0; }
.swatch[data-color="blue"] { background: #3b82f6; }

.quantity-selector {
    display: flex;
    align-items: center;
    gap: 0.5rem;
}

.quantity-selector button {
    width: 2rem;
    height: 2rem;
    border: 1px solid var(--border);
    background: var(--bg);
    cursor: pointer;
    border-radius: 0.25rem;
}

.quantity-selector input {
    width: 3rem;
    text-align: center;
    border: 1px solid var(--border);
    border-radius: 0.25rem;
    padding: 0.25rem;
}

.actions {
    display: flex;
    gap: 1rem;
    margin-bottom: 2rem;
}

.add-to-cart,
.buy-now {
    flex: 1;
    padding: 1rem;
    border: none;
    border-radius: 0.5rem;
    font-weight: 600;
    cursor: pointer;
    transition: all 0.2s;
}

.add-to-cart {
    background: var(--bg);
    color: var(--text);
    border: 2px solid var(--border);
}

.add-to-cart:hover {
    border-color: var(--primary);
    color: var(--primary);
}

.buy-now {
    background: var(--primary);
    color: white;
}

.buy-now:hover {
    background: var(--primary-hover);
}

.features {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 1rem;
}

.feature {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    font-size: 0.9rem;
    color: var(--text-light);
}

.product-details {
    margin: 4rem 0;
}

.tabs {
    display: flex;
    border-bottom: 1px solid var(--border);
    margin-bottom: 2rem;
}

.tab {
    padding: 1rem 2rem;
    border: none;
    background: none;
    cursor: pointer;
    font-weight: 600;
    color: var(--text-light);
    border-bottom: 2px solid transparent;
    transition: all 0.2s;
}

.tab.active,
.tab:hover {
    color: var(--primary);
    border-bottom-color: var(--primary);
}

.tab-content {
    display: none;
}

.tab-content.active {
    display: block;
}

@media (max-width: 768px) {
    .product-layout {
        grid-template-columns: 1fr;
        gap: 2rem;
    }
    
    .product-gallery {
        position: static;
    }
    
    .actions {
        flex-direction: column;
    }
    
    .features {
        grid-template-columns: 1fr;
    }
}`,
      componentTree: {
        type: 'product-page',
        children: [
          { type: 'breadcrumb', props: { path: ['Home', 'Products', 'Premium Headphones'] } },
          { type: 'product-gallery', props: { images: ['headphones', 'headphones1', 'headphones2', 'headphones3'] } },
          { type: 'product-info', props: { title: 'Premium Wireless Headphones', price: 299.99, rating: 5 } }
        ]
      } as Prisma.JsonObject,
      designTokens: {
        colors: {
          primary: '#2563eb',
          primaryHover: '#1d4ed8',
          secondary: '#64748b',
          accent: '#f59e0b',
          text: '#1e293b',
          textLight: '#64748b',
          bg: '#ffffff',
          bgLight: '#f8fafc',
          border: '#e2e8f0'
        },
        typography: {
          fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
          headingScale: '1.25',
          lineHeight: '1.6'
        },
        spacing: {
          xs: '0.5rem',
          sm: '1rem',
          md: '2rem',
          lg: '3rem',
          xl: '4rem'
        }
      } as Prisma.JsonObject,
      framework: 'HTML' as const,
      isPublished: true,
      publishedUrl: 'https://designos.app/p/ecommerce-product-page',
      publishedAt: new Date(),
      userId: users[1].id,
    },
  ];

  const createdProjects = await Promise.all(
    projects.map(async (projectData) => {
      return prisma.project.create({
        data: projectData,
      });
    })
  );

  console.log(`📁 Created ${createdProjects.length} projects`);

  // Create project versions
  for (const project of createdProjects) {
    await prisma.projectVersion.create({
      data: {
        projectId: project.id,
        name: `v1.0 - Initial Version`,
        description: 'Initial version of the project',
        htmlContent: project.htmlContent || '',
        cssContent: project.cssContent || '',
        jsContent: project.jsContent || '',
        componentTree: project.componentTree || {},
        designTokens: project.designTokens || {},
        createdById: project.userId,
      },
    });
  }

  console.log('📝 Created project versions');

  // Create AI generations
  const aiGenerations = [
    {
      userId: users[0].id,
      projectId: createdProjects[0].id,
      prompt: 'Create a modern SaaS landing page with hero section, features, and pricing',
      enrichedPrompt: 'Create a modern SaaS landing page with hero section, features, and pricing. Use a clean, professional aesthetic with a blue and white color palette.',
      model: 'claude-3-sonnet-20240229',
      tokensInput: 1000,
      tokensOutput: 1500,
      generationMs: 4500,
      rating: 5,
    },
    {
      userId: users[1].id,
      projectId: createdProjects[1].id,
      prompt: 'Design an e-commerce product page with image gallery and purchase options',
      enrichedPrompt: 'Design an e-commerce product page with image gallery and purchase options. Include a ratings bar, price, and description section.',
      model: 'claude-3-sonnet-20240229',
      tokensInput: 1200,
      tokensOutput: 2000,
      generationMs: 6200,
      rating: 4,
    },
  ];

  await prisma.aIGeneration.createMany({
    data: aiGenerations,
  });

  console.log(`🤖 Created ${aiGenerations.length} AI generations`);

  // Create project analytics
  for (const project of createdProjects) {
    await prisma.projectAnalytics.create({
      data: {
        projectId: project.id,
        viewCount: Math.floor(Math.random() * 1000) + 100,
        deviceBreakdown: {
          desktop: Math.floor(Math.random() * 60) + 30,
          mobile: Math.floor(Math.random() * 30) + 10,
          tablet: Math.floor(Math.random() * 20) + 5,
        },
        geographicData: {
          'United States': Math.floor(Math.random() * 500) + 200,
          'United Kingdom': Math.floor(Math.random() * 200) + 50,
          'Germany': Math.floor(Math.random() * 150) + 30,
          'France': Math.floor(Math.random() * 100) + 20,
          'Canada': Math.floor(Math.random() * 80) + 15,
        },
        clickHeatmap: {
          hero: Math.floor(Math.random() * 200) + 50,
          features: Math.floor(Math.random() * 150) + 30,
          pricing: Math.floor(Math.random() * 100) + 20,
          contact: Math.floor(Math.random() * 80) + 10,
        },
        conversionEvents: {
          'add_to_cart': Math.floor(Math.random() * 50) + 5,
          'begin_checkout': Math.floor(Math.random() * 30) + 3,
          'purchase': Math.floor(Math.random() * 20) + 2,
        },
        timeOnPage: Math.random() * 300 + 60,
      },
    });
  }

  console.log('📊 Created project analytics');

  // Create comments
  const comments = [
    {
      projectId: createdProjects[0].id,
      content: 'Love the hero section design! The gradient background is stunning.',
      authorId: users[1].id,
    },
    {
      projectId: createdProjects[0].id,
      content: 'Great use of modern CSS Grid. The responsive design works perfectly.',
      authorId: users[2].id,
    },
    {
      projectId: createdProjects[1].id,
      content: 'The product gallery implementation is impressive. Smooth transitions!',
      authorId: users[0].id,
    },
  ];

  await prisma.comment.createMany({
    data: comments,
  });

  console.log(`💬 Created ${comments.length} comments`);

  console.log('✅ Database seeding completed successfully!');
  console.log('\n📊 Summary:');
  console.log(`- Users: ${users.length}`);
  console.log(`- Organization: 1`);
  console.log(`- Components: ${components.length}`);
  console.log(`- Projects: ${createdProjects.length}`);
  console.log(`- AI Generations: ${aiGenerations.length}`);
  console.log(`- Comments: ${comments.length}`);
}

main()
  .catch((e) => {
    console.error('❌ Error seeding database:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
