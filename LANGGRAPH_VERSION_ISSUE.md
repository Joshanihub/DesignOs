# LangGraph Version Compatibility Issue

## Problem
The DesignOS monorepo has a LangGraph version conflict:
- Root `node_modules`: `@langchain/langgraph@1.2.9` installed
- `apps/agents/package.json`: specifies `@langchain/langgraph@^0.0.12`
- `apps/web/package.json`: specifies `@langchain/langgraph@0.0.12`

## Impact
- The agents package code uses the v0.0.12 API pattern
- The installed version is v1.2.9 which has a fundamentally different API
- TypeScript compilation fails with API mismatch errors
- npm install in agents subdirectory fails with "Cannot read properties of null (reading 'package')"

## API Changes Between v0.0.12 and v1.2.9

### State Definition
**v0.0.12:**
```typescript
export const AgentState = {
  channels: {
    messages: { value: (x, y) => y, default: () => [] },
    // ...
  }
}
```

**v1.2.9:**
```typescript
export const AgentState = Annotation.Root({
  messages: Annotation<BaseMessage[]>({
    reducer: (x, y) => y,
    default: () => [],
  }),
  // ...
})
```

### Graph Edges
**v0.0.12:**
```typescript
workflow.addEdge("perception", "supervisor")
workflow.setEntryPoint("supervisor")
```

**v1.2.9:**
```typescript
workflow.addEdge("__start__", "supervisor") // Only accepts __start__ or __end__
// Entry points handled differently
```

### Checkpointer
**v0.0.12:**
```typescript
get(config: any): Checkpoint | undefined
put(config: any, checkpoint: Checkpoint): void
```

**v1.2.9:**
```typescript
getTuple(config: RunnableConfig): Promise<CheckpointTuple | undefined>
list(config: RunnableConfig): AsyncGenerator<CheckpointTuple>
put(config: RunnableConfig, checkpoint: Checkpoint, metadata?: any): Promise<RunnableConfig>
```

## Current Status
- `@designos/agents` is temporarily excluded from `apps/web/package.json`
- The agents package code remains in v0.0.12 format
- The web app does not currently import from the agents package
- This prevents build errors while maintaining the code for future resolution

## Resolution Options

### Option 1: Complete Rewrite for v1.2.9
- Rewrite `state.ts`, `graph.ts`, and `checkpointer.ts` to use v1.2.9 API
- Requires understanding the new Annotation pattern and edge routing
- **Challenge:** The v1.2.9 API for `addEdge` only accepts `"__start__"` or `"__end__"`, making the supervisor pattern difficult to implement

### Option 2: Fix Monorepo Dependency Resolution
- Configure npm/pnpm to allow different versions in different packages
- Use npm overrides or pnpm patching to resolve conflicts
- **Challenge:** May require package manager changes

### Option 3: Upgrade Everything to v1.2.9
- Upgrade all LangGraph dependencies to v1.2.9
- Rewrite the entire agents system to match the new API
- **Challenge:** Significant development effort, may break other integrations

### Option 4: Pin to v0.0.12 Monorepo-wide
- Force entire monorepo to use v0.0.12
- Delete root node_modules and reinstall with overrides
- **Challenge:** May conflict with other packages requiring newer versions

## Recommended Next Steps
1. Test the web app without the agents package to ensure core functionality works
2. Research LangGraph v1.2.9 documentation for proper supervisor pattern implementation
3. Consider creating a separate workspace for agents with isolated dependencies
4. Schedule dedicated time to properly resolve this dependency conflict

## Files Affected
- `apps/agents/package.json` - LangGraph version specification
- `apps/web/package.json` - LangGraph version specification
- `apps/agents/src/orchestration/state.ts` - State definition
- `apps/agents/src/orchestration/graph.ts` - Graph structure
- `apps/agents/src/orchestration/checkpointer.ts` - Checkpointer implementation

## Date
2026-04-30
