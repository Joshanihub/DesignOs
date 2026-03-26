'use client';

import { useState, useEffect } from 'react';
import { Project } from '@nexaforge/types';

interface RenderProjectProps {
  project: Project;
}

export function RenderProject({ project }: RenderProjectProps) {
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  if (!isClient) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-gray-900"></div>
      </div>
    );
  }

  const createStyleElement = () => {
    if (!project.cssContent) return null;
    return (
      <style
        dangerouslySetInnerHTML={{
          __html: project.cssContent,
        }}
      />
    );
  };

  const createScriptElement = () => {
    if (!project.jsContent) return null;
    return (
      <script
        dangerouslySetInnerHTML={{
          __html: project.jsContent,
        }}
      />
    );
  };

  return (
    <div className="min-h-screen">
      {createStyleElement()}
      <div
        dangerouslySetInnerHTML={{
          __html: project.htmlContent,
        }}
      />
      {createScriptElement()}
    </div>
  );
}
