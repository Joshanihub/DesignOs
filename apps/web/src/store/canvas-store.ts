import { create } from 'zustand';
import { produce } from 'immer';
import { calculateAutoLayout } from '@/lib/auto-layout';

export type ElementType = 'frame' | 'section' | 'group' | 'rectangle' | 'ellipse' | 'text' | 'path' | 'image' | 'component' | 'instance' | 'slice';

export type BlendMode = 'normal' | 'multiply' | 'screen' | 'overlay' | 'darken' | 'lighten' | 'color-dodge' | 'color-burn' | 'hard-light' | 'soft-light' | 'difference' | 'exclusion' | 'hue' | 'saturation' | 'color' | 'luminosity';

export interface ColorStop {
  color: string;
  position: number;
}

export interface Fill {
  id: string;
  type: 'solid' | 'linear' | 'radial' | 'angular' | 'diamond' | 'image' | 'pattern';
  color?: string; // For solid
  gradientStops?: ColorStop[]; // For gradients
  gradientTransform?: any; 
  opacity: number;
  blendMode: BlendMode;
  visible: boolean;
}

export interface Stroke {
  id: string;
  type: 'solid' | 'linear' | 'radial' | 'angular' | 'diamond' | 'image';
  color?: string;
  gradientStops?: ColorStop[];
  width: number;
  align: 'inside' | 'center' | 'outside';
  cap: 'none' | 'round' | 'square' | 'arrow';
  join: 'miter' | 'round' | 'bevel';
  dashPattern?: number[];
  opacity: number;
  blendMode: BlendMode;
  visible: boolean;
}

export interface Effect {
  id: string;
  type: 'dropShadow' | 'innerShadow' | 'layerBlur' | 'backgroundBlur';
  radius: number;
  offset?: { x: number; y: number };
  spread?: number;
  color?: string;
  blendMode: BlendMode;
  visible: boolean;
}

export interface LayoutGrid {
  id: string;
  pattern: 'columns' | 'rows' | 'grid';
  alignment: 'min' | 'max' | 'center' | 'stretch';
  gutterSize: number;
  count: number; // 0 for infinite/auto
  offset: number;
  color: string;
  visible: boolean;
}

export interface Comment {
  id: string;
  authorId: string;
  authorName: string;
  text: string;
  x: number;
  y: number;
  timestamp: number;
  resolved: boolean;
  replies: Omit<Comment, 'x' | 'y' | 'replies'>[];
}

export interface Interaction {
  id: string;
  trigger: 'onClick' | 'onHover' | 'onDrag' | 'afterDelay' | 'onKeyPress';
  action: 'navigate' | 'openOverlay' | 'swapOverlay' | 'closeOverlay' | 'back' | 'scroll' | 'url';
  destinationId?: string;
  url?: string;
  transition: 'instant' | 'dissolve' | 'smartAnimate' | 'moveIn' | 'moveOut' | 'push' | 'slideIn' | 'slideOut';
  direction?: 'left' | 'right' | 'top' | 'bottom';
  duration: number;
  easing: 'linear' | 'easeIn' | 'easeOut' | 'easeInOut' | 'bouncy' | 'custom';
  easingCurve?: { x1: number, y1: number, x2: number, y2: number } | { stiffness: number, damping: number };
  condition?: { variable: string, operator: '==' | '!=' | '>' | '<', value: any };
}

export interface BaseNode {
  id: string;
  name: string;
  type: ElementType;
  x: number;
  y: number;
  width: number;
  height: number;
  rotation: number;
  opacity: number;
  blendMode: BlendMode;
  visible: boolean;
  locked: boolean;
  isMask?: boolean;
  exportSettings?: any[];
  fills: Fill[];
  strokes: Stroke[];
  effects: Effect[];
  parentId: string | 'root';
  masterComponentId?: string; // For nodes that are part of an instance
  interactions: Interaction[];
  localVariables?: Record<string, any>;
  layoutPositioning?: 'auto' | 'absolute';
  componentPropertyReferences?: Record<string, string>; // Maps property name -> internal attribute (e.g. "Label" -> "characters")
  constraints?: {
    horizontal: 'MIN' | 'MAX' | 'CENTER' | 'STRETCH' | 'SCALE';
    vertical: 'MIN' | 'MAX' | 'CENTER' | 'STRETCH' | 'SCALE';
  };
}

export interface FrameNode extends BaseNode {
  type: 'frame' | 'component' | 'instance';
  children: string[]; // IDs of child nodes
  clipsContent: boolean;
  cornerRadius: number | { tl: number, tr: number, bl: number, br: number };
  layoutMode?: 'none' | 'horizontal' | 'vertical';
  primaryAxisSizingMode?: 'fixed' | 'auto';
  counterAxisSizingMode?: 'fixed' | 'auto';
  primaryAxisAlignItems?: 'min' | 'max' | 'center' | 'space-between';
  counterAxisAlignItems?: 'min' | 'max' | 'center';
  paddingTop?: number;
  paddingRight?: number;
  paddingBottom?: number;
  paddingLeft?: number;
  itemSpacing?: number;
  layoutGrids?: LayoutGrid[];
  mainComponentId?: string; // For instances to point to their main component
  layoutWrap?: 'no-wrap' | 'wrap';
  minWidth?: number;
  maxWidth?: number;
  minHeight?: number;
  maxHeight?: number;
  componentProperties?: Record<string, {
    type: 'TEXT' | 'BOOLEAN' | 'INSTANCE_SWAP' | 'VARIANT';
    defaultValue: any;
    options?: any[]; // For variant properties
  }>;
  propertyOverrides?: Record<string, any>; // For instances
}

export interface GroupNode extends BaseNode {
  type: 'group';
  children: string[];
}

export interface SectionNode extends BaseNode {
  type: 'section';
  children: string[];
  color: string;
}

export interface PathPoint {
  x: number;
  y: number;
  handleIn?: { x: number; y: number };
  handleOut?: { x: number; y: number };
  type: 'corner' | 'smooth' | 'asymmetric' | 'disconnected';
}

export interface VectorNode extends BaseNode {
  type: 'rectangle' | 'ellipse' | 'path';
  cornerRadius?: number | { tl: number, tr: number, bl: number, br: number };
  // Path data for custom SVGs
  data?: string; 
  // Anchor points for node editing
  points?: PathPoint[];
  closed?: boolean;
}

export interface TextNode extends BaseNode {
  type: 'text';
  characters: string;
  fontFamily: string;
  fontSize: number;
  fontWeight: number | string;
  lineHeight: number | string | { value: number, unit: 'PIXELS' | 'PERCENT' };
  letterSpacing: number | { value: number, unit: 'PIXELS' | 'PERCENT' };
  textAlignHorizontal: 'left' | 'center' | 'right' | 'justified';
  textAlignVertical: 'top' | 'center' | 'bottom';
  textDecoration: 'none' | 'underline' | 'strikethrough';
  textAutoResize: 'none' | 'width-and-height' | 'height';
}

export interface ImageNode extends BaseNode {
  type: 'image';
  src: string;
  hash?: string;
  crop?: { x: number, y: number, width: number, height: number };
}

export interface SliceNode extends BaseNode {
  type: 'slice';
}

export type CanvasNode = FrameNode | GroupNode | SectionNode | VectorNode | TextNode | ImageNode | SliceNode;

export interface Viewport {
  x: number;
  y: number;
  scale: number;
}

export interface SelectionState {
  selectedIds: string[];
  hoveredId: string | null;
}

export interface Page {
  id: string;
  name: string;
  nodes: Record<string, CanvasNode>;
  rootChildren: string[];
}

export interface UserPresence {
  id: string;
  name: string;
  color: string;
  cursor: { x: number, y: number };
  cursorChat?: string;
  lastActive: number;
}

interface CanvasState {
  projectId: string | null;
  projectName: string;
  variables: Record<string, any>;
  pages: Record<string, Page>;
  currentPageId: string;
  viewport: Viewport;
  selection: SelectionState;
  others: Record<string, UserPresence>;
  comments: Comment[];
  myId: string;
  activeTool: 'move' | 'scale' | 'frame' | 'section' | 'slice' | 'rectangle' | 'ellipse' | 'polygon' | 'line' | 'arrow' | 'pen' | 'pencil' | 'text' | 'hand' | 'comment' | 'eyedropper';
  isPanning: boolean;
  nodeEditMode: boolean; // Is the node editor active?
  editingNodeId: string | null;
  selectedPointIndices: number[];
  
  // History
  past: Partial<CanvasState>[];
  future: Partial<CanvasState>[];
  
  // Actions
  addNode: (node: CanvasNode, parentId?: string) => void;
  removeNodes: (ids: string[]) => void;
  updateNode: (id: string, updates: Partial<CanvasNode>) => void;
  updateNodes: (ids: string[], updates: Partial<CanvasNode>) => void;
  setSelection: (ids: string[]) => void;
  setHovered: (id: string | null) => void;
  setViewport: (viewport: Partial<Viewport>) => void;
  setActiveTool: (tool: CanvasState['activeTool']) => void;
  setIsPanning: (isPanning: boolean) => void;
  reorderNode: (id: string, index: number) => void;
  setNodeEditMode: (active: boolean, nodeId?: string | null) => void;
  setSelectedPoints: (indices: number[]) => void;
  createComponent: (id: string) => void;
  createInstance: (componentId: string, x: number, y: number) => void;
  addPage: (name: string) => void;
  switchPage: (id: string) => void;
  renamePage: (id: string, name: string) => void;
  deletePage: (id: string) => void;
  setProjectName: (name: string) => void;
  setVariable: (name: string, value: any) => void;
  updateCursor: (x: number, y: number) => void;
  updateCursorChat: (text: string) => void;
  saveProject: () => Promise<void>;
  loadProject: (id: string) => Promise<void>;
  addComment: (text: string, x: number, y: number) => void;
  resolveComment: (id: string) => void;
  logActivity: (action: string, details?: any) => Promise<void>;
  undo: () => void;
  redo: () => void;
}

export const useCanvasStore = create<CanvasState>((set, get) => ({
  projectId: null,
  projectName: 'Untitled Project',
  variables: {},
  pages: {
    'page-1': { id: 'page-1', name: 'Page 1', nodes: {}, rootChildren: [] }
  },
  currentPageId: 'page-1',
  viewport: { x: 0, y: 0, scale: 1 },
  selection: { selectedIds: [], hoveredId: null },
  others: {},
  comments: [],
  myId: `user-${Math.random().toString(36).substr(2, 5)}`,
  activeTool: 'move',
  isPanning: false,
  nodeEditMode: false,
  editingNodeId: null,
  selectedPointIndices: [],
  past: [],
  future: [],

  addNode: (node, parentId = 'root') => {
    set(produce((state: CanvasState) => {
      const page = state.pages[state.currentPageId];
      state.past.push({ pages: JSON.parse(JSON.stringify(state.pages)) });
      state.future = [];
      
      page.nodes[node.id] = node;
      node.parentId = parentId;
      
      if (parentId === 'root') {
        page.rootChildren.push(node.id);
      } else {
        const parent = page.nodes[parentId];
        if (parent && 'children' in parent) {
          parent.children.push(node.id);
        }
      }
      const updatedLayouts = calculateAutoLayout(page.nodes as any, page.rootChildren);
      Object.assign(page.nodes, updatedLayouts);
    }));
    get().logActivity('ADD_NODE', { type: node.type, id: node.id });
    get().saveProject();
  },

  removeNodes: (ids) => {
    set(produce((state: CanvasState) => {
      const page = state.pages[state.currentPageId];
      state.past.push({ pages: JSON.parse(JSON.stringify(state.pages)) });
      state.future = [];
      ids.forEach(id => {
        const node = page.nodes[id];
        if (!node) return;
        
        if (node.parentId === 'root') {
          page.rootChildren = page.rootChildren.filter(childId => childId !== id);
        } else {
          const parent = page.nodes[node.parentId];
          if (parent && 'children' in parent) {
            parent.children = parent.children.filter(childId => childId !== id);
          }
        }
        
        const deleteRecursive = (nodeId: string) => {
          const n = page.nodes[nodeId];
          if (n && 'children' in n) {
            n.children.forEach(deleteRecursive);
          }
          delete page.nodes[nodeId];
        };
        
        deleteRecursive(id);
        state.selection.selectedIds = state.selection.selectedIds.filter(selectedId => selectedId !== id);
      });
      const updatedLayouts = calculateAutoLayout(page.nodes as any, page.rootChildren);
      Object.assign(page.nodes, updatedLayouts);
    }));
    get().logActivity('DELETE_NODES', { count: ids.length });
    get().saveProject();
  },

  updateNode: (id, updates) => {
    set(produce((state: CanvasState) => {
      const page = state.pages[state.currentPageId];
      const node = page.nodes[id];
      if (node) {
        Object.assign(node, updates);
        
        if (node.type === 'component') {
          const instances = Object.values(page.nodes).filter(
            n => n.type === 'instance' && (n as any).mainComponentId === id
          );
          instances.forEach(instance => {
            const { x, y, parentId, ...visualUpdates } = updates;
            Object.assign(instance, visualUpdates);
          });
        }

        const updatedLayouts = calculateAutoLayout(page.nodes as any, page.rootChildren);
        Object.assign(page.nodes, updatedLayouts);
      }
    }));
    get().saveProject();
  },
  
  updateNodes: (ids, updates) => {
    set(produce((state: CanvasState) => {
      const page = state.pages[state.currentPageId];
      ids.forEach(id => {
        const node = page.nodes[id];
        if (node) {
          Object.assign(node, updates);
          if (node.type === 'component') {
            const instances = Object.values(page.nodes).filter(
              n => n.type === 'instance' && (n as any).mainComponentId === id
            );
            instances.forEach(instance => {
              const { x, y, parentId, ...visualUpdates } = updates;
              Object.assign(instance, visualUpdates);
            });
          }
        }
      });
      const updatedLayouts = calculateAutoLayout(page.nodes as any, page.rootChildren);
      Object.assign(page.nodes, updatedLayouts);
    }));
    get().saveProject();
  },

  createComponent: (id) => {
    set(produce((state: CanvasState) => {
      const page = state.pages[state.currentPageId];
      const node = page.nodes[id];
      if (node && (node.type === 'frame' || node.type === 'group' || node.type === 'rectangle' || node.type === 'ellipse')) {
        node.type = 'component';
        if (!('children' in node)) {
          (node as any).children = [];
        }
      }
    }));
    get().logActivity('CREATE_COMPONENT', { id });
    get().saveProject();
  },

  createInstance: (componentId, x, y) => {
    set(produce((state: CanvasState) => {
      const page = state.pages[state.currentPageId];
      const component = page.nodes[componentId] as FrameNode;
      if (!component || component.type !== 'component') return;

      state.past.push({ pages: JSON.parse(JSON.stringify(state.pages)) });
      state.future = [];

      const instanceId = `instance-${Date.now()}`;
      const cloneNode = (nodeId: string, newParentId: string): string => {
        const original = page.nodes[nodeId];
        const newId = `node-${Math.random().toString(36).substr(2, 9)}`;
        const clone = JSON.parse(JSON.stringify(original));
        clone.id = newId;
        clone.parentId = newParentId;
        clone.masterComponentId = nodeId;
        page.nodes[newId] = clone;
        
        if ('children' in clone) {
          clone.children = (original as any).children.map((cId: string) => cloneNode(cId, newId));
        }
        return newId;
      };

      const instance: FrameNode = JSON.parse(JSON.stringify(component));
      instance.id = instanceId;
      instance.type = 'instance';
      instance.mainComponentId = componentId;
      instance.x = x;
      instance.y = y;
      instance.parentId = 'root';
      
      if ('children' in instance) {
        instance.children = component.children.map(cId => cloneNode(cId, instanceId));
      }

      page.nodes[instanceId] = instance;
      page.rootChildren.push(instanceId);

      const updatedLayouts = calculateAutoLayout(page.nodes as any, page.rootChildren);
      Object.assign(page.nodes, updatedLayouts);
      
      // Log activity inside the produce function scope
      get().logActivity('CREATE_INSTANCE', { componentId, id: instanceId });
    }));
    get().saveProject();
  },

  setSelection: (ids) => set(produce((state: CanvasState) => {
    state.selection.selectedIds = ids;
  })),

  setHovered: (id) => set(produce((state: CanvasState) => {
    state.selection.hoveredId = id;
  })),

  setViewport: (viewportUpdates) => set(produce((state: CanvasState) => {
    Object.assign(state.viewport, viewportUpdates);
  })),

  setActiveTool: (tool) => set(produce((state: CanvasState) => {
    state.activeTool = tool;
  })),

  setIsPanning: (isPanning) => set(produce((state: CanvasState) => {
    state.isPanning = isPanning;
  })),

  setNodeEditMode: (active, nodeId = null) => set(produce((state: CanvasState) => {
    state.nodeEditMode = active;
    state.editingNodeId = nodeId;
    state.selectedPointIndices = [];
  })),

  setSelectedPoints: (indices) => set(produce((state: CanvasState) => {
    state.selectedPointIndices = indices;
  })),

  reorderNode: (id, newIndex) => {
    set(produce((state: CanvasState) => {
      const page = state.pages[state.currentPageId];
      const node = page.nodes[id];
      if (!node) return;
      
      let arr = node.parentId === 'root' ? page.rootChildren : (page.nodes[node.parentId] as any)?.children;
      if (!arr) return;
      
      const oldIndex = arr.indexOf(id);
      if (oldIndex > -1) {
        arr.splice(oldIndex, 1);
        arr.splice(newIndex, 0, id);
      }
    }));
    get().logActivity('REORDER_NODE', { id, newIndex });
    get().saveProject();
  },

  addPage: (name) => {
    set(produce((state: CanvasState) => {
      const id = `page-${Date.now()}`;
      state.pages[id] = { id, name, nodes: {}, rootChildren: [] };
      state.currentPageId = id;
    }));
    get().logActivity('ADD_PAGE', { name });
    get().saveProject();
  },

  switchPage: (id) => set(produce((state: CanvasState) => {
    if (state.pages[id]) {
      state.currentPageId = id;
      state.selection.selectedIds = [];
    }
  })),

  renamePage: (id, name) => {
    set(produce((state: CanvasState) => {
      if (state.pages[id]) {
        state.pages[id].name = name;
      }
    }));
    get().logActivity('RENAME_PAGE', { id, name });
    get().saveProject();
  },

  deletePage: (id) => {
    set(produce((state: CanvasState) => {
      if (Object.keys(state.pages).length > 1) {
        delete state.pages[id];
        if (state.currentPageId === id) {
          state.currentPageId = Object.keys(state.pages)[0];
        }
      }
    }));
    get().logActivity('DELETE_PAGE', { id });
    get().saveProject();
  },

  setProjectName: (name) => {
    set({ projectName: name });
    get().logActivity('RENAME_PROJECT', { name });
    get().saveProject();
  },

  setVariable: (name, value) => {
    set(produce((state: CanvasState) => {
      state.variables[name] = value;
    }));
    get().logActivity('UPDATE_VARIABLE', { name, value });
    get().saveProject();
  },

  saveProject: async () => {
    const { projectId, pages, projectName, variables } = get();
    if (!projectId) return;

    console.log('[Canvas Store]: Auto-saving project...');
    try {
      const response = await fetch(`/api/projects/${projectId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          name: projectName,
          canvasState: { pages, variables }
        })
      });

      if (!response.ok) {
        console.error('[Canvas Store]: Save failed with status', response.status);
        return;
      }

      const contentType = response.headers.get('content-type');
      if (contentType && contentType.includes('application/json')) {
        await response.json();
      }
    } catch (err) {
      console.error('Save failed:', err);
    }
  },

  loadProject: async (id) => {
    console.log(`[Canvas Store]: Loading project ${id}...`);
    try {
      const res = await fetch(`/api/projects/${id}`);
      
      if (!res.ok) {
        throw new Error(`Failed to load project: ${res.status} ${res.statusText}`);
      }

      const contentType = res.headers.get('content-type');
      if (!contentType || !contentType.includes('application/json')) {
        const text = await res.text();
        if (text.includes('<!DOCTYPE')) {
          throw new Error('Server returned HTML instead of JSON. The project might not exist or the API route is misconfigured.');
        }
        throw new Error('API returned non-JSON response');
      }

      const project = await res.json();
      if (project.canvasState) {
         set({ 
           projectId: id, 
           projectName: project.name, 
           pages: project.canvasState.pages,
           variables: project.canvasState.variables || {}
         });
      }
    } catch (err) {
      console.error('Load failed:', err);
    }
  },

  logActivity: async (action, details = {}) => {
    const { projectId } = get();
    if (!projectId) return;

    try {
      await fetch('/api/activity', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action,
          resourceType: 'PROJECT',
          resourceId: projectId,
          details
        })
      });
    } catch (err) {
      console.error('Failed to log activity:', err);
    }
  },

  updateCursor: (x, y) => set(produce((state: CanvasState) => {
    // In a real app, this would broadcast via Supabase/Socket.io
    // For now, we simulate other users sometimes
    if (Math.random() > 0.99 && Object.keys(state.others).length < 3) {
       const id = `user-${Math.random().toString(36).substr(2, 5)}`;
       state.others[id] = {
          id,
          name: 'Designer ' + (Object.keys(state.others).length + 1),
          color: ['#f87171', '#60a5fa', '#34d399', '#fbbf24'][Math.floor(Math.random() * 4)],
          cursor: { x, y },
          lastActive: Date.now()
       };
    }
    
    // Update simulated others
    Object.keys(state.others).forEach(id => {
       const o = state.others[id];
       o.cursor.x += (Math.random() - 0.5) * 10;
       o.cursor.y += (Math.random() - 0.5) * 10;
       if (Date.now() - o.lastActive > 10000) delete state.others[id];
    });
  })),

  updateCursorChat: (text) => set(produce((state: CanvasState) => {
    // In a real app, broadcast via socket
    // For now, we update our local "others" or a dedicated self field if we had one
    // But since we want to see it ourselves for demo, we'll just log it
    console.log(`[Cursor Chat]: ${text}`);
  })),

  addComment: (text, x, y) => set(produce((state: CanvasState) => {
    state.comments.push({
      id: `comm-${Date.now()}`,
      authorId: state.myId,
      authorName: 'You',
      text,
      x,
      y,
      timestamp: Date.now(),
      resolved: false,
      replies: []
    });
  })),

  resolveComment: (id) => set(produce((state: CanvasState) => {
    const comment = state.comments.find(c => c.id === id);
    if (comment) comment.resolved = true;
  })),

  undo: () => set(produce((state: CanvasState) => {
    if (state.past.length === 0) return;
    const previous = state.past.pop()!;
    state.future.push({ pages: JSON.parse(JSON.stringify(state.pages)) });
    Object.assign(state, previous);
  })),

  redo: () => set(produce((state: CanvasState) => {
    if (state.future.length === 0) return;
    const next = state.future.pop()!;
    state.past.push({ pages: JSON.parse(JSON.stringify(state.pages)) });
    Object.assign(state, next);
  })),
}));
