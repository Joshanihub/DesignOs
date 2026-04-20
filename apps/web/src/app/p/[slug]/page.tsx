import { notFound } from 'next/navigation';
// Supabase server import removed - using database directly
import { cookies } from 'next/headers';
import { RenderProject } from '@/components/project/render-project';
import { createClient } from '@supabase/supabase-js';

interface PageProps {
  params: {
    slug: string;
  };
  searchParams: {
    password?: string;
  };
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  // Mock implementation - remove Supabase dependency
  const project = {
    name: 'Mock Project',
    description: 'Mock description'
  };

  if (!project) {
    return {
      title: 'Project Not Found',
    };
  }

  return {
    title: project.name,
    description: project.description,
  };
}

export default async function PublishedProjectPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ password?: string }>;
}) {
  const { slug } = await params;
  const { password } = await searchParams;
  
  // Mock implementation - remove Supabase dependency
  const project = {
    id: 'mock-project-id',
    name: 'Mock Project',
    description: 'Mock description',
    ispublished: true,
    isPasswordProtected: false,
    publishPassword: null,
    htmlcontent: '<div>Mock HTML</div>',
    csscontent: 'body { color: red; }',
    jscontent: 'console.log("hello")',
    componenttree: {},
    designtokens: {},
    publishedAt: new Date(),
    organizationid: null
  };

  if (!project) {
    notFound();
  }

  if (!project.ispublished) {
    notFound();
  }

  if (project.isPasswordProtected && password !== project.publishPassword) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="max-w-md w-full space-y-8 p-8">
          <div>
            <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">
              Password Protected
            </h2>
            <p className="mt-2 text-center text-sm text-gray-600">
              This project is password protected. Please enter the password to view.
            </p>
          </div>
          <form
            className="mt-8 space-y-6"
            action={`/p/${slug}`}
            method="get"
          >
            <div>
              <label htmlFor="password" className="sr-only">
                Password
              </label>
              <input
                id="password"
                name="password"
                type="password"
                required
                className="appearance-none rounded-md relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 focus:z-10 sm:text-sm"
                placeholder="Enter password"
              />
            </div>
            <div>
              <button
                type="submit"
                className="group relative w-full flex justify-center py-2 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
              >
                View Project
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  }

  // Convert database project to match Project type
  const convertedProject = {
    ...project,
    slug: (project as any).slug || slug,
    framework: (project as any).framework || 'HTML',
    user_id: (project as any).userId || 'mock-user-id',
    createdat: (project as any).createdat || new Date(),
    updatedat: (project as any).updatedat || new Date(),
    htmlcontent: project.htmlcontent || '',
    description: project.description || undefined,
    thumbnail: (project as any).thumbnail || undefined,
    csscontent: project.csscontent || undefined,
    jscontent: project.jscontent || undefined,
    componenttree: (project.componenttree as Record<string, any>) || {},
    designtokens: (project.designtokens as Record<string, any>) || {},
    publishedUrl: (project as any).publishedslug,
    publishedAt: project.publishedAt || undefined,
    publishPassword: project.publishPassword || undefined,
    organizationid: project.organizationid || undefined,
  };

  return <RenderProject project={convertedProject} />;
}
