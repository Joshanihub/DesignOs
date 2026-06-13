import React from 'react';
import { Sandpack, SandpackProvider, SandpackPreview } from '@codesandbox/sandpack-react';
import { TranspiledFiles } from '../adapters';

interface PreviewSandboxProps {
  files: TranspiledFiles;
  template?: 'react' | 'vue' | 'vanilla';
}

/**
 * Converts transpiled files to a Sandpack-compatible format.
 * Sandpack's "react" template works best for our use-case.
 * For vanilla HTML, we wrap the generated HTML in a React shell that mounts it via dangerouslySetInnerHTML.
 * For Vue, we use the Sandpack vue template.
 */
function prepareForSandpack(
  files: TranspiledFiles,
  template: 'react' | 'vue' | 'vanilla'
): {
  resolvedTemplate: 'react' | 'vue' | 'static';
  sandpackFiles: Record<string, string>;
  dependencies: Record<string, string>;
} {
  const dependencies: Record<string, string> = {};

  if (template === 'vue') {
    const sandpackFiles: Record<string, string> = {};
    Object.entries(files).forEach(([path, file]) => {
      sandpackFiles[path] = file.code;
    });
    return { resolvedTemplate: 'vue', sandpackFiles, dependencies };
  }

  if (template === 'vanilla') {
    // Wrap raw HTML in a React shell
    const htmlCode = files['/index.html']?.code || '<p>No HTML generated</p>';
    const escapedHtml = JSON.stringify(htmlCode);
    const wrapperApp = `
import React from 'react';

const html = ${escapedHtml};

export default function App() {
  return (
    <div
      style={{ width: '100%', height: '100%', overflow: 'auto' }}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
`;
    return {
      resolvedTemplate: 'react',
      sandpackFiles: { '/App.tsx': wrapperApp },
      dependencies: { react: '^18.0.0', 'react-dom': '^18.0.0' },
    };
  }

  // React template
  const sandpackFiles: Record<string, string> = {};
  Object.entries(files).forEach(([path, file]) => {
    // Skip @tailwind directives from CSS – Sandpack doesn't have a Tailwind PostCSS pipeline
    // Instead, inject the Tailwind CDN via the index.html customization
    if (path.endsWith('.css')) {
      // Strip @tailwind directives, keep CSS variable definitions
      const cleanedCss = file.code
        .replace(/@tailwind\s+\w+;/g, '')
        .trim();
      sandpackFiles[path] = cleanedCss;
    } else {
      sandpackFiles[path] = file.code;
    }
  });

  return {
    resolvedTemplate: 'react',
    sandpackFiles,
    dependencies: {
      react: '^18.0.0',
      'react-dom': '^18.0.0',
      'lucide-react': 'latest',
    },
  };
}

export function PreviewSandbox({ files, template = 'react' }: PreviewSandboxProps) {
  const { resolvedTemplate, sandpackFiles, dependencies } = prepareForSandpack(files, template);

  // Inject Tailwind CDN via a custom HTML template for the react sandpack
  const customHtml = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>DesignOS Preview</title>
  <script src="https://cdn.tailwindcss.com"></script>
  <style>
    * { box-sizing: border-box; }
    html, body, #root { height: 100%; margin: 0; }
  </style>
</head>
<body>
  <div id="root"></div>
</body>
</html>`;

  return (
    <div className="w-full h-full relative pointer-events-auto">
      <SandpackProvider
        template={resolvedTemplate as any}
        files={{
          ...sandpackFiles,
          '/public/index.html': customHtml,
        }}
        theme="dark"
        customSetup={{ dependencies }}
        options={{ externalResources: ['https://cdn.tailwindcss.com'] }}
      >
        <SandpackPreview
          showNavigator={false}
          showOpenInCodeSandbox={false}
          style={{ width: '100%', height: '100%' }}
        />
      </SandpackProvider>

      {/* Interaction Overlay – positioned absolutely for future element-selection UX */}
      <div
        className="absolute inset-0 z-50 pointer-events-none"
        id="sandbox-interaction-overlay"
      />
    </div>
  );
}
