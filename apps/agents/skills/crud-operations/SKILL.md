---
name: crud-operations
applies-to: all data operations in DesignOS
depends-on: api-security skill (apply that first on every route)
---

# CRUD Operations Skill

All data operations in DesignOS follow this pattern.
API routes on the server. TanStack Query on the client.
Optimistic updates for instant UI response.
Proper loading, success, and error states everywhere.

## PRISMA QUERY PATTERNS

Always use Prisma. Never raw SQL. Never string concatenation.
All queries are automatically parameterized and safe from injection.

```typescript
// CREATE - always return the created object
const project = await prisma.project.create({
  data: {
    name: data.name,
    slug: generateSlug(data.name),
    userId: dbUser.id,
    organizationId: data.organizationId ?? null,
  },
  // Select only needed fields - never fetch everything by default
  select: {
    id: true, name: true, slug: true, createdAt: true,
    user: { select: { name: true, avatar: true } },
  },
})

// READ - with cursor-based pagination (not offset)
const projects = await prisma.project.findMany({
  where: {
    userId: dbUser.id,
    deletedAt: null, // always exclude soft-deleted
    ...(cursor ? { createdAt: { lt: cursor } } : {}),
  },
  orderBy: { createdAt: "desc" },
  take: 20,
  include: { _count: { select: { versions: true } } },
})
const nextCursor = projects.length === 20 ? projects[19].createdAt : null

// UPDATE - always check ownership before updating
const updated = await prisma.project.update({
  where: { id: projectId, userId: dbUser.id }, // userId in where = ownership check
  data: { name: data.name, updatedAt: new Date() },
})

// SOFT DELETE - never hard delete user data immediately
const deleted = await prisma.project.update({
  where: { id: projectId, userId: dbUser.id },
  data: { deletedAt: new Date() },
})

// HARD DELETE - only for admin operations, or after soft-delete grace period
// Schedule a job to hard-delete projects with deletedAt > 30 days ago
```

## TANSTACK QUERY CLIENT PATTERN

Every data operation on the client uses TanStack Query.
Never use useState + useEffect for server data. Always TanStack Query.

```typescript
// lib/queries/projects.ts - all query and mutation functions here

// QUERY
export function useProjects() {
  return useInfiniteQuery({
    queryKey: ["projects"],
    queryFn: async ({ pageParam }) => {
      const res = await fetch(`/api/projects?cursor=${pageParam ?? ""}`)
      if (!res.ok) throw new Error("Failed to fetch projects")
      return res.json()
    },
    getNextPageParam: (lastPage) => lastPage.meta?.nextCursor ?? undefined,
    staleTime: 30_000, // 30 seconds before refetch
  })
}

// MUTATION with optimistic update
export function useCreateProject() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (data: CreateProjectInput) => {
      const res = await fetch("/api/projects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      })
      if (!res.ok) throw new Error((await res.json()).error)
      return res.json()
    },
    // Optimistic update - UI updates instantly before server confirms
    onMutate: async (newProject) => {
      await queryClient.cancelQueries({ queryKey: ["projects"] })
      const previous = queryClient.getQueryData(["projects"])
      queryClient.setQueryData(["projects"], (old: any) => ({
        ...old,
        pages: [{ data: [{ id: "temp", ...newProject }], ...old?.pages?.[0] }, ...old?.pages?.slice(1) ?? []],
      }))
      return { previous } // return for rollback
    },
    onError: (err, _, context) => {
      queryClient.setQueryData(["projects"], context?.previous) // rollback on error
      toast.error(err.message)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["projects"] }) // refetch real data
      toast.success("Project created")
    },
  })
}
```

## LOADING, ERROR, AND EMPTY STATES

Every data-fetching component must handle all three states.
Never render null or nothing when loading. Always show something.

```typescript
export function ProjectGrid() {
  const { data, isLoading, isError, error, fetchNextPage, hasNextPage } = useProjects()

  if (isLoading) return <ProjectGridSkeleton /> // always a skeleton, never a spinner alone

  if (isError) return (
    <ErrorState
      title="Couldn't load your projects"
      description={error.message}
      action={{ label: "Try again", onClick: () => queryClient.invalidateQueries({ queryKey: ["projects"] }) }}
    />
  )

  const projects = data.pages.flatMap(p => p.data)

  if (projects.length === 0) return (
    <EmptyState
      icon="ð"
      title="No projects yet"
      description="Start by generating your first design"
      action={{ label: "New Project", href: "/dashboard/new" }}
    />
  )

  return (
    <>
      <div className="grid grid-cols-3 gap-4">
        {projects.map(p => <ProjectCard key={p.id} project={p} />)}
      </div>
      {hasNextPage && <LoadMoreButton onClick={fetchNextPage} />}
    </>
  )
}
```

## VERSION SNAPSHOTS

Every destructive or significant change to a project creates a version snapshot.
This includes: AI generation, shuffle, manual edits saved, before restore operations.

```typescript
async function createVersionSnapshot(projectId: string, createdById: string, name = "Auto-save") {
  const project = await prisma.project.findUnique({ where: { id: projectId } })
  if (!project?.htmlContent) return // no content to snapshot

  await prisma.projectVersion.create({
    data: {
      projectId,
      versionName: name,
      htmlContent: project.htmlContent,
      componentTree: project.componentTree ?? undefined,
      designTokens: project.designTokens ?? undefined,
      designMd: project.designMd ?? undefined,
      createdById,
    },
  })
}
```

## PAGINATION RULE

Always use cursor-based pagination. Never offset pagination.
Offset pagination breaks when items are added or deleted between pages.
Cursor pagination is stable and performant on large datasets.
Page size: 20 items. Always. Pass nextCursor in meta of response.

## FORM SUBMISSION PATTERN

Every form uses React Hook Form + Zod resolver.
Never use uncontrolled inputs. Never build custom form state.

```typescript
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"

const form = useForm<CreateProjectInput>({
  resolver: zodResolver(CreateProjectSchema),
  defaultValues: { name: "", description: "" },
})

const mutation = useCreateProject()

const onSubmit = form.handleSubmit(async (data) => {
  await mutation.mutateAsync(data)
  form.reset()
})

// In JSX:
// <form onSubmit={onSubmit}>
//   <input {...form.register("name")} />
//   {form.formState.errors.name && <span>{form.formState.errors.name.message}</span>}
//   <button type="submit" disabled={mutation.isPending}>
//     {mutation.isPending ? "Creating..." : "Create Project"}
//   </button>
// </form>
```
