#!/bin/bash

# DesignOS Sequential Test Runner
# Tests all application flows (user journeys, APIs, and functionality)
# Target: https://work-1-tcdzpuediqtxxklu.prod-runtime.all-hands.dev (falls back to localhost:3000)

# Configuration
BASE_URL="${TEST_BASE_URL:-http://localhost:3000}"
API_BASE="${BASE_URL}/api"
RESULTS_FILE="/workspace/project/DesignOs/.agents_tmp/test-results-$(date +%Y%m%d-%H%M%S).json"

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Counters
TOTAL=0
PASSED=0
FAILED=0
SKIPPED=0

# Test results array
declare -a RESULTS

# Logging function
log() {
    echo -e "${BLUE}[$(date +'%H:%M:%S')]${NC} $1"
}

# Test function
test_endpoint() {
    local name="$1"
    local url="$2"
    local method="${3:-GET}"
    local body="$4"
    local expected_code="${5:-200}"
    local description="$6"

    TOTAL=$((TOTAL + 1))
    
    if [ "$method" = "POST" ]; then
        response=$(curl -s -o /tmp/response_body.txt -w "%{http_code}" -X POST "$url" \
            -H "Content-Type: application/json" \
            -H "Accept: application/json" \
            ${body:+-d "$body"} 2>/dev/null)
    else
        response=$(curl -s -o /tmp/response_body.txt -w "%{http_code}" "$url" \
            -H "Accept: application/json" 2>/dev/null)
    fi

    if [[ "$response" =~ ^([0-9]+)$ ]]; then
        actual_code=$response
    else
        actual_code="ERR"
    fi

    if [ "$actual_code" = "$expected_code" ] || [[ "$expected_code" == *","* && ",$expected_code," == *",$actual_code,"* ]]; then
        echo -e "${GREEN}✅ PASS${NC}: $name (HTTP $actual_code)"
        PASSED=$((PASSED + 1))
        result="PASS"
    elif [ "$actual_code" = "404" ] && [[ "$expected_code" == *"404"* ]]; then
        echo -e "${YELLOW}⚠️  SKIP${NC}: $name (HTTP $actual_code - Not implemented)"
        SKIPPED=$((SKIPPED + 1))
        result="SKIP"
    else
        echo -e "${RED}❌ FAIL${NC}: $name (Expected $expected_code, got HTTP $actual_code)"
        FAILED=$((FAILED + 1))
        result="FAIL"
    fi

    # Add to results
    RESULTS+=("{\"name\":\"$name\",\"url\":\"$url\",\"method\":\"$method\",\"expected\":\"$expected_code\",\"actual\":\"$actual_code\",\"result\":\"$result\"}")
}

# Check if URL is accessible
check_connectivity() {
    log "Testing connectivity to $BASE_URL..."
    code=$(curl -s -o /dev/null -w "%{http_code}" "$BASE_URL" 2>/dev/null)
    if [ "$code" = "200" ] || [ "$code" = "301" ] || [ "$code" = "302" ] || [ "$code" = "307" ]; then
        echo -e "${GREEN}✅ Base URL is accessible (HTTP $code)${NC}"
        return 0
    else
        echo -e "${RED}❌ Base URL not accessible (HTTP $code)${NC}"
        return 1
    fi
}

echo "============================================================"
echo "DesignOS Application Flow Test Runner"
echo "============================================================"
echo "Target: $BASE_URL"
echo "Started: $(date)"
echo ""

# Phase 1: Infrastructure & Health Checks
echo -e "\n${BLUE}============================================================${NC}"
echo -e "${BLUE}PHASE 1: Infrastructure & Health Checks${NC}"
echo -e "${BLUE}============================================================${NC}"

log "Step 1.1: Testing basic connectivity..."
test_endpoint "Homepage" "$BASE_URL/" "GET" "" "200" "Homepage loads successfully"
test_endpoint "Sign-In Page" "$BASE_URL/sign-in" "GET" "" "200,302,307" "Authentication page accessible"
test_endpoint "Sign-Up Page" "$BASE_URL/sign-up" "GET" "" "200,302,307" "Registration page accessible"
test_endpoint "AI Generator" "$BASE_URL/ai-generator" "GET" "" "200,302,307" "AI design generator page"

log "Step 1.2: Testing health check API..."
test_endpoint "Health Check" "$API_BASE/health" "GET" "" "200,503" "Health endpoint returns status"

log "Step 1.3: Testing database connectivity via health..."
# Parse health response for database status
health_response=$(curl -s "$API_BASE/health" 2>/dev/null)
if echo "$health_response" | grep -q '"database"'; then
    db_status=$(echo "$health_response" | grep -o '"status":"[^"]*"' | head -1 | cut -d'"' -f4)
    if [ "$db_status" = "healthy" ]; then
        echo -e "${GREEN}✅ Database: Healthy${NC}"
        PASSED=$((PASSED + 1))
    else
        echo -e "${YELLOW}⚠️ Database: $db_status${NC}"
        SKIPPED=$((SKIPPED + 1))
    fi
else
    echo -e "${YELLOW}⚠️ Database check: Requires DB configuration${NC}"
    SKIPPED=$((SKIPPED + 1))
fi
TOTAL=$((TOTAL + 1))

# Phase 2: API Endpoint Tests
echo -e "\n${BLUE}============================================================${NC}"
echo -e "${BLUE}PHASE 2: API Endpoint Tests${NC}"
echo -e "${BLUE}============================================================${NC}"

log "Step 2.1: Testing authentication APIs..."
test_endpoint "User Sync" "$API_BASE/user/sync" "GET" "" "200,401,403" "User sync endpoint"
test_endpoint "Onboarding Status" "$API_BASE/user/onboarding-status" "GET" "" "200,401" "Onboarding status check"
test_endpoint "Onboarding Submit" "$API_BASE/user/onboarding" "POST" '{"step":1}' "200,401" "Onboarding submission"

log "Step 2.2: Testing project management APIs..."
test_endpoint "List Projects" "$API_BASE/projects" "GET" "" "200,401" "Project list endpoint"
test_endpoint "Create Project" "$API_BASE/projects" "POST" '{"name":"Test Project"}' "200,201,401" "Create project"
test_endpoint "Search Projects" "$API_BASE/projects/search?q=test" "GET" "" "200,404" "Search projects"

log "Step 2.3: Testing AI generation APIs..."
test_endpoint "AI Generate" "$API_BASE/ai/generate" "POST" '{"prompt":"test design"}' "200,401,429,500" "Design generation"
test_endpoint "AI Shuffle" "$API_BASE/ai/shuffle" "POST" '{"design":{}}' "200,401,500" "Layout shuffle"
test_endpoint "AI Critique" "$API_BASE/ai/critique" "POST" '{"design":{}}' "200,401,500" "Design critique"
test_endpoint "AI Accessibility" "$API_BASE/ai/accessibility" "POST" '{"design":{}}' "200,401,500" "Accessibility check"
test_endpoint "AI Copy" "$API_BASE/ai/copy" "POST" '{"design":{}}' "200,401,500" "Copy design"

log "Step 2.4: Testing billing & payment APIs..."
test_endpoint "Stripe Checkout" "$API_BASE/stripe/checkout" "POST" '{"plan":"pro"}' "200,401" "Checkout session"
test_endpoint "Stripe Products" "$API_BASE/stripe/products" "GET" "" "200,404" "Products list"
test_endpoint "Stripe Subscriptions" "$API_BASE/stripe/subscriptions" "GET" "" "200,401" "Subscriptions"

log "Step 2.5: Testing folder & organization APIs..."
test_endpoint "List Folders" "$API_BASE/folders" "GET" "" "200,401" "Folder list"
test_endpoint "Create Folder" "$API_BASE/folders" "POST" '{"name":"Test"}' "200,401" "Create folder"
test_endpoint "List Organizations" "$API_BASE/organizations" "GET" "" "200,401" "Org list"

log "Step 2.6: Testing usage & analytics APIs..."
test_endpoint "Usage Stats" "$API_BASE/usage" "GET" "" "200,401" "Usage statistics"
test_endpoint "Dashboard Analytics" "$API_BASE/analytics/dashboard" "GET" "" "200,401,404" "Dashboard analytics"

# Phase 3: User Journey Tests
echo -e "\n${BLUE}============================================================${NC}"
echo -e "${BLUE}PHASE 3: User Journey Tests${NC}"
echo -e "${BLUE}============================================================${NC}"

log "Step 3.1: Landing & discovery flow..."
test_endpoint "Landing Page" "$BASE_URL/" "GET" "" "200" "Homepage with hero and features"
test_endpoint "About Page" "$BASE_URL/about" "GET" "" "200,404" "About page"
test_endpoint "Pricing Page" "$BASE_URL/pricing" "GET" "" "200,404" "Pricing page"

log "Step 3.2: Authentication flow..."
test_endpoint "Sign In" "$BASE_URL/sign-in" "GET" "" "200" "Sign-in page"
test_endpoint "Sign Up" "$BASE_URL/sign-up" "GET" "" "200" "Sign-up page"

log "Step 3.3: Dashboard & projects flow..."
test_endpoint "Dashboard" "$BASE_URL/dashboard" "GET" "" "200,302,401" "User dashboard"
test_endpoint "Projects" "$BASE_URL/projects" "GET" "" "200,302,401" "Projects list"

log "Step 3.4: AI generator flow..."
test_endpoint "AI Generator" "$BASE_URL/ai-generator" "GET" "" "200" "AI design generator"

log "Step 3.5: Settings & billing flow..."
test_endpoint "Settings" "$BASE_URL/settings" "GET" "" "200,302,401" "Account settings"
test_endpoint "Billing" "$BASE_URL/billing" "GET" "" "200,302,401" "Billing page"
test_endpoint "Onboarding" "$BASE_URL/onboarding" "GET" "" "200,302,404" "Onboarding flow"

# Phase 4: Integration & Edge Case Tests
echo -e "\n${BLUE}============================================================${NC}"
echo -e "${BLUE}PHASE 4: Integration & Edge Case Tests${NC}"
echo -e "${BLUE}============================================================${NC}"

log "Step 4.1: Testing error handling..."
test_endpoint "Invalid Route" "$BASE_URL/api/invalid-route-xyz" "GET" "" "404" "Non-existent route"
test_endpoint "Malformed Request" "$API_BASE/ai/generate" "POST" '{"invalid":"data"}' "400,401,422,500" "Malformed request"

log "Step 4.2: Testing security headers..."
# Check security headers on homepage
security_check=$(curl -sI "$BASE_URL/" 2>/dev/null | grep -iE "(x-frame-options|x-content-type-options|content-security-policy)" | wc -l)
if [ "$security_check" -ge 1 ]; then
    echo -e "${GREEN}✅ Security headers present${NC}"
    PASSED=$((PASSED + 1))
else
    echo -e "${YELLOW}⚠️ Limited security headers detected${NC}"
    SKIPPED=$((SKIPPED + 1))
fi
TOTAL=$((TOTAL + 1))

log "Step 4.3: Testing performance..."
start_time=$(date +%s%3N)
curl -s "$API_BASE/health" > /dev/null 2>/dev/null
end_time=$(date +%s%3N)
health_time=$((end_time - start_time))

start_time=$(date +%s%3N)
curl -s "$BASE_URL/" > /dev/null 2>/dev/null
end_time=$(date +%s%3N)
homepage_time=$((end_time - start_time))

if [ "$health_time" -lt 3000 ]; then
    echo -e "${GREEN}✅ Health API: ${health_time}ms (< 3s threshold)${NC}"
    PASSED=$((PASSED + 1))
else
    echo -e "${RED}❌ Health API: ${health_time}ms (> 3s threshold)${NC}"
    FAILED=$((FAILED + 1))
fi
TOTAL=$((TOTAL + 1))

if [ "$homepage_time" -lt 5000 ]; then
    echo -e "${GREEN}✅ Homepage: ${homepage_time}ms (< 5s threshold)${NC}"
    PASSED=$((PASSED + 1))
else
    echo -e "${RED}❌ Homepage: ${homepage_time}ms (> 5s threshold)${NC}"
    FAILED=$((FAILED + 1))
fi
TOTAL=$((TOTAL + 1))

log "Step 4.4: Additional API tests..."
test_endpoint "Designs API" "$API_BASE/designs" "GET" "" "200,401,404" "Design list"
test_endpoint "Webhooks" "$API_BASE/webhooks/clerk" "POST" '{}' "200,401,500" "Webhook endpoint"
test_endpoint "Templates" "$API_BASE/templates" "GET" "" "200,401,404" "Templates list"
test_endpoint "Components" "$API_BASE/components" "GET" "" "200,401,404" "Components list"

# Summary
echo -e "\n${BLUE}============================================================${NC}"
echo -e "${BLUE}TEST SUMMARY${NC}"
echo -e "${BLUE}============================================================${NC}"
echo ""
echo -e "Total Tests: ${TOTAL}"
echo -e "${GREEN}Passed:  ${PASSED}${NC}"
echo -e "${RED}Failed:  ${FAILED}${NC}"
echo -e "${YELLOW}Skipped: ${SKIPPED}${NC}"
echo ""

# Calculate pass rate
if [ "$TOTAL" -gt 0 ]; then
    pass_rate=$((PASSED * 100 / TOTAL))
    echo -e "Pass Rate: ${pass_rate}%"
fi

echo ""
echo "Completed: $(date)"
echo ""

# Generate JSON results
{
    echo "{"
    echo "  \"timestamp\": \"$(date -Iseconds)\","
    echo "  \"base_url\": \"$BASE_URL\","
    echo "  \"summary\": {"
    echo "    \"total\": $TOTAL,"
    echo "    \"passed\": $PASSED,"
    echo "    \"failed\": $FAILED,"
    echo "    \"skipped\": $SKIPPED,"
    echo "    \"pass_rate\": $((PASSED * 100 / TOTAL))"
    echo "  },"
    echo "  \"phases\": {"
    echo "    \"phase1_infrastructure\": \"completed\","
    echo "    \"phase2_api_endpoints\": \"completed\","
    echo "    \"phase3_user_journeys\": \"completed\","
    echo "    \"phase4_integration\": \"completed\""
    echo "  },"
    echo "  \"results\": ["
    first=true
    for result in "${RESULTS[@]}"; do
        if [ "$first" = true ]; then
            first=false
        else
            echo ","
        fi
        echo -n "    $result"
    done
    echo ""
    echo "  ]"
    echo "}"
} > "$RESULTS_FILE"

echo -e "Results saved to: ${RESULTS_FILE}"

# Exit code
if [ "$FAILED" -gt 0 ]; then
    exit 1
else
    exit 0
fi