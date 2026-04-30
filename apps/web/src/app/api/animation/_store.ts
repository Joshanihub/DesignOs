export interface AnimationVersion {
  id: string;
  projectId: string;
  name: string;
  note?: string;
  createdAt: string;
  snapshot: any;
}

export interface FrameComment {
  id: string;
  projectId: string;
  frame: number;
  x?: number;
  y?: number;
  message: string;
  createdAt: string;
}

const g = globalThis as unknown as {
  __designosAnimationProjects?: Map<string, any>;
  __designosAnimationVersions?: Map<string, AnimationVersion[]>;
  __designosAnimationComments?: Map<string, FrameComment[]>;
};

if (!g.__designosAnimationProjects) g.__designosAnimationProjects = new Map();
if (!g.__designosAnimationVersions) g.__designosAnimationVersions = new Map();
if (!g.__designosAnimationComments) g.__designosAnimationComments = new Map();

export const animationProjects = g.__designosAnimationProjects;
export const animationVersions = g.__designosAnimationVersions;
export const animationComments = g.__designosAnimationComments;

export function getProject(projectId: string) {
  return animationProjects.get(projectId);
}

export function saveProject(project: any) {
  const id = project?.id || `project-${Date.now()}`;
  const normalized = {
    ...project,
    id,
    updatedAt: new Date().toISOString(),
  };
  animationProjects.set(id, normalized);
  return normalized;
}

export function createVersion(projectId: string, snapshot: any, note?: string) {
  const versions = animationVersions.get(projectId) || [];
  const version: AnimationVersion = {
    id: `ver-${Date.now()}-${Math.round(Math.random() * 1000)}`,
    projectId,
    name: `Version ${versions.length + 1}`,
    note,
    createdAt: new Date().toISOString(),
    snapshot,
  };
  versions.unshift(version);
  animationVersions.set(projectId, versions);
  return version;
}

export function addComment(comment: Omit<FrameComment, 'id' | 'createdAt'>) {
  const comments = animationComments.get(comment.projectId) || [];
  const created: FrameComment = {
    ...comment,
    id: `c-${Date.now()}-${Math.round(Math.random() * 1000)}`,
    createdAt: new Date().toISOString(),
  };
  comments.push(created);
  animationComments.set(comment.projectId, comments);
  return created;
}
