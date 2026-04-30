# Temporarily Disabled Features

## Date
2026-04-30

## What Was Disabled

### @designos/agents Package
**Location:** `apps/web/package.json` (line 39)

**Removed:**
```json
"@designos/agents": "file:../agents",
```

**Reason:**
LangGraph version compatibility issue between root monorepo (v1.2.9) and agents package code (v0.0.12). The API changes are significant and would require a complete rewrite of the agents orchestration system.

**Impact:**
- No current impact - the agents package was not being imported by the web app
- Web app builds successfully without errors
- Agents package code is preserved in `apps/agents/` directory

**To Re-enable:**
1. Add back to `apps/web/package.json`:
   ```json
   "@designos/agents": "file:../agents",
   ```
2. Resolve LangGraph version conflict (see `LANGGRAPH_VERSION_ISSUE.md` for details)
3. Run `npm install` to restore dependencies

## Related Documentation
See `LANGGRAPH_VERSION_ISSUE.md` for full details on the LangGraph version compatibility problem and resolution options.
