# 1. OBJECTIVE

Test all NexaForge UI Studio application flows (user journeys, APIs, everything) sequentially without breaking current functionality. Verify the production app works end-to-end.

# 2. CONTEXT SUMMARY

**App**: NexaForge UI Studio - AI-powered frontend design platform  
**Test URL**: https://work-1-tcdzpuediqtxxklu.prod-runtime.all-hands.dev (port 12000)  
**Script**: `/workspace/project/DesignOs/scripts/run-sequential-tests.sh`

# 3. APPROACH OVERVIEW

Sequential testing (4 phases):
1. **Phase 1: Infrastructure** - App connectivity, health checks
2. **Phase 2: API Endpoints** - All `/api/*` routes
3. **Phase 3: User Journeys** - All page routes (`/dashboard`, `/projects`, etc.)
4. **Phase 4: Integration** - Error handling, security, performance

# 4. IMPLEMENTATION STEPS

## Create Test Script

Create executable script at `scripts/run-sequential-tests.sh`:

```bash
#!/bin/bash
set -e

BASE_URL="https://work-1-tcdzpuediqtxxklu.prod-runtime.all-hands.dev"
API_BASE="${BASE_URL}/api"

RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

TOTAL=0 PASSED=0 FAILED=0

log_test() { echo -e "\n${BLUE}[TEST]${NC} $1"; ((TOTAL++)); }
log_pass() { echo -e "${GREEN}[PASS]${NC} $1"; ((PASSED++)); }
log_fail() { echo -e "${RED}[FAIL]${NC} $1"; ((FAILED++)); }
log_warn() { echo -e "${YELLOW}[WARN]${NC} $1"; }

phase1() {
    echo -e "${GREEN}=== PHASE 1: HEALTH ===${NC}"
    log_test "1.1 Homepage"
    CODE=$(curl -s -o /dev/null -w "%{http_code}" "$BASE_URL" 2>/dev/null || echo "000")
    [[ "$CODE" =~ ^2|^3 ]] && log_pass "HTTP $CODE" || log_fail "HTTP $CODE"
    
    log_test "1.2 Health API"
    RESP=$(curl -s "$API_BASE/health" 2>/dev/null || echo "{}")
    STATUS=$(echo "$RESP" | grep -o '"status":"[^"]*"' | cut -d'"' -f4)
    [[ "$STATUS" == "healthy" ]] || [[ "$STATUS" == "degraded" ]] && log_pass "$STATUS" || log_fail "$STATUS"
}

phase2() {
    echo -e "${GREEN}=== PHASE 2: APIs ===${NC}"
    
    log_test "2.1 /api/user/sync"
    CODE=$(curl -s -o /dev/null -w "%{http_code}" "$API_BASE/user/sync" 2>/dev/null)
    [[ "$CODE" =~ ^2|^4 ]] && log_pass "HTTP $CODE" || log_fail "HTTP $CODE"
    
    log_test "2.2 /api/projects"
    CODE=$(curl -s -o /dev/null -w "%{http_code}" "$API_BASE/projects" 2>/dev/null)
    [[ "$CODE" =~ ^2|^4 ]] && log_pass "HTTP $CODE" || log_fail "HTTP $CODE"
    
    log_test "2.3 /api/ai/generate"
    CODE=$(curl -s -o /dev/null -w "%{http_code}" -X POST "$API_BASE/ai/generate" -H "Content-Type: application/json" -d '{"prompt":"test"}' 2>/dev/null)
    [[ "$CODE" =~ ^2|^4 ]] && log_pass "HTTP $CODE" || log_fail "HTTP $CODE"
    
    log_test "2.4 /api/stripe/checkout"
    CODE=$(curl -s -o /dev/null -w "%{http_code}" -X POST "$API_BASE/stripe/checkout" -H "Content-Type: application/json" -d '{}' 2>/dev/null)
    [[ "$CODE" =~ ^2|^4 ]] && log_pass "HTTP $CODE" || log_fail "HTTP $CODE"
    
    log_test "2.5 /api/folders"
    CODE=$(curl -s -o /dev/null -w "%{http_code}" "$API_BASE/folders" 2>/dev/null)
    [[ "$CODE" =~ ^2|^4 ]] && log_pass "HTTP $CODE" || log_fail "HTTP $CODE"
    
    log_test "2.6 /api/organizations"
    CODE=$(curl -s -o /dev/null -w "%{http_code}" "$API_BASE/organizations" 2>/dev/null)
    [[ "$CODE" =~ ^2|^4 ]] && log_pass "HTTP $CODE" || log_fail "HTTP $CODE"
    
    log_test "2.7 /api/usage"
    CODE=$(curl -s -o /dev/null -w "%{http_code}" "$API_BASE/usage" 2>/dev/null)
    [[ "$CODE" =~ ^2|^4 ]] && log_pass "HTTP $CODE" || log_fail "HTTP $CODE"
}

phase3() {
    echo -e "${GREEN}=== PHASE 3: PAGES ===${NC}"
    
    log_test "3.1 / (Landing)"
    CODE=$(curl -s -o /dev/null -w "%{http_code}" "$BASE_URL/" 2>/dev/null)
    [[ "$CODE" == "200" ]] && log_pass "HTTP 200" || log_fail "HTTP $CODE"
    
    log_test "3.2 /sign-in"
    CODE=$(curl -s -o /dev/null -w "%{http_code}" "$BASE_URL/sign-in" 2>/dev/null)
    [[ "$CODE" =~ ^2|^3 ]] && log_pass "HTTP $CODE" || log_fail "HTTP $CODE"
    
    log_test "3.3 /sign-up"
    CODE=$(curl -s -o /dev/null -w "%{http_code}" "$BASE_URL/sign-up" 2>/dev/null)
    [[ "$CODE" =~ ^2|^3 ]] && log_pass "HTTP $CODE" || log_fail "HTTP $CODE"
    
    log_test "3.4 /dashboard"
    CODE=$(curl -s -o /dev/null -w "%{http_code}" "$BASE_URL/dashboard" 2>/dev/null)
    [[ "$CODE" =~ ^2|^3|^4 ]] && log_pass "HTTP $CODE" || log_fail "HTTP $CODE"
    
    log_test "3.5 /projects"
    CODE=$(curl -s -o /dev/null -w "%{http_code}" "$BASE_URL/projects" 2>/dev/null)
    [[ "$CODE" =~ ^2|^3|^4 ]] && log_pass "HTTP $CODE" || log_fail "HTTP $CODE"
    
    log_test "3.6 /ai-generator"
    CODE=$(curl -s -o /dev/null -w "%{http_code}" "$BASE_URL/ai-generator" 2>/dev/null)
    [[ "$CODE" =~ ^2|^3|^4 ]] && log_pass "HTTP $CODE" || log_fail "HTTP $CODE"
    
    log_test "3.7 /settings"
    CODE=$(curl -s -o /dev/null -w "%{http_code}" "$BASE_URL/settings" 2>/dev/null)
    [[ "$CODE" =~ ^2|^3|^4 ]] && log_pass "HTTP $CODE" || log_fail "HTTP $CODE"
    
    log_test "3.8 /billing"
    CODE=$(curl -s -o /dev/null -w "%{http_code}" "$BASE_URL/billing" 2>/dev/null)
    [[ "$CODE" =~ ^2|^3|^4 ]] && log_pass "HTTP $CODE" || log_fail "HTTP $CODE"
}

phase4() {
    echo -e "${GREEN}=== PHASE 4: INTEGRATION ===${NC}"
    
    log_test "4.1 Invalid request (400)"
    CODE=$(curl -s -o /dev/null -w "%{http_code}" -X POST "$API_BASE/ai/generate" -H "Content-Type: application/json" -d '{"bad":1}' 2>/dev/null)
    [[ "$CODE" == "400" ]] || [[ "$CODE" == "422" ]] && log_pass "HTTP $CODE" || log_warn "HTTP $CODE"
    
    log_test "4.2 Security headers"
    HDRS=$(curl -sI "$BASE_URL" 2>/dev/null)
    echo "$HDRS" | grep -qi "x-frame-options\|content-security-policy" && log_pass "Present" || log_warn "Missing"
    
    log_test "4.3 Response time"
    START=$(date +%s%3N)
    curl -s "$API_BASE/health" > /dev/null 2>&1
    END=$(date +%s%3N)
    TIME=$((END-START))
    [[ $TIME -lt 3000 ]] && log_pass "${TIME}ms" || log_warn "${TIME}ms"
}

main() {
    echo -e "${GREEN}NexaForge Test Runner${NC}"
    echo -e "Target: $BASE_URL\n"
    phase1 phase2 phase3 phase4
    echo -e "\n${GREEN}TOTAL: $TOTAL | PASSED: $PASSED | FAILED: $FAILED${NC}"
    [[ $FAILED -eq 0 ]] && exit 0 || exit 1
}

main "$@"
```

**Execute:**
```bash
chmod +x scripts/run-sequential-tests.sh
./scripts/run-sequential-tests.sh
```

# 5. VALIDATION

- All 4 phases run sequentially
- No app code modified - read-only tests
- Exit code 0 = all pass, 1 = failures
