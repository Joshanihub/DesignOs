// The core Universal AST Schema for DesignOS V2

export interface StyleTokens {
  colors: {
    primary: string;
    secondary: string;
    background: string;
    text: string;
    accent: string;
    [key: string]: string;
  };
  typography: {
    headingFont: string;
    bodyFont: string;
  };
}

export interface RoutingGraph {
  routes: Array<{
    path: string;
    name: string;
    rootNodeId: string; // Points to a node in the components dictionary
  }>;
  initialRoute: string;
}

export interface UniversalASTNode {
  id: string;
  type: 'element' | 'component' | 'text';
  tag?: string;                  // e.g., 'div', 'button', 'section' (if type='element')
  componentRef?: string;         // e.g., 'HeroSection' (if type='component')
  content?: string;              // Text content (if type='text')
  props: Record<string, any>;    // Standard HTML/React attributes
  className?: string;            // Tailwind utility classes
  style?: Record<string, string>;// Inline styles (avoid if possible, prefer className)
  children?: UniversalASTNode[];
}

export interface UniversalAST {
  version: "1.0";
  metadata: {
    name: string;
    description: string;
  };
  theme: StyleTokens;
  routing: RoutingGraph;
  components: Record<string, UniversalASTNode>; // Dictionary of reusable views and components
  root: UniversalASTNode; // The primary entry point node (App container)
}

// Helper types for adapter outputs
export interface TranspiledFiles {
  [filePath: string]: {
    code: string;
    isBinary?: boolean;
  };
}

export * from './react-adapter';
export * from './vue-adapter';
export * from './html-adapter';
