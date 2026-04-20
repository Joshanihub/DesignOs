---
name: new-feature-protocol
applies-to: EVERY new feature added to DesignOS without exception
priority: HIGHEST - read and follow this before building anything new
---

# New Feature Protocol

Before building any new feature for DesignOS, I read every skill in the
agents/skills/ directory. Then I follow this checklist for every piece of
the feature I build. A feature is done when every checkbox is checked.

## BEFORE WRITING ANY CODE

[ ] Read the api-security/SKILL.md - understand the four security layers
[ ] Read the crud-operations/SKILL.md - understand the data layer patterns
[ ] Read the database-rls/SKILL.md - understand what RLS policies are needed
[ ] Read the authentication/SKILL.md - understand how to check auth and plan
[ ] Read the ui-standards/SKILL.md - understand required states and accessibility
[ ] Read the error-handling/SKILL.md - understand how to handle failures

[ ] Define what this feature does in one sentence
[ ] Define what database tables it needs (existing or new)
[ ] Define what API routes it needs (list them all)
[ ] Define what UI components it needs (new or existing)
[ ] Define what plan is required for this feature (FREE/PRO/TEAM)

## DATABASE LAYER

[ ] If new table: schema added to prisma/schema.prisma
[ ] If new table: migration run with descriptive name
[ ] If new table: RLS enabled on the table in Supabase
[ ] If new table: RLS policies written for all four operations (SELECT/INSERT/UPDATE/DELETE)
[ ] If new table: RLS tested with a second account - confirmed it returns no data
[ ] Existing tables: queries use Prisma ORM, never raw SQL
[ ] Queries select only needed fields (no select *)
[ ] Queries have appropriate indexes
[ ] Cursor-based pagination on list queries (not offset)

## API LAYER

For each new API route:
[ ] Layer 1: Supabase auth check - returns 401 if no session
[ ] Layer 2: Upstash rate limiting - correct limiter for route type
[ ] Layer 3: Zod schema validation - .safeParse(), returns 400 on failure
[ ] Layer 4: Authorization check - user owns the resource being accessed
[ ] Business logic in try/catch - Sentry capture in catch block
[ ] Consistent response shape: { data, error, meta }
[ ] Axiom logging on significant actions
[ ] No hardcoded secrets - all via environment variables
[ ] Environment variables added to .env.example with placeholder + comment

## FRONTEND LAYER

For each new UI component:
[ ] Loading state: skeleton or spinner shown while data fetches
[ ] Error state: clear message + retry action shown on failure
[ ] Empty state: designed (icon + title + description + CTA), never blank
[ ] All interactive elements: minimum 44x44px touch target
[ ] All interactive elements: hover state defined
[ ] All interactive elements: focus-visible ring for keyboard navigation
[ ] All interactive elements: disabled state when action is unavailable
[ ] All async buttons: loading state with spinner while action is running
[ ] All forms: React Hook Form + Zod resolver, never manual state
[ ] All forms: real-time validation on blur, clear error messages
[ ] All forms: success feedback after submission
[ ] All images: next/image with width and height attributes
[ ] All icons: aria-hidden="true"
[ ] All icon-only buttons: aria-label attribute
[ ] All form fields: label element associated via htmlFor/id
[ ] WCAG contrast: all text passes 4.5:1 ratio
[ ] Animations: prefers-reduced-motion check in place
[ ] Fonts: using Syne for display, DM Sans for body - never hardcoded font-family
[ ] Colors: using CSS variables - no hardcoded hex values in components

## PLAN GATING

[ ] If Pro+ feature: PlanGate wrapper in UI shows upgrade prompt to FREE users
[ ] If Pro+ feature: API route checks plan and returns 403 with upgradeUrl to FREE users
[ ] Both checks are present - never just one alone

## TESTING

[ ] Zod schema has unit tests for valid input and each invalid case
[ ] API route has E2E test for happy path
[ ] API route has E2E test for auth failure (no token -> 401)
[ ] API route has E2E test for validation failure (bad input -> 400)
[ ] If user-data: E2E test confirms other users cannot access it (RLS test)
[ ] UI flow has E2E test for the critical path

## DEFINITION OF DONE

A feature is done when:
- It compiles with zero TypeScript errors
- All tests pass
- The complete chain works: UI -> API -> DB -> back to UI
- All four security layers present on every API route
- All three UI states present: loading, error, success/empty
- WCAG 2.2 AA passes on the new UI
- A new user with zero context can understand and use it
- It works on mobile (375px) without breaking layout
- The feature is reachable through the navigation
- Version snapshot is created where data changes

## EVOLVING WITH TECHNOLOGY

When new AI models, browser APIs, or infrastructure tools become available:
1. Evaluate if they improve generation quality, performance, or security
2. If yes: create a migration plan that doesn't break existing features
3. Add the new capability behind a feature flag first
4. Test thoroughly, then roll out to all users
5. Update the relevant SKILL.md to reflect the new pattern

The skills themselves should be updated when better patterns are discovered.
Better patterns replace old ones - they do not sit alongside them.

## FEATURE PLANNING TEMPLATE

Use this template when planning any new feature:

```markdown
# Feature: [Feature Name]

## One-Sentence Description
[What this feature does in one clear sentence]

## User Story
As a [user type], I want to [action] so that [benefit].

## Acceptance Criteria
- [ ] [First criteria]
- [ ] [Second criteria]
- [ ] [Third criteria]

## Technical Requirements

### Database Changes
- [ ] New table: [table name] with fields: [list fields]
- [ ] Migration: [migration name]
- [ ] RLS policies: [list policies needed]

### API Routes
- [ ] POST /api/[route] - [purpose]
- [ ] GET /api/[route] - [purpose]
- [ ] PUT /api/[route]/[id] - [purpose]

### UI Components
- [ ] New component: [ComponentName] - [purpose]
- [ ] Modify existing: [ComponentName] - [changes]

### Plan Requirements
- [ ] FREE users can: [list features]
- [ ] PRO users can: [list features]
- [ ] TEAM users can: [list features]

## Testing Requirements
- [ ] Unit tests for: [list what needs testing]
- [ ] E2E tests for: [list user flows]
- [ ] Security tests for: [list security concerns]

## Performance Requirements
- [ ] Page load: [target time]
- [ ] API response: [target time]
- [ ] Memory usage: [constraints]

## Dependencies
- [ ] New npm packages: [list packages]
- [ ] External APIs: [list APIs]
- [ ] Environment variables: [list variables]
```

## CODE REVIEW CHECKLIST

Before submitting a PR for review:

### Code Quality
[ ] Code follows existing patterns and conventions
[ ] No TODO comments left in the code
[ ] All functions and variables have descriptive names
[ ] No console.log statements in production code
[ ] Proper error handling throughout

### Security
[ ] All API routes have all four security layers
[ ] No hardcoded secrets or API keys
[ ] RLS policies tested and working
[ ] Input validation on all user inputs
[ ] SQL injection prevention verified

### Performance
[ ] No N+1 queries in the code
[ ] Appropriate database indexes in place
[ ] Images optimized and using next/image
[ ] Bundle size impact considered
[ ] Lazy loading implemented where appropriate

### Accessibility
[ ] All interactive elements accessible by keyboard
[ ] Proper ARIA labels and roles
[ ] Color contrast meets WCAG standards
[ ] Screen reader compatibility verified
[ ] Focus management implemented

### Testing
[ ] Unit tests cover critical logic
[ ] E2E tests cover user workflows
[ ] Security tests implemented
[ ] Performance tests added
[ ] All tests pass

### Documentation
[ ] API endpoints documented
[ ] Complex logic explained with comments
[ ] Setup instructions updated if needed
[ ] README updated if feature is user-facing

## RELEASE PROCESS

1. **Development**: Build feature following this protocol
2. **Testing**: Verify all checkboxes are checked
3. **Code Review**: Get team review using checklist above
4. **Staging**: Deploy to staging for final testing
5. **User Acceptance**: Test with real users if applicable
6. **Production**: Deploy to production
7. **Monitoring**: Watch for errors and performance issues
8. **Documentation**: Update any relevant documentation

## POST-RELEASE

[ ] Monitor error rates for new feature
[ ] Check performance metrics
[ ] Gather user feedback
[ ] Update documentation based on real usage
[ ] Plan improvements based on feedback

---

**REMEMBER**: This protocol is not optional. Every feature must follow these rules.
Cutting corners leads to technical debt, security issues, and poor user experience.
The quality of DesignOS depends on following this protocol consistently.
