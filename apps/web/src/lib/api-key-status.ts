// API Key Status Monitoring and Management System

export interface APIKeyStatus {
  id: string;
  provider: string;
  keyType: 'app_managed' | 'user_owned';
  status: 'active' | 'rate_limited' | 'expired' | 'invalid' | 'quota_exceeded';
  lastUsed: Date;
  errorCount: number;
  lastError?: string;
  rateLimitReset?: Date;
  quotaInfo?: {
    used: number;
    limit: number;
    reset: Date;
  };
}

export interface ProviderStatus {
  provider: string;
  availableKeys: number;
  activeKeys: number;
  totalRequests: number;
  successRate: number;
  averageResponseTime: number;
  lastUsed: Date;
}

class APIKeyStatusManager {
  private static statusStore = new Map<string, APIKeyStatus>();
  private static providerStats = new Map<string, ProviderStatus>();
  
  // Update key status after API call
  static updateKeyStatus(
    keyId: string,
    provider: string,
    keyType: 'app_managed' | 'user_owned',
    success: boolean,
    error?: any
  ): void {
    const existing = this.statusStore.get(keyId);
    const now = new Date();
    
    if (existing) {
      existing.lastUsed = now;
      if (!success) {
        existing.errorCount += 1;
        existing.lastError = error?.message || 'Unknown error';
        
        // Determine status based on error type
        if (error?.status === 429) {
          existing.status = 'rate_limited';
          existing.rateLimitReset = new Date(now.getTime() + 60000); // 1 minute
        } else if (error?.status === 401 || error?.status === 403) {
          existing.status = 'invalid';
        } else if (error?.message?.includes('quota')) {
          existing.status = 'quota_exceeded';
        } else {
          existing.status = 'active'; // Reset to active for other errors
        }
      } else {
        existing.status = 'active';
        existing.errorCount = Math.max(0, existing.errorCount - 1); // Decay error count
      }
    } else {
      // Create new status entry
      const status: APIKeyStatus = {
        id: keyId,
        provider,
        keyType,
        status: success ? 'active' : (error?.status === 429 ? 'rate_limited' : 'invalid'),
        lastUsed: now,
        errorCount: success ? 0 : 1,
        lastError: success ? undefined : error?.message
      };
      
      if (error?.status === 429) {
        status.rateLimitReset = new Date(now.getTime() + 60000);
      }
      
      this.statusStore.set(keyId, status);
    }
    
    // Update provider statistics
    this.updateProviderStats(provider, success);
  }
  
  // Update provider-level statistics
  private static updateProviderStats(provider: string, success: boolean): void {
    const existing = this.providerStats.get(provider);
    const now = new Date();
    
    if (existing) {
      existing.totalRequests += 1;
      existing.lastUsed = now;
      
      // Update success rate with exponential moving average
      const alpha = 0.1; // Smoothing factor
      const currentSuccess = success ? 1 : 0;
      existing.successRate = alpha * currentSuccess + (1 - alpha) * existing.successRate;
    } else {
      this.providerStats.set(provider, {
        provider,
        availableKeys: 1,
        activeKeys: success ? 1 : 0,
        totalRequests: 1,
        successRate: success ? 1 : 0,
        averageResponseTime: 0,
        lastUsed: now
      });
    }
  }
  
  // Get best available key for a provider
  static getBestKey(
    provider: string,
    userKeys: Array<{ id: string; provider: string }>,
    appKeyAvailable: boolean
  ): { keyId: string; keyType: 'app_managed' | 'user_owned' } | null {
    const now = new Date();
    const candidates: Array<{ keyId: string; keyType: 'app_managed' | 'user_owned'; priority: number }> = [];
    
    // Check user keys
    for (const userKey of userKeys) {
      const status = this.statusStore.get(userKey.id);
      
      if (!status || this.isKeyAvailable(status, now)) {
        // Priority: active > recently failed > rate limited (if reset passed)
        let priority = 100;
        
        if (status) {
          if (status.status === 'rate_limited' && status.rateLimitReset && status.rateLimitReset > now) {
            priority = 10; // Low priority for rate limited keys
          } else if (status.errorCount > 0) {
            priority = 50 - Math.min(status.errorCount * 10, 40); // Reduce priority based on errors
          }
        }
        
        candidates.push({ keyId: userKey.id, keyType: 'user_owned', priority });
      }
    }
    
    // Check app-managed key
    if (appKeyAvailable) {
      const appKeyId = `${provider}_app_managed`;
      const status = this.statusStore.get(appKeyId);
      
      if (!status || this.isKeyAvailable(status, now)) {
        let priority = 80; // Lower priority than user keys
        
        if (status) {
          if (status.status === 'rate_limited' && status.rateLimitReset && status.rateLimitReset > now) {
            priority = 5;
          } else if (status.errorCount > 0) {
            priority = 40 - Math.min(status.errorCount * 10, 30);
          }
        }
        
        candidates.push({ keyId: appKeyId, keyType: 'app_managed', priority });
      }
    }
    
    // Sort by priority and return the best candidate
    candidates.sort((a, b) => b.priority - a.priority);
    return candidates.length > 0 ? candidates[0] : null;
  }
  
  // Check if a key is available for use
  private static isKeyAvailable(status: APIKeyStatus, now: Date): boolean {
    switch (status.status) {
      case 'active':
        return true;
      case 'rate_limited':
        return status.rateLimitReset ? status.rateLimitReset <= now : true;
      case 'quota_exceeded':
        return status.quotaInfo ? status.quotaInfo.reset <= now : true;
      case 'expired':
      case 'invalid':
        return false;
      default:
        return true;
    }
  }
  
  // Get provider ranking for fallback selection
  static getProviderRanking(): Array<{ provider: string; score: number }> {
    const rankings = Array.from(this.providerStats.values()).map(stats => ({
      provider: stats.provider,
      score: this.calculateProviderScore(stats)
    }));
    
    return rankings.sort((a, b) => b.score - a.score);
  }
  
  // Calculate provider score for ranking
  private static calculateProviderScore(stats: ProviderStatus): number {
    const successRateWeight = 0.5;
    const availabilityWeight = 0.3;
    const recencyWeight = 0.2;
    
    // Success rate component (0-100)
    const successScore = stats.successRate * 100;
    
    // Availability component (0-100)
    const availabilityScore = stats.availableKeys > 0 ? (stats.activeKeys / stats.availableKeys) * 100 : 0;
    
    // Recency component (0-100) - more recent usage gets higher score
    const hoursSinceLastUse = (Date.now() - stats.lastUsed.getTime()) / (1000 * 60 * 60);
    const recencyScore = Math.max(0, 100 - hoursSinceLastUse * 2);
    
    return (
      successScore * successRateWeight +
      availabilityScore * availabilityWeight +
      recencyScore * recencyWeight
    );
  }
  
  // Get status for all keys
  static getAllKeyStatuses(): APIKeyStatus[] {
    return Array.from(this.statusStore.values());
  }
  
  // Get status for all providers
  static getAllProviderStatuses(): ProviderStatus[] {
    return Array.from(this.providerStats.values());
  }
  
  // Reset status for a key (useful for manual intervention)
  static resetKeyStatus(keyId: string): void {
    const status = this.statusStore.get(keyId);
    if (status) {
      status.status = 'active';
      status.errorCount = 0;
      status.lastError = undefined;
      status.rateLimitReset = undefined;
    }
  }
  
  // Cleanup old status data
  static cleanup(): void {
    const cutoff = new Date(Date.now() - 24 * 60 * 60 * 1000); // 24 hours ago
    
    for (const [keyId, status] of this.statusStore.entries()) {
      if (status.lastUsed < cutoff && status.status === 'active' && status.errorCount === 0) {
        this.statusStore.delete(keyId);
      }
    }
  }
}

export default APIKeyStatusManager;
