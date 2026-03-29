/**
 * DesignOS AI Engine - Comprehensive Design Types Specification
 * Exhaustive list of all supported design categories and subcategories
 */

export type DesignCategory = 
  | 'landing-pages'
  | 'dashboards'
  | 'ecommerce'
  | 'mobile-app-ui'
  | 'corporate-sites'
  | 'creative-portfolios'
  | 'email-templates'
  | 'presentations'
  | 'restaurant-food'
  | 'healthcare'
  | 'education'
  | 'social-community';

export interface DesignType {
  id: string;
  category: DesignCategory;
  name: string;
  description: string;
  keyFeatures: string[];
  targetAudience: string[];
  complexity: 'simple' | 'moderate' | 'complex';
  recommendedStyles: AestheticStyle[];
  commonComponents: string[];
  industryFocus: string[];
}

export type AestheticStyle = 
  | 'glassmorphism'
  | 'dark-luxury'
  | 'neon-brutalist'
  | 'aurora-dreamscape'
  | 'bento-grid'
  | 'editorial-magazine'
  | '3d-depth'
  | 'soft-organic'
  | 'retro-terminal'
  | 'cyberpunk'
  | 'neumorphism'
  | 'swiss-international'
  | 'material-design';

export interface StyleDefinition {
  id: AestheticStyle;
  name: string;
  keyCharacteristics: string[];
  bestFor: string[];
  colorPalette: string[];
  typography: string[];
  spacing: 'tight' | 'normal' | 'generous' | 'editorial';
  animations: 'minimal' | 'smooth' | 'bold' | 'glitch' | 'organic';
  difficulty: 'beginner' | 'intermediate' | 'advanced';
}

// Landing Pages Types
export const LANDING_PAGE_TYPES: DesignType[] = [
  {
    id: 'saas-landing',
    category: 'landing-pages',
    name: 'SaaS Landing Page',
    description: 'Software-as-a-Service product landing with feature highlights and pricing',
    keyFeatures: ['Hero section', 'Feature grid', 'Pricing table', 'Testimonials', 'CTA sections'],
    targetAudience: ['B2B', 'Startups', 'Tech companies'],
    complexity: 'moderate',
    recommendedStyles: ['glassmorphism', 'dark-luxury', 'bento-grid'],
    commonComponents: ['Navigation', 'Hero', 'Features', 'Pricing', 'Footer'],
    industryFocus: ['Software', 'Technology', 'Business Services']
  },
  {
    id: 'startup-landing',
    category: 'landing-pages',
    name: 'Startup Launch Page',
    description: 'Modern startup landing with waitlist and early access features',
    keyFeatures: ['Waitlist form', 'Product preview', 'Team section', 'Mission statement'],
    targetAudience: ['Early adopters', 'Investors', 'Tech enthusiasts'],
    complexity: 'simple',
    recommendedStyles: ['neon-brutalist', 'aurora-dreamscape', '3d-depth'],
    commonComponents: ['Hero', 'Waitlist', 'About', 'Contact'],
    industryFocus: ['Technology', 'Innovation', 'Disruptive businesses']
  },
  {
    id: 'product-landing',
    category: 'landing-pages',
    name: 'Product Showcase',
    description: 'Physical or digital product presentation with detailed features',
    keyFeatures: ['Product gallery', 'Specifications', 'Demo video', 'Purchase options'],
    targetAudience: ['Consumers', 'B2B buyers', 'Retail'],
    complexity: 'moderate',
    recommendedStyles: ['editorial-magazine', 'dark-luxury', '3d-depth'],
    commonComponents: ['Gallery', 'Features', 'Specs', 'Buy Now'],
    industryFocus: ['Retail', 'Electronics', 'Consumer goods']
  },
  {
    id: 'agency-landing',
    category: 'landing-pages',
    name: 'Agency Portfolio',
    description: 'Creative agency showcase with case studies and services',
    keyFeatures: ['Portfolio grid', 'Services overview', 'Team intro', 'Contact form'],
    targetAudience: ['Potential clients', 'Businesses', 'Marketing teams'],
    complexity: 'complex',
    recommendedStyles: ['bento-grid', 'neon-brutalist', 'cyberpunk'],
    commonComponents: ['Projects', 'Services', 'About', 'Contact'],
    industryFocus: ['Marketing', 'Design', 'Advertising']
  },
  {
    id: 'event-landing',
    category: 'landing-pages',
    name: 'Event Promotion',
    description: 'Conference, meetup, or virtual event registration and information',
    keyFeatures: ['Event details', 'Speaker lineup', 'Schedule', 'Registration'],
    targetAudience: ['Attendees', 'Sponsors', 'Speakers'],
    complexity: 'moderate',
    recommendedStyles: ['aurora-dreamscape', 'neon-brutalist', '3d-depth'],
    commonComponents: ['Hero', 'Schedule', 'Speakers', 'Register'],
    industryFocus: ['Events', 'Conferences', 'Meetups']
  },
  {
    id: 'personal-brand',
    category: 'landing-pages',
    name: 'Personal Brand',
    description: 'Individual professional portfolio and personal branding',
    keyFeatures: ['Bio section', 'Skills showcase', 'Projects', 'Contact'],
    targetAudience: ['Recruiters', 'Clients', 'Collaborators'],
    complexity: 'simple',
    recommendedStyles: ['editorial-magazine', 'soft-organic', 'dark-luxury'],
    commonComponents: ['About', 'Skills', 'Work', 'Contact'],
    industryFocus: ['Freelance', 'Consulting', 'Creative professionals']
  },
  {
    id: 'app-landing',
    category: 'landing-pages',
    name: 'Mobile App Landing',
    description: 'Mobile application download and feature showcase',
    keyFeatures: ['App preview', 'Download buttons', 'Feature highlights', 'Screenshots'],
    targetAudience: ['Mobile users', 'App stores', 'Tech enthusiasts'],
    complexity: 'moderate',
    recommendedStyles: ['glassmorphism', 'soft-organic', '3d-depth'],
    commonComponents: ['Hero', 'Features', 'Screenshots', 'Download'],
    industryFocus: ['Mobile apps', 'Technology', 'Software']
  },
  {
    id: 'coming-soon',
    category: 'landing-pages',
    name: 'Coming Soon',
    description: 'Product launch teaser with countdown and notification signup',
    keyFeatures: ['Countdown timer', 'Email signup', 'Teaser content', 'Social links'],
    targetAudience: ['Early adopters', 'Interested users', 'Press'],
    complexity: 'simple',
    recommendedStyles: ['neon-brutalist', 'retro-terminal', 'cyberpunk'],
    commonComponents: ['Hero', 'Countdown', 'Signup', 'Social'],
    industryFocus: ['Product launches', 'Startups', 'Marketing']
  },
  {
    id: 'waitlist',
    category: 'landing-pages',
    name: 'Waitlist Landing',
    description: 'Exclusive access waitlist with referral system',
    keyFeatures: ['Waitlist form', 'Referral program', 'Benefits', 'Progress indicator'],
    targetAudience: ['Early adopters', 'VIP users', 'Community members'],
    complexity: 'simple',
    recommendedStyles: ['dark-luxury', 'glassmorphism', 'aurora-dreamscape'],
    commonComponents: ['Hero', 'Signup', 'Benefits', 'FAQ'],
    industryFocus: ['Product launches', 'Exclusive services', 'Community platforms']
  }
];

// Dashboard Types
export const DASHBOARD_TYPES: DesignType[] = [
  {
    id: 'analytics-dashboard',
    category: 'dashboards',
    name: 'Analytics Dashboard',
    description: 'Data visualization and metrics tracking interface',
    keyFeatures: ['Charts', 'KPI cards', 'Date filters', 'Export options'],
    targetAudience: ['Data analysts', 'Managers', 'Business owners'],
    complexity: 'complex',
    recommendedStyles: ['glassmorphism', 'dark-luxury', 'swiss-international'],
    commonComponents: ['Charts', 'Metrics', 'Filters', 'Export'],
    industryFocus: ['Data analytics', 'Business intelligence', 'Marketing']
  },
  {
    id: 'crm-dashboard',
    category: 'dashboards',
    name: 'CRM Dashboard',
    description: 'Customer relationship management and sales tracking',
    keyFeatures: ['Lead pipeline', 'Customer data', 'Activity feed', 'Tasks'],
    targetAudience: ['Sales teams', 'Account managers', 'Support staff'],
    complexity: 'complex',
    recommendedStyles: ['swiss-international', 'glassmorphism', 'bento-grid'],
    commonComponents: ['Pipeline', 'Contacts', 'Activities', 'Tasks'],
    industryFocus: ['Sales', 'Customer service', 'Business management']
  },
  {
    id: 'finance-dashboard',
    category: 'dashboards',
    name: 'Finance Dashboard',
    description: 'Financial data, investments, and budget management',
    keyFeatures: ['Portfolio overview', 'Transaction history', 'Budget tracking', 'Reports'],
    targetAudience: ['Investors', 'Accountants', 'Financial advisors'],
    complexity: 'complex',
    recommendedStyles: ['dark-luxury', 'swiss-international', 'editorial-magazine'],
    commonComponents: ['Portfolio', 'Transactions', 'Budget', 'Reports'],
    industryFocus: ['Finance', 'Banking', 'Investment']
  },
  {
    id: 'health-dashboard',
    category: 'dashboards',
    name: 'Health Dashboard',
    description: 'Personal health metrics and medical data tracking',
    keyFeatures: ['Vital signs', 'Activity tracking', 'Medication schedule', 'Reports'],
    targetAudience: ['Patients', 'Doctors', 'Health enthusiasts'],
    complexity: 'moderate',
    recommendedStyles: ['soft-organic', 'glassmorphism', 'aurora-dreamscape'],
    commonComponents: ['Metrics', 'Activity', 'Medications', 'Reports'],
    industryFocus: ['Healthcare', 'Fitness', 'Wellness']
  },
  {
    id: 'project-dashboard',
    category: 'dashboards',
    name: 'Project Management',
    description: 'Project tracking, tasks, and team collaboration',
    keyFeatures: ['Task boards', 'Timeline', 'Team members', 'File sharing'],
    targetAudience: ['Project managers', 'Teams', 'Stakeholders'],
    complexity: 'complex',
    recommendedStyles: ['bento-grid', 'swiss-international', 'glassmorphism'],
    commonComponents: ['Tasks', 'Timeline', 'Team', 'Files'],
    industryFocus: ['Project management', 'Team collaboration', 'Business operations']
  },
  {
    id: 'iot-dashboard',
    category: 'dashboards',
    name: 'IoT Control Panel',
    description: 'Smart home and IoT device management interface',
    keyFeatures: ['Device grid', 'Automation rules', 'Energy usage', 'Security'],
    targetAudience: ['Homeowners', 'Tech enthusiasts', 'Facility managers'],
    complexity: 'moderate',
    recommendedStyles: ['neumorphism', 'glassmorphism', 'dark-luxury'],
    commonComponents: ['Devices', 'Automation', 'Energy', 'Security'],
    industryFocus: ['Smart home', 'IoT', 'Automation']
  },
  {
    id: 'admin-dashboard',
    category: 'dashboards',
    name: 'Admin Panel',
    description: 'System administration and user management',
    keyFeatures: ['User management', 'System settings', 'Analytics', 'Logs'],
    targetAudience: ['Administrators', 'Developers', 'IT staff'],
    complexity: 'complex',
    recommendedStyles: ['swiss-international', 'dark-luxury', 'retro-terminal'],
    commonComponents: ['Users', 'Settings', 'Analytics', 'Logs'],
    industryFocus: ['System administration', 'IT management', 'Development']
  },
  {
    id: 'reporting-dashboard',
    category: 'dashboards',
    name: 'Reporting Dashboard',
    description: 'Business reports and data visualization',
    keyFeatures: ['Report builder', 'Data sources', 'Scheduling', 'Export'],
    targetAudience: ['Business analysts', 'Executives', 'Data scientists'],
    complexity: 'complex',
    recommendedStyles: ['editorial-magazine', 'swiss-international', 'glassmorphism'],
    commonComponents: ['Reports', 'Data', 'Schedule', 'Export'],
    industryFocus: ['Business intelligence', 'Data analysis', 'Reporting']
  }
];

// E-commerce Types
export const ECOMMERCE_TYPES: DesignType[] = [
  {
    id: 'product-page',
    category: 'ecommerce',
    name: 'Product Detail Page',
    description: 'Individual product showcase with purchasing options',
    keyFeatures: ['Product gallery', 'Specifications', 'Reviews', 'Add to cart'],
    targetAudience: ['Shoppers', 'Product researchers', 'Buyers'],
    complexity: 'moderate',
    recommendedStyles: ['editorial-magazine', 'dark-luxury', '3d-depth'],
    commonComponents: ['Gallery', 'Details', 'Reviews', 'Purchase'],
    industryFocus: ['Retail', 'E-commerce', 'Product sales']
  },
  {
    id: 'category-grid',
    category: 'ecommerce',
    name: 'Category Grid',
    description: 'Product category browsing with filtering options',
    keyFeatures: ['Product grid', 'Filters', 'Sort options', 'Pagination'],
    targetAudience: ['Shoppers', 'Browsers', 'Deal hunters'],
    complexity: 'moderate',
    recommendedStyles: ['bento-grid', 'glassmorphism', 'swiss-international'],
    commonComponents: ['Grid', 'Filters', 'Sort', 'Pagination'],
    industryFocus: ['Retail', 'E-commerce', 'Shopping']
  },
  {
    id: 'cart-checkout',
    category: 'ecommerce',
    name: 'Cart & Checkout',
    description: 'Shopping cart and payment processing flow',
    keyFeatures: ['Cart items', 'Shipping options', 'Payment forms', 'Order summary'],
    targetAudience: ['Buyers', 'Shoppers', 'Customers'],
    complexity: 'complex',
    recommendedStyles: ['swiss-international', 'dark-luxury', 'glassmorphism'],
    commonComponents: ['Cart', 'Shipping', 'Payment', 'Summary'],
    industryFocus: ['E-commerce', 'Retail', 'Online sales']
  },
  {
    id: 'fashion-store',
    category: 'ecommerce',
    name: 'Fashion Boutique',
    description: 'Fashion and apparel shopping experience',
    keyFeatures: ['Look books', 'Size guides', 'Style recommendations', 'Virtual try-on'],
    targetAudience: ['Fashion shoppers', 'Style enthusiasts', 'Brand followers'],
    complexity: 'complex',
    recommendedStyles: ['editorial-magazine', 'dark-luxury', 'soft-organic'],
    commonComponents: ['Collections', 'Products', 'Lookbook', 'Try-on'],
    industryFocus: ['Fashion', 'Apparel', 'Luxury goods']
  },
  {
    id: 'electronics-store',
    category: 'ecommerce',
    name: 'Electronics Shop',
    description: 'Electronics and tech product retail',
    keyFeatures: ['Product comparisons', 'Tech specs', 'Reviews', 'Compatibility'],
    targetAudience: ['Tech enthusiasts', 'Gadget buyers', 'Early adopters'],
    complexity: 'moderate',
    recommendedStyles: ['cyberpunk', 'neon-brutalist', 'dark-luxury'],
    commonComponents: ['Products', 'Compare', 'Specs', 'Reviews'],
    industryFocus: ['Electronics', 'Technology', 'Gadgets']
  },
  {
    id: 'food-delivery',
    category: 'ecommerce',
    name: 'Food Delivery',
    description: 'Restaurant food ordering and delivery platform',
    keyFeatures: ['Restaurant menu', 'Order tracking', 'Delivery map', 'Payment'],
    targetAudience: ['Food lovers', 'Busy professionals', 'Families'],
    complexity: 'complex',
    recommendedStyles: ['soft-organic', 'aurora-dreamscape', 'glassmorphism'],
    commonComponents: ['Restaurants', 'Menu', 'Cart', 'Tracking'],
    industryFocus: ['Food delivery', 'Restaurants', 'Food service']
  },
  {
    id: 'luxury-store',
    category: 'ecommerce',
    name: 'Luxury Marketplace',
    description: 'High-end luxury goods and exclusive products',
    keyFeatures: ['Premium showcase', 'Authentication', 'White-glove service', 'Exclusivity'],
    targetAudience: ['Luxury buyers', 'Collectors', 'High-net-worth individuals'],
    complexity: 'complex',
    recommendedStyles: ['dark-luxury', 'editorial-magazine', 'glassmorphism'],
    commonComponents: ['Showcase', 'Authentication', 'Service', 'Exclusivity'],
    industryFocus: ['Luxury goods', 'High-end retail', 'Exclusive products']
  }
];

// Mobile App UI Types
export const MOBILE_APP_TYPES: DesignType[] = [
  {
    id: 'ios-screen-design',
    category: 'mobile-app-ui',
    name: 'iOS Screen Design',
    description: 'Native iOS app screen layouts and interactions',
    keyFeatures: ['Navigation patterns', 'Native components', 'Gesture interactions', 'iOS design language'],
    targetAudience: ['iOS users', 'App developers', 'Designers'],
    complexity: 'moderate',
    recommendedStyles: ['glassmorphism', 'soft-organic', '3d-depth'],
    commonComponents: ['Navigation', 'Cards', 'Lists', 'Modals'],
    industryFocus: ['Mobile apps', 'iOS development', 'User experience']
  },
  {
    id: 'android-screen-design',
    category: 'mobile-app-ui',
    name: 'Android Screen Design',
    description: 'Native Android app screen layouts and Material Design',
    keyFeatures: ['Material components', 'Navigation drawer', 'FAB', 'Material theming'],
    targetAudience: ['Android users', 'App developers', 'Designers'],
    complexity: 'moderate',
    recommendedStyles: ['material-design', 'neumorphism', 'glassmorphism'],
    commonComponents: ['AppBar', 'Cards', 'Navigation', 'FAB'],
    industryFocus: ['Mobile apps', 'Android development', 'Material design']
  },
  {
    id: 'onboarding-flow',
    category: 'mobile-app-ui',
    name: 'App Onboarding',
    description: 'User onboarding and app introduction flow',
    keyFeatures: ['Welcome screens', 'Feature highlights', 'Permissions', 'Account setup'],
    targetAudience: ['New users', 'App installers', 'First-time users'],
    complexity: 'simple',
    recommendedStyles: ['aurora-dreamscape', 'soft-organic', 'glassmorphism'],
    commonComponents: ['Welcome', 'Features', 'Permissions', 'Setup'],
    industryFocus: ['User onboarding', 'App introduction', 'User experience']
  },
  {
    id: 'mobile-settings',
    category: 'mobile-app-ui',
    name: 'Settings Pages',
    description: 'Mobile app settings and configuration screens',
    keyFeatures: ['Settings groups', 'Toggle switches', 'Account management', 'Preferences'],
    targetAudience: ['App users', 'Power users', 'Administrators'],
    complexity: 'simple',
    recommendedStyles: ['swiss-international', 'neumorphism', 'glassmorphism'],
    commonComponents: ['Groups', 'Toggles', 'Account', 'Preferences'],
    industryFocus: ['App configuration', 'User preferences', 'Settings']
  },
  {
    id: 'mobile-navigation',
    category: 'mobile-app-ui',
    name: 'Navigation Patterns',
    description: 'Mobile navigation and menu design patterns',
    keyFeatures: ['Tab bars', 'Bottom sheets', 'Hamburger menus', 'Gesture navigation'],
    targetAudience: ['App users', 'Designers', 'Developers'],
    complexity: 'moderate',
    recommendedStyles: ['glassmorphism', 'neumorphism', 'swiss-international'],
    commonComponents: ['Tabs', 'Menus', 'Sheets', 'Gestures'],
    industryFocus: ['Mobile navigation', 'UX patterns', 'App design']
  }
];

// Corporate Sites Types
export const CORPORATE_TYPES: DesignType[] = [
  {
    id: 'law-firm',
    category: 'corporate-sites',
    name: 'Law Firm Website',
    description: 'Professional legal services and attorney profiles',
    keyFeatures: ['Practice areas', 'Attorney profiles', 'Case studies', 'Contact consultation'],
    targetAudience: ['Legal clients', 'Businesses', 'Individuals seeking legal help'],
    complexity: 'moderate',
    recommendedStyles: ['swiss-international', 'dark-luxury', 'editorial-magazine'],
    commonComponents: ['Practice', 'Attorneys', 'Cases', 'Contact'],
    industryFocus: ['Legal services', 'Law firms', 'Legal consultation']
  },
  {
    id: 'finance-site',
    category: 'corporate-sites',
    name: 'Finance & Banking',
    description: 'Financial institution and banking services website',
    keyFeatures: ['Services overview', 'Account types', 'Security info', 'Online banking'],
    targetAudience: ['Account holders', 'Investors', 'Business clients'],
    complexity: 'complex',
    recommendedStyles: ['swiss-international', 'dark-luxury', 'glassmorphism'],
    commonComponents: ['Services', 'Accounts', 'Security', 'Banking'],
    industryFocus: ['Banking', 'Finance', 'Financial services']
  },
  {
    id: 'healthcare-site',
    category: 'corporate-sites',
    name: 'Healthcare Provider',
    description: 'Medical practice and healthcare services website',
    keyFeatures: ['Services', 'Doctor profiles', 'Patient portal', 'Appointment booking'],
    targetAudience: ['Patients', 'Referrers', 'Healthcare consumers'],
    complexity: 'complex',
    recommendedStyles: ['soft-organic', 'glassmorphism', 'swiss-international'],
    commonComponents: ['Services', 'Doctors', 'Portal', 'Booking'],
    industryFocus: ['Healthcare', 'Medical services', 'Patient care']
  },
  {
    id: 'enterprise-saas',
    category: 'corporate-sites',
    name: 'Enterprise SaaS',
    description: 'B2B software and enterprise solutions platform',
    keyFeatures: ['Product demos', 'Enterprise features', 'Case studies', 'Pricing tiers'],
    targetAudience: ['Business buyers', 'IT decision makers', 'Enterprise clients'],
    complexity: 'complex',
    recommendedStyles: ['glassmorphism', 'swiss-international', 'bento-grid'],
    commonComponents: ['Products', 'Features', 'Cases', 'Pricing'],
    industryFocus: ['B2B software', 'Enterprise solutions', 'SaaS']
  },
  {
    id: 'consulting-site',
    category: 'corporate-sites',
    name: 'Consulting Firm',
    description: 'Business consulting and professional services website',
    keyFeatures: ['Services', 'Expertise areas', 'Team profiles', 'Case studies'],
    targetAudience: ['Business clients', 'Corporations', 'Decision makers'],
    complexity: 'moderate',
    recommendedStyles: ['swiss-international', 'editorial-magazine', 'dark-luxury'],
    commonComponents: ['Services', 'Expertise', 'Team', 'Cases'],
    industryFocus: ['Consulting', 'Business services', 'Professional advice']
  },
  {
    id: 'real-estate',
    category: 'corporate-sites',
    name: 'Real Estate',
    description: 'Property listings and real estate services website',
    keyFeatures: ['Property search', 'Listings', 'Agent profiles', 'Market data'],
    targetAudience: ['Buyers', 'Sellers', 'Renters', 'Investors'],
    complexity: 'complex',
    recommendedStyles: ['editorial-magazine', 'dark-luxury', 'glassmorphism'],
    commonComponents: ['Search', 'Listings', 'Agents', 'Market'],
    industryFocus: ['Real estate', 'Property sales', 'Property management']
  },
  {
    id: 'insurance-site',
    category: 'corporate-sites',
    name: 'Insurance Provider',
    description: 'Insurance products and services website',
    keyFeatures: ['Insurance types', 'Quote calculator', 'Claims process', 'Agent finder'],
    targetAudience: ['Policyholders', 'Business clients', 'Individuals'],
    complexity: 'complex',
    recommendedStyles: ['swiss-international', 'glassmorphism', 'dark-luxury'],
    commonComponents: ['Products', 'Quotes', 'Claims', 'Agents'],
    industryFocus: ['Insurance', 'Risk management', 'Financial protection']
  }
];

// Creative Portfolios Types
export const PORTFOLIO_TYPES: DesignType[] = [
  {
    id: 'designer-portfolio',
    category: 'creative-portfolios',
    name: 'Designer Portfolio',
    description: 'Graphic/UI/UX designer work showcase',
    keyFeatures: ['Project gallery', 'Case studies', 'Design process', 'Skills section'],
    targetAudience: ['Clients', 'Employers', 'Collaborators'],
    complexity: 'moderate',
    recommendedStyles: ['bento-grid', 'neon-brutalist', 'editorial-magazine'],
    commonComponents: ['Gallery', 'Projects', 'Process', 'Skills'],
    industryFocus: ['Design', 'Creative services', 'Visual arts']
  },
  {
    id: 'photographer-portfolio',
    category: 'creative-portfolios',
    name: 'Photographer Portfolio',
    description: 'Photography work and services showcase',
    keyFeatures: ['Photo galleries', 'Services offered', 'Client testimonials', 'Booking calendar'],
    targetAudience: ['Clients', 'Art directors', 'Individuals'],
    complexity: 'moderate',
    recommendedStyles: ['editorial-magazine', 'dark-luxury', 'soft-organic'],
    commonComponents: ['Gallery', 'Services', 'Testimonials', 'Booking'],
    industryFocus: ['Photography', 'Visual arts', 'Creative services']
  },
  {
    id: 'developer-portfolio',
    category: 'creative-portfolios',
    name: 'Developer Portfolio',
    description: 'Software developer projects and technical skills',
    keyFeatures: ['Project showcase', 'Code repositories', 'Tech stack', 'Blog'],
    targetAudience: ['Employers', 'Clients', 'Tech recruiters'],
    complexity: 'moderate',
    recommendedStyles: ['cyberpunk', 'neon-brutalist', 'retro-terminal'],
    commonComponents: ['Projects', 'Code', 'Tech stack', 'Blog'],
    industryFocus: ['Software development', 'Technology', 'Programming']
  },
  {
    id: 'artist-portfolio',
    category: 'creative-portfolios',
    name: 'Artist Portfolio',
    description: 'Fine artist work and exhibition showcase',
    keyFeatures: ['Art gallery', 'Artist statement', 'Exhibitions', 'Shop'],
    targetAudience: ['Collectors', 'Galleries', 'Art enthusiasts'],
    complexity: 'moderate',
    recommendedStyles: ['aurora-dreamscape', 'soft-organic', 'editorial-magazine'],
    commonComponents: ['Gallery', 'Statement', 'Exhibitions', 'Shop'],
    industryFocus: ['Fine arts', 'Creative expression', 'Art sales']
  },
  {
    id: 'architect-portfolio',
    category: 'creative-portfolios',
    name: 'Architect Portfolio',
    description: 'Architectural projects and design services',
    keyFeatures: ['Project showcase', '3D models', 'Floor plans', 'Services'],
    targetAudience: ['Clients', 'Developers', 'Construction firms'],
    complexity: 'complex',
    recommendedStyles: ['3d-depth', 'editorial-magazine', 'swiss-international'],
    commonComponents: ['Projects', 'Models', 'Plans', 'Services'],
    industryFocus: ['Architecture', 'Design', 'Construction']
  },
  {
    id: 'filmmaker-portfolio',
    category: 'creative-portfolios',
    name: 'Filmmaker Portfolio',
    description: 'Film and video work showcase',
    keyFeatures: ['Video gallery', 'Filmography', 'Behind the scenes', 'Services'],
    targetAudience: ['Clients', 'Production companies', 'Distributors'],
    complexity: 'complex',
    recommendedStyles: ['dark-luxury', 'cyberpunk', 'editorial-magazine'],
    commonComponents: ['Videos', 'Filmography', 'Behind scenes', 'Services'],
    industryFocus: ['Film production', 'Video services', 'Creative media']
  }
];

// Email Templates Types
export const EMAIL_TYPES: DesignType[] = [
  {
    id: 'welcome-email',
    category: 'email-templates',
    name: 'Welcome Email',
    description: 'New user onboarding and welcome message',
    keyFeatures: ['Welcome message', 'Getting started steps', 'Account verification', 'Next steps'],
    targetAudience: ['New users', 'Customers', 'Subscribers'],
    complexity: 'simple',
    recommendedStyles: ['glassmorphism', 'soft-organic', 'swiss-international'],
    commonComponents: ['Header', 'Message', 'Steps', 'CTA'],
    industryFocus: ['User onboarding', 'Customer welcome', 'Email marketing']
  },
  {
    id: 'transactional-email',
    category: 'email-templates',
    name: 'Transactional Email',
    description: 'Order confirmations, receipts, and notifications',
    keyFeatures: ['Order details', 'Transaction summary', 'Tracking info', 'Support links'],
    targetAudience: ['Customers', 'Users', 'Clients'],
    complexity: 'moderate',
    recommendedStyles: ['swiss-international', 'glassmorphism', 'dark-luxury'],
    commonComponents: ['Header', 'Details', 'Summary', 'Support'],
    industryFocus: ['E-commerce', 'Transactions', 'Customer service']
  },
  {
    id: 'newsletter-email',
    category: 'email-templates',
    name: 'Newsletter',
    description: 'Regular newsletter with content updates and promotions',
    keyFeatures: ['Content sections', 'Featured items', 'Promotions', 'Unsubscribe'],
    targetAudience: ['Subscribers', 'Customers', 'Community'],
    complexity: 'moderate',
    recommendedStyles: ['editorial-magazine', 'soft-organic', 'aurora-dreamscape'],
    commonComponents: ['Header', 'Content', 'Features', 'Footer'],
    industryFocus: ['Email marketing', 'Content distribution', 'Community']
  },
  {
    id: 'promotional-email',
    category: 'email-templates',
    name: 'Promotional Email',
    description: 'Marketing campaigns and special offers',
    keyFeatures: ['Promotional content', 'Special offers', 'Urgency elements', 'Purchase CTA'],
    targetAudience: ['Customers', 'Leads', 'Subscribers'],
    complexity: 'moderate',
    recommendedStyles: ['neon-brutalist', 'dark-luxury', 'cyberpunk'],
    commonComponents: ['Header', 'Promo', 'Offers', 'CTA'],
    industryFocus: ['Marketing', 'Sales', 'Promotions']
  },
  {
    id: 'digest-email',
    category: 'email-templates',
    name: 'Digest Email',
    description: 'Content digest and roundup emails',
    keyFeatures: ['Content roundup', 'Top stories', 'Quick links', 'Read more'],
    targetAudience: ['Subscribers', 'Users', 'Community members'],
    complexity: 'moderate',
    recommendedStyles: ['editorial-magazine', 'swiss-international', 'glassmorphism'],
    commonComponents: ['Header', 'Stories', 'Links', 'Footer'],
    industryFocus: ['Content marketing', 'Newsletters', 'Community updates']
  },
  {
    id: 're-engagement-email',
    category: 'email-templates',
    name: 'Re-engagement Email',
    description: 'Win-back campaigns and inactive user reactivation',
    keyFeatures: ['Personalization', 'Special offers', 'Updates', 'Return CTA'],
    targetAudience: ['Inactive users', 'Past customers', 'Dormant accounts'],
    complexity: 'simple',
    recommendedStyles: ['aurora-dreamscape', 'soft-organic', 'glassmorphism'],
    commonComponents: ['Header', 'Personalization', 'Offers', 'CTA'],
    industryFocus: ['Customer retention', 'Win-back campaigns', 'Email marketing']
  }
];

// Presentation Types
export const PRESENTATION_TYPES: DesignType[] = [
  {
    id: 'pitch-deck',
    category: 'presentations',
    name: 'Pitch Deck',
    description: 'Investor pitch and fundraising presentation',
    keyFeatures: ['Problem statement', 'Solution', 'Market size', 'Team', 'Ask'],
    targetAudience: ['Investors', 'VCs', 'Angel investors'],
    complexity: 'complex',
    recommendedStyles: ['swiss-international', 'dark-luxury', 'editorial-magazine'],
    commonComponents: ['Problem', 'Solution', 'Market', 'Team', 'Ask'],
    industryFocus: ['Startups', 'Fundraising', 'Investment']
  },
  {
    id: 'investor-deck',
    category: 'presentations',
    name: 'Investor Update',
    description: 'Regular investor updates and progress reports',
    keyFeatures: ['Milestones', 'Metrics', 'Financials', 'Roadmap', 'Use of funds'],
    targetAudience: ['Investors', 'Board members', 'Stakeholders'],
    complexity: 'complex',
    recommendedStyles: ['swiss-international', 'glassmorphism', 'dark-luxury'],
    commonComponents: ['Milestones', 'Metrics', 'Financials', 'Roadmap'],
    industryFocus: ['Investor relations', 'Corporate updates', 'Reporting']
  },
  {
    id: 'sales-deck',
    category: 'presentations',
    name: 'Sales Deck',
    description: 'Sales presentation and product demonstration',
    keyFeatures: ['Product overview', 'Benefits', 'Case studies', 'Pricing', 'Next steps'],
    targetAudience: ['Prospects', 'Clients', 'Decision makers'],
    complexity: 'moderate',
    recommendedStyles: ['glassmorphism', 'bento-grid', 'editorial-magazine'],
    commonComponents: ['Product', 'Benefits', 'Cases', 'Pricing'],
    industryFocus: ['Sales', 'Business development', 'Product marketing']
  },
  {
    id: 'product-demo',
    category: 'presentations',
    name: 'Product Demo',
    description: 'Interactive product demonstration as HTML slides',
    keyFeatures: ['Live demo', 'Features showcase', 'Use cases', 'Q&A', 'Trial signup'],
    targetAudience: ['Prospects', 'Users', 'Customers'],
    complexity: 'complex',
    recommendedStyles: ['3d-depth', 'glassmorphism', 'aurora-dreamscape'],
    commonComponents: ['Demo', 'Features', 'Use cases', 'Q&A'],
    industryFocus: ['Product marketing', 'Sales demos', 'User education']
  }
];

// Restaurant/Food Types
export const RESTAURANT_TYPES: DesignType[] = [
  {
    id: 'full-restaurant',
    category: 'restaurant-food',
    name: 'Full Restaurant Site',
    description: 'Complete restaurant website with all features',
    keyFeatures: ['Menu', 'Reservations', 'Location', 'Gallery', 'Events'],
    targetAudience: ['Diners', 'Event planners', 'Catering clients'],
    complexity: 'complex',
    recommendedStyles: ['editorial-magazine', 'dark-luxury', 'soft-organic'],
    commonComponents: ['Menu', 'Reservations', 'Location', 'Gallery'],
    industryFocus: ['Restaurants', 'Dining', 'Food service']
  },
  {
    id: 'menu-page',
    category: 'restaurant-food',
    name: 'Menu Page',
    description: 'Digital restaurant menu with categories and pricing',
    keyFeatures: ['Menu categories', 'Item descriptions', 'Pricing', 'Dietary info'],
    targetAudience: ['Diners', 'Customers', 'Food enthusiasts'],
    complexity: 'moderate',
    recommendedStyles: ['editorial-magazine', 'soft-organic', 'swiss-international'],
    commonComponents: ['Categories', 'Items', 'Pricing', 'Dietary'],
    industryFocus: ['Restaurants', 'Menus', 'Food service']
  },
  {
    id: 'food-delivery-site',
    category: 'restaurant-food',
    name: 'Food Delivery Platform',
    description: 'Multi-restaurant food delivery service',
    keyFeatures: ['Restaurant listings', 'Order tracking', 'Delivery map', 'Payment'],
    targetAudience: ['Food lovers', 'Busy professionals', 'Families'],
    complexity: 'complex',
    recommendedStyles: ['soft-organic', 'aurora-dreamscape', 'glassmorphism'],
    commonComponents: ['Restaurants', 'Menu', 'Cart', 'Tracking'],
    industryFocus: ['Food delivery', 'Restaurants', 'Logistics']
  },
  {
    id: 'recipe-blog',
    category: 'restaurant-food',
    name: 'Recipe Blog',
    description: 'Food blog with recipes and cooking tips',
    keyFeatures: ['Recipe cards', 'Categories', 'Search', 'Comments', 'Newsletter'],
    targetAudience: ['Home cooks', 'Food enthusiasts', 'Blog readers'],
    complexity: 'moderate',
    recommendedStyles: ['soft-organic', 'editorial-magazine', 'aurora-dreamscape'],
    commonComponents: ['Recipes', 'Categories', 'Search', 'Comments'],
    industryFocus: ['Food blogging', 'Recipes', 'Cooking']
  },
  {
    id: 'bakery-site',
    category: 'restaurant-food',
    name: 'Bakery Website',
    description: 'Bakery and pastry shop website',
    keyFeatures: ['Product showcase', 'Online ordering', 'Custom cakes', 'Location'],
    targetAudience: ['Customers', 'Event planners', 'Local community'],
    complexity: 'moderate',
    recommendedStyles: ['soft-organic', 'editorial-magazine', 'dark-luxury'],
    commonComponents: ['Products', 'Ordering', 'Custom', 'Location'],
    industryFocus: ['Bakery', 'Pastries', 'Custom cakes']
  },
  {
    id: 'cafe-site',
    category: 'restaurant-food',
    name: 'Cafe Website',
    description: 'Coffee shop and cafe website',
    keyFeatures: ['Menu', 'Events', 'Gallery', 'Location', 'WiFi info'],
    targetAudience: ['Coffee lovers', 'Students', 'Remote workers'],
    complexity: 'simple',
    recommendedStyles: ['soft-organic', 'dark-luxury', 'editorial-magazine'],
    commonComponents: ['Menu', 'Events', 'Gallery', 'Location'],
    industryFocus: ['Coffee shops', 'Cafes', 'Local businesses']
  }
];

// Healthcare Types
export const HEALTHCARE_TYPES: DesignType[] = [
  {
    id: 'hospital-site',
    category: 'healthcare',
    name: 'Hospital Website',
    description: 'Hospital and medical center website',
    keyFeatures: ['Services', 'Departments', 'Doctor directory', 'Patient info', 'Emergency'],
    targetAudience: ['Patients', 'Visitors', 'Referrers'],
    complexity: 'complex',
    recommendedStyles: ['soft-organic', 'swiss-international', 'glassmorphism'],
    commonComponents: ['Services', 'Departments', 'Doctors', 'Patient'],
    industryFocus: ['Hospitals', 'Medical centers', 'Healthcare']
  },
  {
    id: 'telemedicine',
    category: 'healthcare',
    name: 'Telemedicine Platform',
    description: 'Virtual doctor consultations and telehealth',
    keyFeatures: ['Video consultations', 'Appointment booking', 'Prescriptions', 'Health records'],
    targetAudience: ['Patients', 'Doctors', 'Healthcare providers'],
    complexity: 'complex',
    recommendedStyles: ['soft-organic', 'glassmorphism', 'aurora-dreamscape'],
    commonComponents: ['Video', 'Booking', 'Prescriptions', 'Records'],
    industryFocus: ['Telemedicine', 'Virtual care', 'Health tech']
  },
  {
    id: 'wellness-app',
    category: 'healthcare',
    name: 'Wellness App',
    description: 'Health and wellness tracking application',
    keyFeatures: ['Activity tracking', 'Health metrics', 'Goals', 'Challenges', 'Community'],
    targetAudience: ['Health enthusiasts', 'Fitness users', 'Wellness seekers'],
    complexity: 'moderate',
    recommendedStyles: ['soft-organic', 'aurora-dreamscape', 'glassmorphism'],
    commonComponents: ['Tracking', 'Metrics', 'Goals', 'Community'],
    industryFocus: ['Wellness', 'Fitness', 'Health tracking']
  },
  {
    id: 'fitness-tracker',
    category: 'healthcare',
    name: 'Fitness Tracker',
    description: 'Exercise and fitness tracking platform',
    keyFeatures: ['Workout plans', 'Progress tracking', 'Social features', 'Coaching'],
    targetAudience: ['Fitness enthusiasts', 'Athletes', 'Health-conscious users'],
    complexity: 'moderate',
    recommendedStyles: ['neon-brutalist', 'aurora-dreamscape', '3d-depth'],
    commonComponents: ['Workouts', 'Progress', 'Social', 'Coaching'],
    industryFocus: ['Fitness', 'Exercise', 'Health tracking']
  },
  {
    id: 'mental-health',
    category: 'healthcare',
    name: 'Mental Health Platform',
    description: 'Mental health support and therapy platform',
    keyFeatures: ['Therapy sessions', 'Self-help tools', 'Community', 'Resources', 'Crisis support'],
    targetAudience: ['Patients', 'Therapists', 'Individuals seeking help'],
    complexity: 'complex',
    recommendedStyles: ['soft-organic', 'aurora-dreamscape', 'glassmorphism'],
    commonComponents: ['Therapy', 'Tools', 'Community', 'Resources'],
    industryFocus: ['Mental health', 'Therapy', 'Psychological support']
  }
];

// Education Types
export const EDUCATION_TYPES: DesignType[] = [
  {
    id: 'edtech-platform',
    category: 'education',
    name: 'EdTech Platform',
    description: 'Educational technology and online learning platform',
    keyFeatures: ['Course catalog', 'Video lessons', 'Assignments', 'Grades', 'Certificates'],
    targetAudience: ['Students', 'Teachers', 'Institutions'],
    complexity: 'complex',
    recommendedStyles: ['glassmorphism', 'swiss-international', 'soft-organic'],
    commonComponents: ['Courses', 'Lessons', 'Assignments', 'Grades'],
    industryFocus: ['EdTech', 'Online learning', 'Education']
  },
  {
    id: 'course-page',
    category: 'education',
    name: 'Course Page',
    description: 'Individual course landing and enrollment page',
    keyFeatures: ['Course overview', 'Curriculum', 'Instructor', 'Pricing', 'Enrollment'],
    targetAudience: ['Students', 'Lifelong learners', 'Professionals'],
    complexity: 'moderate',
    recommendedStyles: ['editorial-magazine', 'glassmorphism', 'swiss-international'],
    commonComponents: ['Overview', 'Curriculum', 'Instructor', 'Pricing'],
    industryFocus: ['Online courses', 'Education', 'Professional development']
  },
  {
    id: 'school-site',
    category: 'education',
    name: 'School Website',
    description: 'Educational institution website',
    keyFeatures: ['Programs', 'Admissions', 'Faculty', 'Campus life', 'News'],
    targetAudience: ['Prospective students', 'Parents', 'Alumni'],
    complexity: 'complex',
    recommendedStyles: ['swiss-international', 'editorial-magazine', 'soft-organic'],
    commonComponents: ['Programs', 'Admissions', 'Faculty', 'Campus'],
    industryFocus: ['Education', 'Schools', 'Academic institutions']
  },
  {
    id: 'tutoring-platform',
    category: 'education',
    name: 'Tutoring Platform',
    description: 'Online tutoring and homework help platform',
    keyFeatures: ['Tutor profiles', 'Subjects', 'Scheduling', 'Virtual classroom', 'Payment'],
    targetAudience: ['Students', 'Parents', 'Tutors'],
    complexity: 'complex',
    recommendedStyles: ['soft-organic', 'glassmorphism', 'aurora-dreamscape'],
    commonComponents: ['Tutors', 'Subjects', 'Scheduling', 'Classroom'],
    industryFocus: ['Tutoring', 'Education', 'Homework help']
  },
  {
    id: 'e-learning-dashboard',
    category: 'education',
    name: 'E-Learning Dashboard',
    description: 'Student learning management dashboard',
    keyFeatures: ['Course progress', 'Assignments', 'Grades', 'Calendar', 'Resources'],
    targetAudience: ['Students', 'Learners', 'Online students'],
    complexity: 'moderate',
    recommendedStyles: ['glassmorphism', 'swiss-international', 'bento-grid'],
    commonComponents: ['Progress', 'Assignments', 'Grades', 'Calendar'],
    industryFocus: ['E-learning', 'Online education', 'Student management']
  }
];

// Social/Community Types
export const SOCIAL_TYPES: DesignType[] = [
  {
    id: 'social-network',
    category: 'social-community',
    name: 'Social Network',
    description: 'Social media platform with user profiles and connections',
    keyFeatures: ['User profiles', 'Feed', 'Connections', 'Messaging', 'Groups'],
    targetAudience: ['General users', 'Communities', 'Social users'],
    complexity: 'complex',
    recommendedStyles: ['glassmorphism', 'aurora-dreamscape', 'soft-organic'],
    commonComponents: ['Profiles', 'Feed', 'Connections', 'Messaging'],
    industryFocus: ['Social media', 'Networking', 'Community']
  },
  {
    id: 'forum-platform',
    category: 'social-community',
    name: 'Forum Platform',
    description: 'Discussion forum and community board',
    keyFeatures: ['Categories', 'Threads', 'Posts', 'User profiles', 'Moderation'],
    targetAudience: ['Community members', 'Hobbyists', 'Support seekers'],
    complexity: 'moderate',
    recommendedStyles: ['swiss-international', 'glassmorphism', 'bento-grid'],
    commonComponents: ['Categories', 'Threads', 'Posts', 'Profiles'],
    industryFocus: ['Forums', 'Discussions', 'Community support']
  },
  {
    id: 'community-platform',
    category: 'social-community',
    name: 'Community Platform',
    description: 'Branded community and member engagement platform',
    keyFeatures: ['Member directory', 'Events', 'Resources', 'Discussions', 'News'],
    targetAudience: ['Community members', 'Organizations', 'Brands'],
    complexity: 'moderate',
    recommendedStyles: ['glassmorphism', 'soft-organic', 'aurora-dreamscape'],
    commonComponents: ['Members', 'Events', 'Resources', 'Discussions'],
    industryFocus: ['Community management', 'Member engagement', 'Brands']
  },
  {
    id: 'event-site',
    category: 'social-community',
    name: 'Event Platform',
    description: 'Event management and social event platform',
    keyFeatures: ['Event listings', 'Registration', 'Attendees', 'Networking', 'Schedule'],
    targetAudience: ['Event organizers', 'Attendees', 'Sponsors'],
    complexity: 'complex',
    recommendedStyles: ['aurora-dreamscape', 'neon-brutalist', 'glassmorphism'],
    commonComponents: ['Events', 'Registration', 'Attendees', 'Schedule'],
    industryFocus: ['Events', 'Networking', 'Social gatherings']
  },
  {
    id: 'dating-app',
    category: 'social-community',
    name: 'Dating App',
    description: 'Online dating and matchmaking platform',
    keyFeatures: ['User profiles', 'Matching', 'Messaging', 'Preferences', 'Safety features'],
    targetAudience: ['Singles', 'Dating users', 'Relationship seekers'],
    complexity: 'complex',
    recommendedStyles: ['soft-organic', 'aurora-dreamscape', 'glassmorphism'],
    commonComponents: ['Profiles', 'Matching', 'Messaging', 'Preferences'],
    industryFocus: ['Dating', 'Relationships', 'Social connections']
  }
];

// Export all design type collections
export const ALL_DESIGN_TYPES = [
  ...LANDING_PAGE_TYPES,
  ...DASHBOARD_TYPES,
  ...ECOMMERCE_TYPES,
  ...MOBILE_APP_TYPES,
  ...CORPORATE_TYPES,
  ...PORTFOLIO_TYPES,
  ...EMAIL_TYPES,
  ...PRESENTATION_TYPES,
  ...RESTAURANT_TYPES,
  ...HEALTHCARE_TYPES,
  ...EDUCATION_TYPES,
  ...SOCIAL_TYPES
];

export const DESIGN_CATEGORIES = {
  'landing-pages': LANDING_PAGE_TYPES,
  'dashboards': DASHBOARD_TYPES,
  'ecommerce': ECOMMERCE_TYPES,
  'mobile-app-ui': MOBILE_APP_TYPES,
  'corporate-sites': CORPORATE_TYPES,
  'creative-portfolios': PORTFOLIO_TYPES,
  'email-templates': EMAIL_TYPES,
  'presentations': PRESENTATION_TYPES,
  'restaurant-food': RESTAURANT_TYPES,
  'healthcare': HEALTHCARE_TYPES,
  'education': EDUCATION_TYPES,
  'social-community': SOCIAL_TYPES
} as const;
