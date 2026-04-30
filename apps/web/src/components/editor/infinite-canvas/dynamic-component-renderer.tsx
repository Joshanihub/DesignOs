import React from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardContent, CardDescription, CardFooter } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';

/**
 * Component Registry
 * 
 * Maps component type strings to actual React components.
 * This is fully scalable - just add new UI components here.
 */
const registry: Record<string, React.ComponentType<any>> = {
  Button,
  Card,
  Badge,
  Input,
  Switch,
  Tabs,
};

interface DynamicComponentRendererProps {
  type: string;
  props: any;
  fallback?: React.ReactNode;
}

/**
 * DynamicComponentRenderer
 * 
 * Orchestrates the rendering of synthesized components on the infinite canvas.
 */
export const DynamicComponentRenderer: React.FC<DynamicComponentRendererProps> = ({ 
  type, 
  props,
  fallback
}) => {
  const Component = registry[type];

  if (!Component) {
    console.warn(`DynamicComponentRenderer: Unknown component type "${type}"`);
    return <>{fallback}</>;
  }

  // Handle complex sub-components (like Card or Tabs) if needed
  if (type === 'Card') {
    return (
      <Card {...props}>
        <CardHeader>
          <CardTitle>{props.title || 'Untitled Card'}</CardTitle>
          {props.description && <CardDescription>{props.description}</CardDescription>}
        </CardHeader>
        <CardContent>
          {props.content || 'No content provided.'}
        </CardContent>
        {props.footer && <CardFooter>{props.footer}</CardFooter>}
      </Card>
    );
  }

  return <Component {...props} />;
};
