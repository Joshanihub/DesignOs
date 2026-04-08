'use client'

import { useState, useEffect } from 'react'
import { useSession, useUser } from '@clerk/nextjs'
import { useAuthenticatedSupabase } from '@/hooks/use-supabase'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { toast } from 'sonner'

interface Project {
  id: string
  name: string
  description?: string
  user_id: string
  created_at: string
  updated_at: string
}

/**
 * Example component demonstrating Clerk-Supabase integration
 * This component shows how to:
 * 1. Create authenticated Supabase client
 * 2. Perform CRUD operations with RLS
 * 3. Handle authentication state
 */
export function ClerkSupabaseExample() {
  const { session } = useSession()
  const { user } = useUser()
  const { client, isAuthenticated, userId } = useAuthenticatedSupabase()
  
  const [projects, setProjects] = useState<Project[]>([])
  const [loading, setLoading] = useState(true)
  const [newProjectName, setNewProjectName] = useState('')
  const [newProjectDescription, setNewProjectDescription] = useState('')

  // Load user's projects
  useEffect(() => {
    if (!isAuthenticated) {
      setLoading(false)
      return
    }

    async function loadProjects() {
      try {
        setLoading(true)
        
        if (!client) {
          throw new Error('Supabase client not available')
        }
        
        // The RLS policy will automatically filter projects to only show the current user's projects
        const { data, error } = await client
          .from('projects')
          .select('*')
          .order('created_at', { ascending: false })

        if (error) {
          console.error('Error loading projects:', error)
          toast.error('Failed to load projects')
          return
        }

        setProjects(data || [])
      } catch (error) {
        console.error('Error:', error)
        toast.error('An error occurred')
      } finally {
        setLoading(false)
      }
    }

    loadProjects()
  }, [client, isAuthenticated])

  // Create a new project
  async function createProject(e: React.FormEvent) {
    e.preventDefault()
    
    if (!newProjectName.trim()) {
      toast.error('Project name is required')
      return
    }

    try {
      const { data, error } = await client
        .from('projects')
        .insert({
          name: newProjectName.trim(),
          description: newProjectDescription.trim() || null,
          // user_id is automatically set by the database default value using auth.jwt()->>'sub'
          slug: newProjectName.toLowerCase().replace(/\s+/g, '-') + '-' + Date.now(),
        })
        .select()
        .single()

      if (error) {
        console.error('Error creating project:', error)
        toast.error('Failed to create project')
        return
      }

      setProjects([data, ...projects])
      setNewProjectName('')
      setNewProjectDescription('')
      toast.success('Project created successfully!')
    } catch (error) {
      console.error('Error:', error)
      toast.error('An error occurred')
    }
  }

  // Update a project
  async function updateProject(id: string, name: string, description?: string) {
    try {
      const { data, error } = await client
        .from('projects')
        .update({
          name,
          description: description || null,
          updated_at: new Date().toISOString(),
        })
        .eq('id', id)
        .select()
        .single()

      if (error) {
        console.error('Error updating project:', error)
        toast.error('Failed to update project')
        return
      }

      setProjects(projects.map(p => p.id === id ? data : p))
      toast.success('Project updated successfully!')
    } catch (error) {
      console.error('Error:', error)
      toast.error('An error occurred')
    }
  }

  // Delete a project
  async function deleteProject(id: string) {
    try {
      const { error } = await client
        .from('projects')
        .delete()
        .eq('id', id)

      if (error) {
        console.error('Error deleting project:', error)
        toast.error('Failed to delete project')
        return
      }

      setProjects(projects.filter(p => p.id !== id))
      toast.success('Project deleted successfully!')
    } catch (error) {
      console.error('Error:', error)
      toast.error('An error occurred')
    }
  }

  if (!isAuthenticated) {
    return (
      <Card className="w-full max-w-2xl mx-auto">
        <CardHeader>
          <CardTitle>Clerk-Supabase Integration Example</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">
            Please sign in to use this example. The integration will automatically
            filter data based on your authentication state.
          </p>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="w-full max-w-4xl mx-auto space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Clerk-Supabase Integration Example</CardTitle>
          <p className="text-sm text-muted-foreground">
            Authenticated as: {user?.primaryEmailAddress?.emailAddress}
          </p>
          <p className="text-xs text-muted-foreground">
            User ID: {userId}
          </p>
        </CardHeader>
        <CardContent>
          {/* Create Project Form */}
          <form onSubmit={createProject} className="space-y-4 mb-6">
            <div>
              <Input
                placeholder="Project name"
                value={newProjectName}
                onChange={(e) => setNewProjectName(e.target.value)}
                className="mb-2"
              />
              <Input
                placeholder="Project description (optional)"
                value={newProjectDescription}
                onChange={(e) => setNewProjectDescription(e.target.value)}
              />
            </div>
            <Button type="submit" disabled={!newProjectName.trim()}>
              Create Project
            </Button>
          </form>

          {/* Projects List */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Your Projects</h3>
            
            {loading ? (
              <p>Loading projects...</p>
            ) : projects.length === 0 ? (
              <p className="text-muted-foreground">No projects found. Create your first project above!</p>
            ) : (
              projects.map((project) => (
                <Card key={project.id} className="p-4">
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <h4 className="font-semibold">{project.name}</h4>
                      {project.description && (
                        <p className="text-sm text-muted-foreground mt-1">
                          {project.description}
                        </p>
                      )}
                      <p className="text-xs text-muted-foreground mt-2">
                        Created: {new Date(project.created_at).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          const newName = prompt('New name:', project.name)
                          if (newName && newName.trim()) {
                            updateProject(project.id, newName.trim(), project.description)
                          }
                        }}
                      >
                        Edit
                      </Button>
                      <Button
                        variant="destructive"
                        size="sm"
                        onClick={() => {
                          if (confirm('Are you sure you want to delete this project?')) {
                            deleteProject(project.id)
                          }
                        }}
                      >
                        Delete
                      </Button>
                    </div>
                  </div>
                </Card>
              ))
            )}
          </div>
        </CardContent>
      </Card>

      {/* Authentication Info */}
      <Card>
        <CardHeader>
          <CardTitle>Authentication & RLS Information</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          <p className="text-sm">
            <strong>Row Level Security (RLS)</strong> is active on all tables.
          </p>
          <p className="text-sm">
            • Users can only see and modify their own data
          </p>
          <p className="text-sm">
            • Database automatically filters results based on Clerk user ID
          </p>
          <p className="text-sm">
            • No additional filtering needed in application code
          </p>
          <p className="text-sm">
            • Published projects are publicly readable
          </p>
        </CardContent>
      </Card>
    </div>
  )
}
