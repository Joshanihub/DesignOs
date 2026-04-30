import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Navigation } from '@/components/navigation';
import { SkipLink } from '@/components/accessibility/skip-link';
import { 
  BookOpen, 
  Code, 
  Zap, 
  Shield, 
  BarChart3, 
  Users, 
  Download,
  Rocket,
  CheckCircle,
  AlertCircle,
  Info,
  ExternalLink
} from 'lucide-react';

const ApiDocumentation = () => {
  const endpoints = [
    {
      category: 'Authentication',
      icon: Shield,
      description: 'User authentication and session management',
      endpoints: [
        { method: 'POST', path: '/auth/signin', description: 'User sign in' },
        { method: 'POST', path: '/auth/signup', description: 'User sign up' },
        { method: 'POST', path: '/auth/refresh', description: 'Refresh JWT token' },
      ]
    },
    {
      category: 'AI Generation',
      icon: Zap,
      description: 'AI-powered design generation and customization',
      endpoints: [
        { method: 'POST', path: '/ai/generate', description: 'Generate AI design' },
        { method: 'POST', path: '/ai/shuffle', description: 'Shuffle design elements' },
        { method: 'POST', path: '/ai/critique', description: 'Get AI design critique' },
      ]
    },
    {
      category: 'Projects',
      icon: Code,
      description: 'Project management and CRUD operations',
      endpoints: [
        { method: 'GET', path: '/projects', description: 'List user projects' },
        { method: 'POST', path: '/projects', description: 'Create new project' },
        { method: 'GET', path: '/projects/{id}', description: 'Get project details' },
        { method: 'PUT', path: '/projects/{id}', description: 'Update project' },
        { method: 'DELETE', path: '/projects/{id}', description: 'Delete project' },
      ]
    },
    {
      category: 'Analytics',
      icon: BarChart3,
      description: 'Usage analytics, A/B testing, and conversion tracking',
      endpoints: [
        { method: 'GET', path: '/analytics/usage', description: 'Get usage analytics' },
        { method: 'GET', path: '/analytics/funnel', description: 'Get conversion funnel analysis' },
        { method: 'GET', path: '/analytics/ab-test', description: 'Get A/B test results' },
        { method: 'POST', path: '/analytics/ab-test', description: 'Create A/B test' },
      ]
    },
    {
      category: 'Export',
      icon: Download,
      description: 'Design export and deployment options',
      endpoints: [
        { method: 'POST', path: '/export/html', description: 'Export as HTML' },
        { method: 'POST', path: '/export/react', description: 'Export as React component' },
      ]
    },
  ];

  const codeExamples = {
    javascript: `// Example: Generate a design
const response = await fetch('/api/ai/generate', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': 'Bearer YOUR_JWT_TOKEN'
  },
  body: JSON.stringify({
    prompt: 'Modern SaaS landing page with hero section',
    framework: 'react',
    style: 'modern',
    mode: 'landing-page',
    colors: ['#FFD700', '#000000', '#1a1a1a']
  })
});

const result = await response.json();
console.log(result.design.html);`,
    
    python: `import requests

# Example: Generate a design
response = requests.post(
    'https://api.designos.app/v1/ai/generate',
    headers={
        'Content-Type': 'application/json',
        'Authorization': 'Bearer YOUR_JWT_TOKEN'
    },
    json={
        'prompt': 'Modern SaaS landing page with hero section',
        'framework': 'react',
        'style': 'modern',
        'mode': 'landing-page',
        'colors': ['#FFD700', '#000000', '#1a1a1a']
    }
)

result = response.json()
print(result['design']['html'])`,
    
    curl: `# Example: Generate a design
curl -X POST https://api.designos.app/v1/ai/generate \\
  -H "Content-Type: application/json" \\
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \\
  -d '{
    "prompt": "Modern SaaS landing page with hero section",
    "framework": "react",
    "style": "modern",
    "mode": "landing-page",
    "colors": ["#FFD700", "#000000", "#1a1a1a"]
  }'`
  };

  const rateLimits = [
    { tier: 'Free', requests: '50/hour', features: ['Basic AI generation', 'Community templates'] },
    { tier: 'Pro', requests: '500/hour', features: ['Advanced AI generation', 'A/B testing', 'Priority support'] },
    { tier: 'Enterprise', requests: 'Unlimited', features: ['Custom models', 'Dedicated support', 'SLA'] },
  ];

  return (
    <div className="pt-20 min-h-screen bg-[var(--dark)] text-[var(--text)]">
      <SkipLink />
      <Navigation />
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="flex items-center justify-center mb-4">
            <div className="w-16 h-16 bg-gradient-to-br from-[var(--gold)] to-[var(--gold-light)] rounded-2xl flex items-center justify-center mr-4">
              <BookOpen className="w-8 h-8 text-[var(--dark)]" />
            </div>
            <h1 className="text-4xl font-bold text-[var(--gold)]">DesignOS API</h1>
          </div>
          <p className="text-xl text-[var(--text-muted)] max-w-3xl mx-auto">
            Comprehensive API documentation for the AI-powered design platform. Build amazing applications with our RESTful API.
          </p>
          <div className="flex justify-center gap-4 mt-6">
            <Button className="bg-gradient-to-r from-[var(--gold)] to-[var(--gold-light)] text-[var(--dark)]">
              <Download className="w-4 h-4 mr-2" />
              Download OpenAPI Spec
            </Button>
            <Button variant="outline" className="border-[var(--gold)] text-[var(--gold)]">
              <ExternalLink className="w-4 h-4 mr-2" />
              API Playground
            </Button>
          </div>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-12">
          <Card className="bg-[var(--dark2)] border-[var(--gold)]/20">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-[var(--text-muted)] text-sm">API Endpoints</p>
                  <p className="text-2xl font-bold text-[var(--gold)]">25+</p>
                </div>
                <Code className="w-8 h-8 text-[var(--gold)]" />
              </div>
            </CardContent>
          </Card>
          <Card className="bg-[var(--dark2)] border-[var(--gold)]/20">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-[var(--text-muted)] text-sm">Frameworks</p>
                  <p className="text-2xl font-bold text-[var(--gold)]">6</p>
                </div>
                <Rocket className="w-8 h-8 text-[var(--gold)]" />
              </div>
            </CardContent>
          </Card>
          <Card className="bg-[var(--dark2)] border-[var(--gold)]/20">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-[var(--text-muted)] text-sm">Uptime</p>
                  <p className="text-2xl font-bold text-[var(--gold)]">99.9%</p>
                </div>
                <CheckCircle className="w-8 h-8 text-[var(--gold)]" />
              </div>
            </CardContent>
          </Card>
          <Card className="bg-[var(--dark2)] border-[var(--gold)]/20">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-[var(--text-muted)] text-sm">Response Time</p>
                  <p className="text-2xl font-bold text-[var(--gold)]">&lt;200ms</p>
                </div>
                <Zap className="w-8 h-8 text-[var(--gold)]" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Authentication */}
        <Card className="bg-[var(--dark2)] border-[var(--gold)]/20 mb-8">
          <CardHeader>
            <CardTitle className="text-[var(--gold)] flex items-center">
              <Shield className="w-5 h-5 mr-2" />
              Authentication
            </CardTitle>
            <CardDescription className="text-[var(--text-muted)]">
              All API endpoints require authentication using JWT tokens
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="bg-[var(--dark)] rounded-lg p-4 mb-4">
              <p className="font-mono text-sm text-[var(--gold)] mb-2">Authorization Header:</p>
              <code className="text-[var(--text)]">Authorization: Bearer &lt;your-jwt-token&gt;</code>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <h4 className="font-semibold text-[var(--gold)] mb-2">Getting Your Token</h4>
                <ol className="text-sm text-[var(--text)] space-y-1">
                  <li>1. Sign up for a DesignOS account</li>
                  <li>2. Get your API key from dashboard</li>
                  <li>3. Use the token in your requests</li>
                </ol>
              </div>
              <div>
                <h4 className="font-semibold text-[var(--gold)] mb-2">Token Expiration</h4>
                <ul className="text-sm text-[var(--text)] space-y-1">
                  <li>Access tokens: 1 hour</li>
                  <li>Refresh tokens: 30 days</li>
                  <li>Use refresh endpoint to renew</li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* API Endpoints */}
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-[var(--gold)] mb-6">API Endpoints</h2>
          <div className="space-y-6">
            {endpoints.map((category) => (
              <Card key={category.category} className="bg-[var(--dark2)] border-[var(--gold)]/20">
                <CardHeader>
                  <CardTitle className="text-[var(--gold)] flex items-center">
                    <category.icon className="w-5 h-5 mr-2" />
                    {category.category}
                  </CardTitle>
                  <CardDescription className="text-[var(--text-muted)]">
                    {category.description}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {category.endpoints.map((endpoint, index) => (
                      <div key={index} className="flex items-center justify-between p-3 bg-[var(--dark)] rounded-lg">
                        <div className="flex items-center space-x-3">
                          <Badge className={
                            endpoint.method === 'GET' ? 'bg-green-600' :
                            endpoint.method === 'POST' ? 'bg-blue-600' :
                            endpoint.method === 'PUT' ? 'bg-yellow-600' :
                            'bg-red-600'
                          }>
                            {endpoint.method}
                          </Badge>
                          <code className="text-[var(--text)] font-mono">{endpoint.path}</code>
                        </div>
                        <span className="text-[var(--text-muted)] text-sm">{endpoint.description}</span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* Code Examples */}
        <Card className="bg-[var(--dark2)] border-[var(--gold)]/20 mb-8">
          <CardHeader>
            <CardTitle className="text-[var(--gold)]">Code Examples</CardTitle>
            <CardDescription className="text-[var(--text-muted)]">
              Quick start examples in different programming languages
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Tabs defaultValue="javascript" className="w-full">
              <TabsList className="bg-[var(--dark)] border-[var(--gold)]/20">
                <TabsTrigger value="javascript" className="data-[state=active]:bg-[var(--gold)] data-[state=active]:text-[var(--dark)]">JavaScript</TabsTrigger>
                <TabsTrigger value="python" className="data-[state=active]:bg-[var(--gold)] data-[state=active]:text-[var(--dark)]">Python</TabsTrigger>
                <TabsTrigger value="curl" className="data-[state=active]:bg-[var(--gold)] data-[state=active]:text-[var(--dark)]">cURL</TabsTrigger>
              </TabsList>
              <TabsContent value="javascript" className="mt-4">
                <pre className="bg-[var(--dark)] p-4 rounded-lg overflow-x-auto">
                  <code className="text-[var(--text)] text-sm">{codeExamples.javascript}</code>
                </pre>
              </TabsContent>
              <TabsContent value="python" className="mt-4">
                <pre className="bg-[var(--dark)] p-4 rounded-lg overflow-x-auto">
                  <code className="text-[var(--text)] text-sm">{codeExamples.python}</code>
                </pre>
              </TabsContent>
              <TabsContent value="curl" className="mt-4">
                <pre className="bg-[var(--dark)] p-4 rounded-lg overflow-x-auto">
                  <code className="text-[var(--text)] text-sm">{codeExamples.curl}</code>
                </pre>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>

        {/* Rate Limits */}
        <Card className="bg-[var(--dark2)] border-[var(--gold)]/20 mb-8">
          <CardHeader>
            <CardTitle className="text-[var(--gold)] flex items-center">
              <AlertCircle className="w-5 h-5 mr-2" />
              Rate Limits
            </CardTitle>
            <CardDescription className="text-[var(--text-muted)]">
              API rate limits based on your subscription plan
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {rateLimits.map((tier) => (
                <div key={tier.tier} className="bg-[var(--dark)] rounded-lg p-4">
                  <h4 className="font-semibold text-[var(--gold)] mb-2">{tier.tier}</h4>
                  <p className="text-2xl font-bold text-[var(--text)] mb-3">{tier.requests}</p>
                  <ul className="text-sm text-[var(--text-muted)] space-y-1">
                    {tier.features.map((feature, index) => (
                      <li key={index}>- {feature}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Error Handling */}
        <Card className="bg-[var(--dark2)] border-[var(--gold)]/20 mb-8">
          <CardHeader>
            <CardTitle className="text-[var(--gold)] flex items-center">
              <Info className="w-5 h-5 mr-2" />
              Error Handling
            </CardTitle>
            <CardDescription className="text-[var(--text-muted)]">
              Understanding API responses and error codes
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <h4 className="font-semibold text-[var(--gold)] mb-2">HTTP Status Codes</h4>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-green-400">200</span>
                    <span>Success</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-yellow-400">400</span>
                    <span>Bad Request</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-red-400">401</span>
                    <span>Unauthorized</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-red-400">429</span>
                    <span>Rate Limited</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-red-400">500</span>
                    <span>Server Error</span>
                  </div>
                </div>
              </div>
              <div>
                <h4 className="font-semibold text-[var(--gold)] mb-2">Error Response Format</h4>
                <pre className="bg-[var(--dark)] p-3 rounded text-xs">
                  <code className="text-[var(--text)]">{`{
  "error": "ERROR_CODE",
  "message": "Human readable error",
  "details": { ... },
  "timestamp": "2024-04-12T17:08:45Z"
}`}</code>
                </pre>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* SDKs and Tools */}
        <Card className="bg-[var(--dark2)] border-[var(--gold)]/20">
          <CardHeader>
            <CardTitle className="text-[var(--gold)]">SDKs and Tools</CardTitle>
            <CardDescription className="text-[var(--text-muted)]">
              Official SDKs and third-party integrations
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-[var(--dark)] rounded-lg p-4 text-center">
                <div className="w-12 h-12 bg-gradient-to-br from-[var(--gold)]/20 to-[var(--gold-light)]/20 rounded-xl flex items-center justify-center mx-auto mb-3">
                  <Code className="w-6 h-6 text-[var(--gold)]" />
                </div>
                <h4 className="font-semibold text-[var(--gold)] mb-2">JavaScript SDK</h4>
                <p className="text-sm text-[var(--text-muted)] mb-3">Official npm package</p>
                <Button variant="outline" size="sm" className="border-[var(--gold)] text-[var(--gold)]">
                  View Docs
                </Button>
              </div>
              <div className="bg-[var(--dark)] rounded-lg p-4 text-center">
                <div className="w-12 h-12 bg-gradient-to-br from-[var(--gold)]/20 to-[var(--gold-light)]/20 rounded-xl flex items-center justify-center mx-auto mb-3">
                  <Users className="w-6 h-6 text-[var(--gold)]" />
                </div>
                <h4 className="font-semibold text-[var(--gold)] mb-2">Python SDK</h4>
                <p className="text-sm text-[var(--text-muted)] mb-3">PyPI package available</p>
                <Button variant="outline" size="sm" className="border-[var(--gold)] text-[var(--gold)]">
                  View Docs
                </Button>
              </div>
              <div className="bg-[var(--dark)] rounded-lg p-4 text-center">
                <div className="w-12 h-12 bg-gradient-to-br from-[var(--gold)]/20 to-[var(--gold-light)]/20 rounded-xl flex items-center justify-center mx-auto mb-3">
                  <Rocket className="w-6 h-6 text-[var(--gold)]" />
                </div>
                <h4 className="font-semibold text-[var(--gold)] mb-2">Postman Collection</h4>
                <p className="text-sm text-[var(--text-muted)] mb-3">Ready-to-use collection</p>
                <Button variant="outline" size="sm" className="border-[var(--gold)] text-[var(--gold)]">
                  Download
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default ApiDocumentation;

