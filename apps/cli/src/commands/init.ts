import chalk from 'chalk';
import ora from 'ora';
import fs from 'fs-extra';
import path from 'path';
import { spawn } from 'child_process';

const TEMPLATES = {
  landing: {
    name: 'Landing Page',
    description: 'Modern landing page with hero, features, and pricing',
  },
  dashboard: {
    name: 'Dashboard',
    description: 'Admin dashboard with sidebar and charts',
  },
  portfolio: {
    name: 'Portfolio',
    description: 'Personal portfolio with gallery and about section',
  },
};

export async function initCommand(projectName: string, options: any) {
  try {
    console.log(chalk.blue('🚀 DesignOS CLI Init'));
    console.log(chalk.gray(`Creating project: "${projectName}"`));
    console.log();

    const projectPath = path.resolve(projectName);
    
    // Check if directory already exists
    if (await fs.pathExists(projectPath)) {
      console.error(chalk.red(`❌ Directory already exists: ${projectPath}`));
      process.exit(1);
    }

    const spinner = ora('Initializing project...').start();

    try {
      // Create project directory
      await fs.ensureDir(projectPath);
      
      // Get template
      const template = TEMPLATES[options.template as keyof typeof TEMPLATES] || TEMPLATES.landing;
      
      // Create files from template
      if (options.template === 'landing') {
        await createLandingPage(projectPath);
      } else if (options.template === 'dashboard') {
        await createDashboard(projectPath);
      } else if (options.template === 'portfolio') {
        await createPortfolio(projectPath);
      }
      
      // Create package.json
      const packageJson = createPackageJson(projectName, template.name);
      await fs.writeFile(path.join(projectPath, 'package.json'), JSON.stringify(packageJson, null, 2));
      
      // Create README.md
      const readme = createReadme(projectName, template);
      await fs.writeFile(path.join(projectPath, 'README.md'), readme);
      
      // Create .gitignore
      const gitignore = 'node_modules/\n.env\ndist/\nbuild/\n.DS_Store\n*.log';
      await fs.writeFile(path.join(projectPath, '.gitignore'), gitignore);
      
      // Initialize git if requested
      if (options.git !== false) {
        await runCommand('git', ['init'], projectPath);
        await runCommand('git', ['add', '.'], projectPath);
        await runCommand('git', ['commit', '-m', 'Initial commit'], projectPath);
      }
      
      // Install dependencies if requested
      if (options.install !== false) {
        spinner.text = 'Installing dependencies...';
        await runCommand('npm', ['install'], projectPath);
      }
      
      spinner.succeed('Project initialized successfully!');
      
      console.log(chalk.green(`✅ Project created at ${projectPath}`));
      console.log();
      console.log(chalk.cyan('Next steps:'));
      console.log(`  1. cd ${projectName}`);
      if (options.install === false) {
        console.log('  2. npm install');
      }
      console.log(`  3. npm start`);
      console.log(`  4. Open http://localhost:8000`);
      console.log();
      console.log(chalk.gray('Happy designing! 🎨'));
      
    } catch (error) {
      spinner.fail('Failed to initialize project');
      console.error(chalk.red('Error:'), error instanceof Error ? error.message : 'Unknown error');
      process.exit(1);
    }
  } catch (error) {
    console.error(chalk.red('❌ Initialization error:'), error instanceof Error ? error.message : 'Unknown error');
    process.exit(1);
  }
}

async function createLandingPage(projectPath: string) {
  const html = getLandingPageHTML();
  const css = getLandingPageCSS();
  const js = getLandingPageJS();
  
  await fs.writeFile(path.join(projectPath, 'index.html'), html);
  await fs.writeFile(path.join(projectPath, 'styles.css'), css);
  await fs.writeFile(path.join(projectPath, 'script.js'), js);
}

async function createDashboard(projectPath: string) {
  const html = getDashboardHTML();
  const css = getDashboardCSS();
  const js = getDashboardJS();
  
  await fs.writeFile(path.join(projectPath, 'index.html'), html);
  await fs.writeFile(path.join(projectPath, 'styles.css'), css);
  await fs.writeFile(path.join(projectPath, 'script.js'), js);
}

async function createPortfolio(projectPath: string) {
  const html = getPortfolioHTML();
  const css = getPortfolioCSS();
  const js = getPortfolioJS();
  
  await fs.writeFile(path.join(projectPath, 'index.html'), html);
  await fs.writeFile(path.join(projectPath, 'styles.css'), css);
  await fs.writeFile(path.join(projectPath, 'script.js'), js);
}

function runCommand(command: string, args: string[], cwd: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, { cwd, stdio: 'pipe' });
    
    child.on('close', (code) => {
      if (code === 0) {
        resolve();
      } else {
        reject(new Error(`Command failed with code ${code}`));
      }
    });
    
    child.on('error', reject);
  });
}

function createPackageJson(name: string, templateName: string) {
  return {
    name: name,
    version: '1.0.0',
    description: `${templateName} created with DesignOS CLI`,
    main: 'index.html',
    scripts: {
      start: 'python -m http.server 8000',
      dev: 'python -m http.server 8000',
      build: 'echo "No build step required for static HTML"',
    },
    keywords: ['designos', 'web-design', 'html', 'css', 'javascript'],
    author: 'DesignOS CLI',
    license: 'MIT',
    devDependencies: {},
  };
}

function createReadme(name: string, template: any) {
  return `# ${name}

${template.description}

## Getting Started

1. Install dependencies:
   \`\`\`bash
   npm install
   \`\`\`

2. Start the development server:
   \`\`\`bash
   npm start
   \`\`\`

3. Open your browser and navigate to \`http://localhost:8000\`

## Customization

- Edit \`index.html\` to modify the structure
- Edit \`styles.css\` to change the appearance
- Edit \`script.js\` to add interactivity

## Generated with ❤️ by [DesignOS](https://designos.com)
`;
}

// Template content functions
function getLandingPageHTML(): string {
  return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>DesignOS Landing Page</title>
    <link rel="stylesheet" href="styles.css">
</head>
<body>
    <header class="header">
        <nav class="nav">
            <div class="logo">DesignOS</div>
            <div class="nav-links">
                <a href="#features">Features</a>
                <a href="#pricing">Pricing</a>
                <a href="#contact">Contact</a>
            </div>
        </nav>
    </header>

    <main>
        <section class="hero">
            <div class="hero-content">
                <h1>Design Amazing Websites</h1>
                <p>Create stunning designs with AI-powered tools</p>
                <button class="cta-button">Get Started</button>
            </div>
        </section>

        <section id="features" class="features">
            <h2>Features</h2>
            <div class="feature-grid">
                <div class="feature-card">
                    <h3>AI-Powered</h3>
                    <p>Generate designs with artificial intelligence</p>
                </div>
                <div class="feature-card">
                    <h3>Responsive</h3>
                    <p>Looks great on all devices</p>
                </div>
                <div class="feature-card">
                    <h3>Modern</h3>
                    <p>Latest design trends and best practices</p>
                </div>
            </div>
        </section>

        <section id="pricing" class="pricing">
            <h2>Pricing</h2>
            <div class="pricing-grid">
                <div class="pricing-card">
                    <h3>Free</h3>
                    <p class="price">$0/month</p>
                    <ul>
                        <li>Basic features</li>
                        <li>5 designs per month</li>
                    </ul>
                    <button>Choose Plan</button>
                </div>
                <div class="pricing-card featured">
                    <h3>Pro</h3>
                    <p class="price">$29/month</p>
                    <ul>
                        <li>All features</li>
                        <li>Unlimited designs</li>
                        <li>Priority support</li>
                    </ul>
                    <button>Choose Plan</button>
                </div>
            </div>
        </section>
    </main>

    <footer class="footer">
        <p>&copy; 2024 DesignOS. All rights reserved.</p>
    </footer>

    <script src="script.js"></script>
</body>
</html>`;
}

function getLandingPageCSS(): string {
  return `:root {
    --primary-color: #3b82f6;
    --secondary-color: #1e293b;
    --text-color: #f1f5f9;
    --background-color: #0f172a;
    --accent-color: #f59e0b;
    --border-color: #334155;
}

* {
    margin: 0;
    padding: 0;
    box-sizing: border-box;
}

body {
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    background-color: var(--background-color);
    color: var(--text-color);
    line-height: 1.6;
}

.header {
    background-color: var(--secondary-color);
    padding: 1rem 0;
    position: fixed;
    width: 100%;
    top: 0;
    z-index: 1000;
}

.nav {
    max-width: 1200px;
    margin: 0 auto;
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 0 2rem;
}

.logo {
    font-size: 1.5rem;
    font-weight: bold;
    color: var(--accent-color);
}

.nav-links a {
    color: var(--text-color);
    text-decoration: none;
    margin-left: 2rem;
    transition: color 0.3s;
}

.nav-links a:hover {
    color: var(--accent-color);
}

.hero {
    padding: 8rem 2rem 4rem;
    text-align: center;
    background: linear-gradient(135deg, var(--background-color), var(--secondary-color));
}

.hero-content h1 {
    font-size: 3rem;
    margin-bottom: 1rem;
    background: linear-gradient(45deg, var(--primary-color), var(--accent-color));
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    background-clip: text;
}

.hero-content p {
    font-size: 1.2rem;
    margin-bottom: 2rem;
    color: #94a3b8;
}

.cta-button {
    background: linear-gradient(45deg, var(--primary-color), var(--accent-color));
    color: white;
    border: none;
    padding: 1rem 2rem;
    font-size: 1.1rem;
    border-radius: 0.5rem;
    cursor: pointer;
    transition: transform 0.3s, box-shadow 0.3s;
}

.cta-button:hover {
    transform: translateY(-2px);
    box-shadow: 0 10px 25px rgba(59, 130, 246, 0.3);
}

.features, .pricing {
    padding: 4rem 2rem;
    max-width: 1200px;
    margin: 0 auto;
}

.features h2, .pricing h2 {
    text-align: center;
    font-size: 2.5rem;
    margin-bottom: 3rem;
}

.feature-grid, .pricing-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
    gap: 2rem;
}

.feature-card, .pricing-card {
    background-color: var(--secondary-color);
    padding: 2rem;
    border-radius: 1rem;
    text-align: center;
    border: 1px solid var(--border-color);
    transition: transform 0.3s;
}

.feature-card:hover, .pricing-card:hover {
    transform: translateY(-5px);
}

.feature-card h3, .pricing-card h3 {
    font-size: 1.5rem;
    margin-bottom: 1rem;
    color: var(--accent-color);
}

.price {
    font-size: 2rem;
    font-weight: bold;
    color: var(--primary-color);
    margin: 1rem 0;
}

.pricing-card.featured {
    border-color: var(--accent-color);
    transform: scale(1.05);
}

.pricing-card ul {
    list-style: none;
    margin: 2rem 0;
}

.pricing-card li {
    padding: 0.5rem 0;
    border-bottom: 1px solid var(--border-color);
}

.pricing-card li:last-child {
    border-bottom: none;
}

.footer {
    background-color: var(--secondary-color);
    text-align: center;
    padding: 2rem;
    border-top: 1px solid var(--border-color);
}

@media (max-width: 768px) {
    .nav {
        flex-direction: column;
        gap: 1rem;
    }
    
    .nav-links {
        display: flex;
        gap: 1rem;
    }
    
    .hero-content h1 {
        font-size: 2rem;
    }
    
    .feature-grid, .pricing-grid {
        grid-template-columns: 1fr;
    }
}`;
}

function getLandingPageJS(): string {
  return `// Smooth scrolling for navigation links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }
    });
});

// Add some interactivity to buttons
document.querySelectorAll('button').forEach(button => {
    button.addEventListener('click', function() {
        // Add a simple animation
        this.style.transform = 'scale(0.95)';
        setTimeout(() => {
            this.style.transform = '';
        }, 100);
    });
});

// Simple scroll effect for header
window.addEventListener('scroll', function() {
    const header = document.querySelector('.header');
    if (window.scrollY > 100) {
        header.style.backgroundColor = 'rgba(30, 41, 59, 0.95)';
    } else {
        header.style.backgroundColor = 'var(--secondary-color)';
    }
});`;
}

function getDashboardHTML(): string {
  return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>DesignOS Dashboard</title>
    <link rel="stylesheet" href="styles.css">
</head>
<body>
    <div class="dashboard">
        <aside class="sidebar">
            <div class="logo">DesignOS</div>
            <nav class="sidebar-nav">
                <a href="#" class="nav-item active">Dashboard</a>
                <a href="#" class="nav-item">Projects</a>
                <a href="#" class="nav-item">Analytics</a>
                <a href="#" class="nav-item">Settings</a>
            </nav>
        </aside>
        
        <main class="main-content">
            <header class="topbar">
                <h1>Dashboard</h1>
                <div class="user-menu">
                    <span>John Doe</span>
                    <div class="avatar">JD</div>
                </div>
            </header>
            
            <div class="content">
                <div class="stats-grid">
                    <div class="stat-card">
                        <h3>Total Projects</h3>
                        <p class="stat-number">24</p>
                    </div>
                    <div class="stat-card">
                        <h3>Active Designs</h3>
                        <p class="stat-number">8</p>
                    </div>
                    <div class="stat-card">
                        <h3>Exports</h3>
                        <p class="stat-number">142</p>
                    </div>
                </div>
                
                <div class="recent-projects">
                    <h2>Recent Projects</h2>
                    <div class="project-list">
                        <div class="project-item">
                            <h4>Landing Page</h4>
                            <p>Updated 2 hours ago</p>
                        </div>
                        <div class="project-item">
                            <h4>Dashboard UI</h4>
                            <p>Updated yesterday</p>
                        </div>
                    </div>
                </div>
            </div>
        </main>
    </div>
    
    <script src="script.js"></script>
</body>
</html>`;
}

function getDashboardCSS(): string {
  return `:root {
    --primary-color: #3b82f6;
    --secondary-color: #1e293b;
    --text-color: #f1f5f9;
    --background-color: #0f172a;
    --accent-color: #f59e0b;
    --border-color: #334155;
    --sidebar-width: 250px;
}

* {
    margin: 0;
    padding: 0;
    box-sizing: border-box;
}

body {
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    background-color: var(--background-color);
    color: var(--text-color);
}

.dashboard {
    display: flex;
    height: 100vh;
}

.sidebar {
    width: var(--sidebar-width);
    background-color: var(--secondary-color);
    border-right: 1px solid var(--border-color);
    display: flex;
    flex-direction: column;
}

.logo {
    padding: 1.5rem;
    font-size: 1.5rem;
    font-weight: bold;
    color: var(--accent-color);
    border-bottom: 1px solid var(--border-color);
}

.sidebar-nav {
    flex: 1;
    padding: 1rem 0;
}

.nav-item {
    display: block;
    padding: 1rem 1.5rem;
    color: var(--text-color);
    text-decoration: none;
    transition: background-color 0.3s;
}

.nav-item:hover, .nav-item.active {
    background-color: var(--primary-color);
}

.main-content {
    flex: 1;
    display: flex;
    flex-direction: column;
}

.topbar {
    background-color: var(--secondary-color);
    padding: 1rem 2rem;
    border-bottom: 1px solid var(--border-color);
    display: flex;
    justify-content: space-between;
    align-items: center;
}

.user-menu {
    display: flex;
    align-items: center;
    gap: 1rem;
}

.avatar {
    width: 40px;
    height: 40px;
    border-radius: 50%;
    background: linear-gradient(45deg, var(--primary-color), var(--accent-color));
    display: flex;
    align-items: center;
    justify-content: center;
    font-weight: bold;
}

.content {
    flex: 1;
    padding: 2rem;
    overflow-y: auto;
}

.stats-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
    gap: 1.5rem;
    margin-bottom: 2rem;
}

.stat-card {
    background-color: var(--secondary-color);
    padding: 1.5rem;
    border-radius: 0.5rem;
    border: 1px solid var(--border-color);
}

.stat-card h3 {
    color: #94a3b8;
    margin-bottom: 0.5rem;
}

.stat-number {
    font-size: 2rem;
    font-weight: bold;
    color: var(--primary-color);
}

.recent-projects h2 {
    margin-bottom: 1.5rem;
}

.project-list {
    background-color: var(--secondary-color);
    border-radius: 0.5rem;
    border: 1px solid var(--border-color);
}

.project-item {
    padding: 1rem 1.5rem;
    border-bottom: 1px solid var(--border-color);
}

.project-item:last-child {
    border-bottom: none;
}

.project-item h4 {
    color: var(--text-color);
    margin-bottom: 0.25rem;
}

.project-item p {
    color: #94a3b8;
    font-size: 0.9rem;
}`;
}

function getDashboardJS(): string {
  return `// Sidebar navigation
document.querySelectorAll('.nav-item').forEach(item => {
    item.addEventListener('click', function(e) {
        e.preventDefault();
        
        // Remove active class from all items
        document.querySelectorAll('.nav-item').forEach(nav => {
            nav.classList.remove('active');
        });
        
        // Add active class to clicked item
        this.classList.add('active');
    });
});

// Animate stats on load
window.addEventListener('load', function() {
    const statNumbers = document.querySelectorAll('.stat-number');
    statNumbers.forEach(stat => {
        const finalValue = parseInt(stat.textContent);
        let currentValue = 0;
        const increment = finalValue / 50;
        
        const timer = setInterval(() => {
            currentValue += increment;
            if (currentValue >= finalValue) {
                currentValue = finalValue;
                clearInterval(timer);
            }
            stat.textContent = Math.floor(currentValue);
        }, 30);
    });
});`;
}

function getPortfolioHTML(): string {
  return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>DesignOS Portfolio</title>
    <link rel="stylesheet" href="styles.css">
</head>
<body>
    <header class="header">
        <nav class="nav">
            <div class="logo">My Portfolio</div>
            <div class="nav-links">
                <a href="#about">About</a>
                <a href="#projects">Projects</a>
                <a href="#contact">Contact</a>
            </div>
        </nav>
    </header>

    <main>
        <section class="hero">
            <div class="hero-content">
                <h1>John Designer</h1>
                <p>Creative Developer & UI/UX Designer</p>
                <div class="hero-buttons">
                    <button class="primary-btn">View Projects</button>
                    <button class="secondary-btn">Contact Me</button>
                </div>
            </div>
        </section>

        <section id="about" class="about">
            <div class="container">
                <h2>About Me</h2>
                <p>I'm a passionate designer and developer with expertise in creating beautiful, functional web experiences. I love working with modern technologies and bringing creative ideas to life.</p>
            </div>
        </section>

        <section id="projects" class="projects">
            <div class="container">
                <h2>Featured Projects</h2>
                <div class="project-grid">
                    <div class="project-card">
                        <div class="project-image"></div>
                        <h3>E-Commerce Platform</h3>
                        <p>Modern online shopping experience with React and Node.js</p>
                        <div class="project-tags">
                            <span>React</span>
                            <span>Node.js</span>
                            <span>MongoDB</span>
                        </div>
                    </div>
                    <div class="project-card">
                        <div class="project-image"></div>
                        <h3>Task Management App</h3>
                        <p>Collaborative task management with real-time updates</p>
                        <div class="project-tags">
                            <span>Vue.js</span>
                            <span>Firebase</span>
                            <span>Tailwind</span>
                        </div>
                    </div>
                    <div class="project-card">
                        <div class="project-image"></div>
                        <h3>Design System</h3>
                        <p>Comprehensive design system with reusable components</p>
                        <div class="project-tags">
                            <span>TypeScript</span>
                            <span>Storybook</span>
                            <span>CSS</span>
                        </div>
                    </div>
                </div>
            </div>
        </section>

        <section id="contact" class="contact">
            <div class="container">
                <h2>Get In Touch</h2>
                <p>I'm always interested in hearing about new projects and opportunities.</p>
                <button class="contact-btn">Send Message</button>
            </div>
        </section>
    </main>

    <footer class="footer">
        <p>&copy; 2024 John Designer. All rights reserved.</p>
    </footer>

    <script src="script.js"></script>
</body>
</html>`;
}

function getPortfolioCSS(): string {
  return `:root {
    --primary-color: #3b82f6;
    --secondary-color: #1e293b;
    --text-color: #f1f5f9;
    --background-color: #0f172a;
    --accent-color: #f59e0b;
    --border-color: #334155;
}

* {
    margin: 0;
    padding: 0;
    box-sizing: border-box;
}

body {
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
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
    background-color: rgba(15, 23, 42, 0.8);
    backdrop-filter: blur(10px);
    padding: 1rem 0;
    position: fixed;
    width: 100%;
    top: 0;
    z-index: 1000;
}

.nav {
    max-width: 1200px;
    margin: 0 auto;
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 0 2rem;
}

.logo {
    font-size: 1.5rem;
    font-weight: bold;
    color: var(--accent-color);
}

.nav-links a {
    color: var(--text-color);
    text-decoration: none;
    margin-left: 2rem;
    transition: color 0.3s;
}

.nav-links a:hover {
    color: var(--accent-color);
}

.hero {
    padding: 8rem 2rem 4rem;
    text-align: center;
    background: linear-gradient(135deg, var(--background-color), var(--secondary-color));
    min-height: 100vh;
    display: flex;
    align-items: center;
    justify-content: center;
}

.hero-content h1 {
    font-size: 4rem;
    margin-bottom: 1rem;
    background: linear-gradient(45deg, var(--primary-color), var(--accent-color));
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    background-clip: text;
}

.hero-content p {
    font-size: 1.5rem;
    margin-bottom: 2rem;
    color: #94a3b8;
}

.hero-buttons {
    display: flex;
    gap: 1rem;
    justify-content: center;
}

.primary-btn, .secondary-btn, .contact-btn {
    padding: 1rem 2rem;
    font-size: 1.1rem;
    border-radius: 0.5rem;
    cursor: pointer;
    transition: all 0.3s;
    border: none;
}

.primary-btn {
    background: linear-gradient(45deg, var(--primary-color), var(--accent-color));
    color: white;
}

.secondary-btn {
    background-color: transparent;
    color: var(--text-color);
    border: 2px solid var(--border-color);
}

.contact-btn {
    background-color: var(--accent-color);
    color: var(--background-color);
}

.primary-btn:hover, .secondary-btn:hover, .contact-btn:hover {
    transform: translateY(-2px);
    box-shadow: 0 10px 25px rgba(59, 130, 246, 0.3);
}

.about, .projects, .contact {
    padding: 4rem 0;
}

.about {
    background-color: var(--secondary-color);
}

.about h2, .projects h2, .contact h2 {
    text-align: center;
    font-size: 2.5rem;
    margin-bottom: 2rem;
}

.about p {
    text-align: center;
    max-width: 800px;
    margin: 0 auto;
    font-size: 1.2rem;
    line-height: 1.8;
}

.project-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(350px, 1fr));
    gap: 2rem;
    margin-top: 3rem;
}

.project-card {
    background-color: var(--secondary-color);
    border-radius: 1rem;
    overflow: hidden;
    border: 1px solid var(--border-color);
    transition: transform 0.3s;
}

.project-card:hover {
    transform: translateY(-5px);
}

.project-image {
    height: 200px;
    background: linear-gradient(45deg, var(--primary-color), var(--accent-color));
    opacity: 0.8;
}

.project-card h3 {
    padding: 1.5rem 1.5rem 0.5rem;
    font-size: 1.3rem;
    color: var(--accent-color);
}

.project-card p {
    padding: 0 1.5rem;
    color: #94a3b8;
}

.project-tags {
    padding: 1.5rem;
    display: flex;
    gap: 0.5rem;
    flex-wrap: wrap;
}

.project-tags span {
    background-color: var(--primary-color);
    color: white;
    padding: 0.25rem 0.75rem;
    border-radius: 1rem;
    font-size: 0.8rem;
}

.contact {
    background-color: var(--secondary-color);
    text-align: center;
}

.contact p {
    margin-bottom: 2rem;
    color: #94a3b8;
}

.footer {
    background-color: var(--background-color);
    text-align: center;
    padding: 2rem;
    border-top: 1px solid var(--border-color);
}

@media (max-width: 768px) {
    .hero-content h1 {
        font-size: 2.5rem;
    }
    
    .hero-buttons {
        flex-direction: column;
        align-items: center;
    }
    
    .project-grid {
        grid-template-columns: 1fr;
    }
}`;
}

function getPortfolioJS(): string {
  return `// Smooth scrolling
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }
    });
});

// Add parallax effect to hero
window.addEventListener('scroll', function() {
    const scrolled = window.pageYOffset;
    const hero = document.querySelector('.hero');
    if (hero) {
        hero.style.transform = \`translateY(\${scrolled * 0.5}px)\`;
    }
});

// Intersection Observer for fade-in animations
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

document.querySelectorAll('.project-card').forEach(card => {
    card.style.opacity = '0';
    card.style.transform = 'translateY(20px)';
    card.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
    observer.observe(card);
});`;
}
