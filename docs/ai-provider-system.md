# AI Provider Resilience System - Implementation Guide

## 🎯 Overview

The AI Provider Resilience System is a production-ready solution for managing multiple AI providers with automatic failover, user-owned key fallback, and comprehensive error handling. This system ensures AI generation remains available even when primary providers fail.

## 🏗️ Architecture

### Core Components

1. **Provider Router** (`/lib/ai/provider-router.ts`)
   - Central routing logic with failover capabilities
   - Circuit breaker pattern for provider health
   - Intelligent retry with exponential backoff
   - User key fallback integration

2. **Provider Adapters** (`/lib/ai/adapters/`)
   - `base-adapter.ts` - Abstract base class
   - `anthropic-adapter.ts` - Anthropic Claude integration
   - `openai-adapter.ts` - OpenAI GPT integration
   - `google-adapter.ts` - Google Gemini integration

3. **Error Handling** (`/lib/ai/provider-error.ts`)
   - Standardized error classification
   - Retry/fallback decision logic
   - User-friendly error messages

4. **User Interface**
   - `/settings/ai-providers/page.tsx` - Provider management
   - `/settings/api-keys/page.tsx` - User key management
   - `/components/ai/fallback-dialog.tsx` - Error recovery UI

## 🔄 Failover Logic

### Provider Selection Priority

1. **Primary App Provider** - Highest priority, app-managed
2. **Secondary App Providers** - Backup app-managed providers
3. **User-Owned Keys** - Personal API keys as final fallback

### Error Classification

| Error Type | Retryable | Fallback | Description |
|------------|----------|----------|-------------|
| `rate_limit` | ✅ | ✅ | Temporary rate limit |
| `quota_exceeded` | ❌ | ✅ | Quota exhausted |
| `insufficient_credits` | ❌ | ✅ | Billing issue |
| `invalid_key` | ❌ | ✅ | Invalid API key |
| `network_error` | ✅ | ✅ | Connection issue |
| `timeout` | ✅ | ✅ | Request timeout |
| `provider_outage` | ✅ | ✅ | Service down |
| `malformed_response` | ❌ | ❌ | Invalid response |

### Circuit Breaker Pattern

- **Threshold**: 5 consecutive failures
- **Open State**: 5 minutes cooldown
- **Half-Open**: Test with single request
- **Close**: Reset on success

## 🔐 Security Implementation

### Key Management

1. **Encryption at Rest**
   - AES-256 encryption for stored keys
   - Separate encryption for app vs user keys
   - Key rotation support

2. **Client-Side Safety**
   - Never expose raw keys to client
   - Masked display (sk-***-key)
   - One-time reveal on creation

3. **Access Control**
   - User-scoped key access
   - Role-based permissions
   - Audit logging for all key operations

### Rate Limiting

- **Per-User**: Prevent abuse
- **Per-Provider**: Protect provider limits
- **Global**: System-wide protection

## 📊 Database Schema

### Core Tables

```sql
-- AI Provider Configuration
CREATE TABLE ai_providers (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  type TEXT NOT NULL,
  is_active BOOLEAN DEFAULT true,
  priority INTEGER DEFAULT 1,
  models JSON,
  config JSON,
  health_status JSON,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Provider API Keys (App-managed)
CREATE TABLE ai_provider_keys (
  id TEXT PRIMARY KEY,
  provider_id TEXT REFERENCES ai_providers(id),
  name TEXT NOT NULL,
  key_hash TEXT NOT NULL,
  encrypted_key TEXT NOT NULL,
  is_active BOOLEAN DEFAULT true,
  tier TEXT DEFAULT 'primary',
  limits JSON,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- User-owned API Keys
CREATE TABLE user_api_keys (
  id TEXT PRIMARY KEY,
  user_id TEXT REFERENCES users(id),
  provider_id TEXT REFERENCES ai_providers(id),
  provider_type TEXT NOT NULL,
  name TEXT NOT NULL,
  key_hash TEXT NOT NULL,
  encrypted_key TEXT NOT NULL,
  is_active BOOLEAN DEFAULT true,
  permissions JSON,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  last_used_at TIMESTAMP
);

-- Request Logging
CREATE TABLE request_logs (
  id TEXT PRIMARY KEY,
  user_id TEXT REFERENCES users(id),
  provider_id TEXT REFERENCES ai_providers(id),
  key_id TEXT,
  key_type TEXT NOT NULL, -- 'app_managed' | 'user_owned'
  request_id TEXT NOT NULL,
  model TEXT NOT NULL,
  tokens_used INTEGER,
  response_time_ms INTEGER,
  status TEXT NOT NULL, -- 'success' | 'failed' | 'fallback'
  error_type TEXT,
  error_message TEXT,
  metadata JSON,
  created_at TIMESTAMP DEFAULT NOW()
);
```

## 🎨 User Interface

### AI Providers Page (`/settings/ai-providers`)

**Features:**
- Provider health status dashboard
- Enable/disable providers
- Test provider connections
- Reorder provider priority
- View usage statistics

### API Key Manager (`/settings/api-keys`)

**Features:**
- Add/edit/delete personal keys
- Test key validity
- View key usage history
- Security warnings and guidance
- Provider-specific instructions

### Fallback Dialog

**Triggers:**
- All app providers fail
- No user keys available
- User chooses to use personal key

**Options:**
- Retry request
- Use personal key
- Add new key
- Provider settings

## 🔧 API Endpoints

### Provider Management

```typescript
GET /api/ai/providers              // List all providers
POST /api/ai/providers             // Add new provider
PATCH /api/ai/providers/:id        // Update provider
DELETE /api/ai/providers/:id      // Delete provider
POST /api/ai/providers/:id/test     // Test provider
```

### User Key Management

```typescript
GET /api/ai/user-keys              // List user keys
POST /api/ai/user-keys              // Add new key
PATCH /api/ai/user-keys/:id         // Update key
DELETE /api/ai/user-keys/:id       // Delete key
POST /api/ai/user-keys/:id/test     // Test key
```

### AI Generation

```typescript
POST /api/ai/generate               // Generate with failover
```

**Response Format:**
```typescript
{
  error: {
    type: 'rate_limit' | 'quota_exceeded' | 'insufficient_credits',
    message: 'Human readable error',
    code: 'ERROR_CODE',
    retryable: boolean,
    fallbackRecommended: boolean,
    provider: 'anthropic',
    hasUserKeys: boolean,
    fallbackOptions: {
      retry: boolean,
      useUserKey: boolean,
      addUserKey: boolean
    }
  }
}
```

## 🧪 Testing Strategy

### Unit Tests

```typescript
// Provider Router Tests
describe('AIProviderRouter', () => {
  it('should route to primary provider', async () => {})
  it('should failover on primary failure', async () => {})
  it('should use user key as fallback', async () => {})
  it('should respect circuit breaker', async () => {})
})

// Adapter Tests
describe('AnthropicAdapter', () => {
  it('should validate API key', async () => {})
  it('should handle rate limits', async () => {})
  it('should parse streaming responses', async () => {})
})
```

### Integration Tests

```typescript
// End-to-end failover flow
describe('AI Generation Failover', () => {
  it('should failover from primary to secondary', async () => {})
  it('should fallback to user keys', async () => {})
  it('should show appropriate error dialog', async () => {})
})
```

### Load Testing

```typescript
// Performance under load
describe('Provider Router Performance', () => {
  it('should handle 100 concurrent requests', async () => {})
  it('should maintain response times under load', async () => {})
})
```

## 📈 Monitoring & Analytics

### Key Metrics

- **Success Rate**: Provider success percentage
- **Response Time**: Average response time per provider
- **Error Rate**: Error frequency by type
- **Fallback Rate**: How often fallbacks are used
- **User Key Usage**: Personal key adoption

### Health Checks

```typescript
// Provider health monitoring
interface ProviderHealth {
  status: 'healthy' | 'degraded' | 'failed'
  lastSuccess: Date
  lastFailure: Date
  consecutiveFailures: number
  averageResponseTime: number
  errorRate: number
}
```

### Alerting

- **Provider Outages**: Immediate alerts
- **High Error Rates**: Threshold-based alerts
- **Circuit Breaker Events**: Automatic notifications
- **User Key Issues**: Security alerts

## 🚀 Deployment Considerations

### Environment Variables

```bash
# Primary Provider Configuration
ANTHROPIC_API_KEY=sk-ant-...
OPENAI_API_KEY=sk-openai-...
GOOGLE_API_KEY=AIza...

# Security
ENCRYPTION_KEY=32-character-encryption-key
JWT_SECRET=your-jwt-secret

# Rate Limiting
RATE_LIMIT_REQUESTS_PER_MINUTE=60
RATE_LIMIT_TOKENS_PER_MINUTE=40000

# Circuit Breaker
CIRCUIT_BREAKER_THRESHOLD=5
CIRCUIT_BREAKER_COOLDOWN_MS=300000
```

### Database Migrations

```sql
-- Run Prisma migrations
npx prisma migrate dev

-- Seed initial providers
npx prisma db seed
```

### Monitoring Setup

```typescript
// Health check endpoint
app.get('/health', async (req, res) => {
  const health = await providerRouter.getProviderStatus()
  res.json({ status: 'healthy', providers: health })
})
```

## 🔄 Future Enhancements

### Phase 2 Features

1. **Multi-Model Support**
   - GPT-4, Claude-3.5, Gemini Pro
   - Model-specific routing
   - Cost optimization

2. **Advanced Analytics**
   - Cost tracking per user
   - Usage patterns analysis
   - Provider performance comparison

3. **Provider Marketplace**
   - Community-contributed providers
   - Provider ratings and reviews
   - Automatic provider discovery

### Phase 3 Features

1. **Smart Routing**
   - ML-based provider selection
   - Dynamic load balancing
   - Predictive failover

2. **Cost Optimization**
   - Token usage optimization
   - Provider cost comparison
   - Budget management

3. **Enterprise Features**
   - Team key management
   - Role-based access
   - Compliance reporting

## 📚 Best Practices

### For Developers

1. **Always use the provider router** - Never call providers directly
2. **Handle ProviderError appropriately** - Use fallback options
3. **Log all provider interactions** - For debugging and analytics
4. **Test failover scenarios** - Ensure resilience

### For Operations

1. **Monitor provider health** - Set up alerts for outages
2. **Rotate API keys regularly** - Security best practice
3. **Backup user keys** - Prevent data loss
4. **Review usage patterns** - Optimize costs

### For Users

1. **Add personal API keys** - Ensure reliability
2. **Monitor key usage** - Check for unusual activity
3. **Keep keys updated** - Replace compromised keys
4. **Use provider-specific keys** - Better performance

## 🆘 Troubleshooting

### Common Issues

1. **Provider Not Responding**
   - Check API key validity
   - Verify provider status
   - Review rate limits

2. **Fallback Not Working**
   - Ensure user keys are active
   - Check key permissions
   - Verify encryption setup

3. **High Error Rates**
   - Review provider health
   - Check rate limits
   - Monitor circuit breakers

### Debug Mode

```typescript
// Enable debug logging
process.env.AI_PROVIDER_DEBUG = 'true'

// Detailed error information
const error = await providerRouter.routeRequest(request, context)
console.log('Provider routing details:', error)
```

## 📞 Support

For issues with the AI Provider Resilience System:

1. **Check the health dashboard** - `/settings/ai-providers`
2. **Review error logs** - Check request logs for patterns
3. **Test provider connections** - Use built-in test functionality
4. **Contact support** - Include error details and provider status

---

This system provides a robust, scalable foundation for AI generation with multiple providers, automatic failover, and user-owned key fallback. It's designed to grow with your application while maintaining high availability and security.
