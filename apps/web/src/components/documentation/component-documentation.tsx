'use client'

import React, { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Input } from '@/components/ui/input'
import { 
  Palette, 
  Code, 
  Layout, 
  Zap, 
  Search,
  Copy,
  Eye,
  Download,
  BookOpen,
  Grid3X3,
  MousePointer,
  Type,
  Image,
  Box,
  Layers,
  Settings
} from 'lucide-react'

const ComponentDocumentation = () => {
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('all')

  const componentCategories = [
    { id: 'all', name: 'All Components', icon: Grid3X3 },
    { id: 'ui', name: 'UI Components', icon: Box },
    { id: 'forms', name: 'Form Components', icon: Type },
    { id: 'layout', name: 'Layout Components', icon: Layout },
    { id: 'feedback', name: 'Feedback Components', icon: Eye },
    { id: 'navigation', name: 'Navigation', icon: MousePointer },
    { id: 'overlay', name: 'Overlays', icon: Layers },
    { id: 'charts', name: 'Charts & Data', icon: Settings },
  ]

  const components = [
    {
      name: 'Button',
      category: 'ui',
      description: 'Versatile button component with multiple variants and sizes',
      props: [
        { name: 'variant', type: 'string', default: 'default', description: 'Button style variant' },
        { name: 'size', type: 'string', default: 'default', description: 'Button size' },
        { name: 'disabled', type: 'boolean', default: 'false', description: 'Disable the button' },
        { name: 'loading', type: 'boolean', default: 'false', description: 'Show loading state' },
      ],
      example: `<Button variant="default" size="lg">
  Click me
</Button>`,
      usage: 'Primary action buttons, form submissions, navigation triggers'
    },
    {
      name: 'Card',
      category: 'layout',
      description: 'Flexible card container for grouping related content',
      props: [
        { name: 'className', type: 'string', default: '', description: 'Additional CSS classes' },
        { name: 'hover', type: 'boolean', default: 'false', description: 'Enable hover effects' },
      ],
      example: `<Card className="w-full max-w-md">
  <CardHeader>
    <CardTitle>Card Title</CardTitle>
    <CardDescription>Card description</CardDescription>
  </CardHeader>
  <CardContent>
    Card content goes here
  </CardContent>
</Card>`,
      usage: 'Content grouping, dashboards, feature highlights'
    },
    {
      name: 'Input',
      category: 'forms',
      description: 'Customizable input field with validation support',
      props: [
        { name: 'type', type: 'string', default: 'text', description: 'Input type' },
        { name: 'placeholder', type: 'string', default: '', description: 'Placeholder text' },
        { name: 'disabled', type: 'boolean', default: 'false', description: 'Disable input' },
        { name: 'error', type: 'boolean', default: 'false', description: 'Show error state' },
      ],
      example: `<Input 
  type="email" 
  placeholder="Enter your email"
  error={hasError}
/>`,
      usage: 'Form inputs, search fields, user data entry'
    },
    {
      name: 'Badge',
      category: 'ui',
      description: 'Small status indicators and labels',
      props: [
        { name: 'variant', type: 'string', default: 'default', description: 'Badge style' },
        { name: 'className', type: 'string', default: '', description: 'Additional classes' },
      ],
      example: `<Badge variant="secondary">New</Badge>
<Badge variant="destructive">Error</Badge>`,
      usage: 'Status indicators, tags, notifications'
    },
    {
      name: 'Tabs',
      category: 'navigation',
      description: 'Tabbed navigation component with smooth transitions',
      props: [
        { name: 'defaultValue', type: 'string', default: '', description: 'Default active tab' },
        { name: 'orientation', type: 'string', default: 'horizontal', description: 'Tab orientation' },
      ],
      example: `<Tabs defaultValue="account">
  <TabsList>
    <TabsTrigger value="account">Account</TabsTrigger>
    <TabsTrigger value="settings">Settings</TabsTrigger>
  </TabsList>
  <TabsContent value="account">Account content</TabsContent>
</Tabs>`,
      usage: 'Settings panels, content switching, navigation'
    },
    {
      name: 'Skeleton',
      category: 'feedback',
      description: 'Loading placeholder components for better UX',
      props: [
        { name: 'className', type: 'string', default: '', description: 'Custom styles' },
        { name: 'lines', type: 'number', default: '3', description: 'Number of skeleton lines' },
      ],
      example: `<Skeleton className="h-4 w-[250px]" />
<Skeleton className="h-4 w-[200px]" />`,
      usage: 'Loading states, content placeholders, progressive loading'
    },
  ]

  const designTokens = [
    {
      category: 'Colors',
      items: [
        { name: '--gold', value: '#FFD700', description: 'Primary brand color' },
        { name: '--gold-light', value: '#FFED4E', description: 'Light gold variant' },
        { name: '--dark', value: '#0A0A0A', description: 'Primary dark background' },
        { name: '--dark2', value: '#1A1A1A', description: 'Secondary dark background' },
        { name: '--text', value: '#FFFFFF', description: 'Primary text color' },
        { name: '--text-muted', value: '#A0A0A0', description: 'Muted text color' },
      ]
    },
    {
      category: 'Typography',
      items: [
        { name: '--font-primary', value: 'Inter, sans-serif', description: 'Primary font family' },
        { name: '--font-mono', value: 'JetBrains Mono, monospace', description: 'Monospace font' },
        { name: '--text-xs', value: '0.75rem', description: 'Extra small text' },
        { name: '--text-sm', value: '0.875rem', description: 'Small text' },
        { name: '--text-base', value: '1rem', description: 'Base text size' },
        { name: '--text-lg', value: '1.125rem', description: 'Large text' },
        { name: '--text-xl', value: '1.25rem', description: 'Extra large text' },
      ]
    },
    {
      category: 'Spacing',
      items: [
        { name: '--space-1', value: '0.25rem', description: '4px spacing' },
        { name: '--space-2', value: '0.5rem', description: '8px spacing' },
        { name: '--space-4', value: '1rem', description: '16px spacing' },
        { name: '--space-8', value: '2rem', description: '32px spacing' },
        { name: '--space-16', value: '4rem', description: '64px spacing' },
      ]
    },
    {
      category: 'Border Radius',
      items: [
        { name: '--radius-sm', value: '0.125rem', description: 'Small radius (2px)' },
        { name: '--radius-md', value: '0.375rem', description: 'Medium radius (6px)' },
        { name: '--radius-lg', value: '0.5rem', description: 'Large radius (8px)' },
        { name: '--radius-xl', value: '0.75rem', description: 'Extra large radius (12px)' },
      ]
    }
  ]

  const filteredComponents = components.filter(component => {
    const matchesSearch = component.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         component.description.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesCategory = selectedCategory === 'all' || component.category === selectedCategory
    return matchesSearch && matchesCategory
  })

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text)
  }

  return (
    <div className="min-h-screen bg-[var(--dark)] text-[var(--text)]">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="flex items-center justify-center mb-4">
            <div className="w-16 h-16 bg-gradient-to-br from-[var(--gold)] to-[var(--gold-light)] rounded-2xl flex items-center justify-center mr-4">
              <BookOpen className="w-8 h-8 text-[var(--dark)]" />
            </div>
            <h1 className="text-4xl font-bold text-[var(--gold)]">Component Library</h1>
          </div>
          <p className="text-xl text-[var(--text-muted)] max-w-3xl mx-auto">
            Complete documentation for DesignOS UI components. Build consistent, beautiful interfaces with our component system.
          </p>
        </div>

        {/* Search and Filter */}
        <div className="flex flex-col md:flex-row gap-4 mb-8">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-[var(--text-muted)] w-4 h-4" />
            <Input
              placeholder="Search components..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 bg-[var(--dark2)] border-[var(--gold)]/20 text-[var(--text)]"
            />
          </div>
          <div className="flex gap-2 flex-wrap">
            {componentCategories.map((category) => (
              <Button
                key={category.id}
                variant={selectedCategory === category.id ? "default" : "outline"}
                size="sm"
                onClick={() => setSelectedCategory(category.id)}
                className={selectedCategory === category.id ? 
                  "bg-[var(--gold)] text-[var(--dark)]" : 
                  "border-[var(--gold)]/20 text-[var(--text)]"
                }
              >
                <category.icon className="w-4 h-4 mr-2" />
                {category.name}
              </Button>
            ))}
          </div>
        </div>

        {/* Components Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-12">
          {filteredComponents.map((component) => (
            <Card key={component.name} className="bg-[var(--dark2)] border-[var(--gold)]/20">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-[var(--gold)]">{component.name}</CardTitle>
                  <Badge variant="secondary" className="bg-[var(--gold)]/20 text-[var(--gold)]">
                    {component.category}
                  </Badge>
                </div>
                <CardDescription className="text-[var(--text-muted)]">
                  {component.description}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Tabs defaultValue="preview" className="w-full">
                  <TabsList className="bg-[var(--dark)] border-[var(--gold)]/20">
                    <TabsTrigger value="preview" className="data-[state=active]:bg-[var(--gold)] data-[state=active]:text-[var(--dark)]">
                      <Eye className="w-4 h-4 mr-2" />
                      Preview
                    </TabsTrigger>
                    <TabsTrigger value="code" className="data-[state=active]:bg-[var(--gold)] data-[state=active]:text-[var(--dark)]">
                      <Code className="w-4 h-4 mr-2" />
                      Code
                    </TabsTrigger>
                    <TabsTrigger value="props" className="data-[state=active]:bg-[var(--gold)] data-[state=active]:text-[var(--dark)]">
                      <Settings className="w-4 h-4 mr-2" />
                      Props
                    </TabsTrigger>
                  </TabsList>
                  
                  <TabsContent value="preview" className="mt-4">
                    <div className="bg-[var(--dark)] rounded-lg p-6 min-h-[100px] flex items-center justify-center">
                      <div dangerouslySetInnerHTML={{ __html: component.example }} />
                    </div>
                  </TabsContent>
                  
                  <TabsContent value="code" className="mt-4">
                    <div className="relative">
                      <pre className="bg-[var(--dark)] p-4 rounded-lg overflow-x-auto">
                        <code className="text-[var(--text)] text-sm">{component.example}</code>
                      </pre>
                      <Button
                        size="sm"
                        variant="outline"
                        className="absolute top-2 right-2 border-[var(--gold)]/20 text-[var(--gold)]"
                        onClick={() => copyToClipboard(component.example)}
                      >
                        <Copy className="w-4 h-4" />
                      </Button>
                    </div>
                  </TabsContent>
                  
                  <TabsContent value="props" className="mt-4">
                    <div className="space-y-3">
                      {component.props.map((prop) => (
                        <div key={prop.name} className="flex items-center justify-between p-3 bg-[var(--dark)] rounded-lg">
                          <div>
                            <span className="font-mono text-[var(--gold)]">{prop.name}</span>
                            <span className="text-[var(--text-muted)] ml-2 text-sm">({prop.type})</span>
                          </div>
                          <div className="text-right">
                            <div className="text-sm text-[var(--text-muted)]">Default: {prop.default}</div>
                            <div className="text-xs text-[var(--text-muted)]">{prop.description}</div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </TabsContent>
                </Tabs>
                
                <div className="mt-4 p-3 bg-[var(--dark)] rounded-lg">
                  <p className="text-sm text-[var(--text-muted)]">
                    <strong>Usage:</strong> {component.usage}
                  </p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Design Tokens */}
        <div className="mb-12">
          <h2 className="text-2xl font-bold text-[var(--gold)] mb-6">Design Tokens</h2>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {designTokens.map((token) => (
              <Card key={token.category} className="bg-[var(--dark2)] border-[var(--gold)]/20">
                <CardHeader>
                  <CardTitle className="text-[var(--gold)]">{token.category}</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {token.items.map((item) => (
                      <div key={item.name} className="flex items-center justify-between p-3 bg-[var(--dark)] rounded-lg">
                        <div>
                          <span className="font-mono text-[var(--gold)]">{item.name}</span>
                          <span className="text-[var(--text)] ml-2">{item.value}</span>
                        </div>
                        <span className="text-sm text-[var(--text-muted)]">{item.description}</span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* Quick Start Guide */}
        <Card className="bg-[var(--dark2)] border-[var(--gold)]/20">
          <CardHeader>
            <CardTitle className="text-[var(--gold)]">Quick Start Guide</CardTitle>
            <CardDescription className="text-[var(--text-muted)]">
              Get started with DesignOS components in minutes
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h4 className="font-semibold text-[var(--gold)] mb-3">Installation</h4>
                <pre className="bg-[var(--dark)] p-4 rounded-lg overflow-x-auto">
                  <code className="text-[var(--text)] text-sm">{`npm install @designos/ui
# or
yarn add @designos/ui`}</code>
                </pre>
              </div>
              <div>
                <h4 className="font-semibold text-[var(--gold)] mb-3">Import Components</h4>
                <pre className="bg-[var(--dark)] p-4 rounded-lg overflow-x-auto">
                  <code className="text-[var(--text)] text-sm">{`import { Button, Card, Input } 
from '@designos/ui'`}</code>
                </pre>
              </div>
            </div>
            
            <div className="mt-6">
              <h4 className="font-semibold text-[var(--gold)] mb-3">Basic Usage</h4>
              <pre className="bg-[var(--dark)] p-4 rounded-lg overflow-x-auto">
                <code className="text-[var(--text)] text-sm">{`export default function MyComponent() {
  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>Welcome</CardTitle>
      </CardHeader>
      <CardContent>
        <Input placeholder="Enter your name" />
        <Button className="mt-4 w-full">
          Get Started
        </Button>
      </CardContent>
    </Card>
  )
}`}</code>
              </pre>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

export default ComponentDocumentation

