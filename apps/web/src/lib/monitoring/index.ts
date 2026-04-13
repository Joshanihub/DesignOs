// Unified monitoring system combining Sentry and PostHog
import { captureError, captureMessage, setUser as setSentryUser, clearUser as clearSentryUser } from './sentry';
import { analytics } from './posthog';

// Helper functions for user identification and reset
const identifyUser = (user_id: string, properties?: Record<string, any>) => {
  if (typeof window !== 'undefined' && analytics) {
    (analytics as any).identify(user_id, properties);
  }
};

const reset = () => {
  if (typeof window !== 'undefined' && analytics) {
    (analytics as any).reset();
  }
};

// Main monitoring class
export class MonitoringSystem {
  // User management
  static setUser(user: {
    id: string;
    email: string;
    plan?: string;
    organizationId?: string;
    organizationName?: string;
    role?: string;
    signupDate?: string;
    lastLogin?: string;
    preferences?: Record<string, any>;
  }) {
    // Set user in Sentry
    setSentryUser(user);
    
    // Set user in PostHog
    identifyUser(user.id, {
      email: user.email,
      plan: user.plan,
      organizationId: user.organizationId,
      organizationName: user.organizationName,
      role: user.role,
      signupDate: user.signupDate,
      lastLogin: user.lastLogin,
      preferences: user.preferences,
    });
  }

  static clearUser() {
    clearSentryUser();
    reset();
  }

  // Error tracking
  static trackError(error: Error, context?: {
    user?: { id: string; email: string; plan: string };
    tags?: Record<string, string>;
    extra?: Record<string, any>;
    level?: 'fatal' | 'error' | 'warning' | 'info' | 'debug';
    component?: string;
    action?: string;
    user_message?: string;
    error_code?: string;
    is_handled?: boolean;
  }) {
    // Track in Sentry for detailed error analysis
    captureError(error, context);
    
    // Track in PostHog for analytics and user impact
    analytics.trackError(error.name, context?.component || 'unknown', {
      error_message: error.message,
      error_code: context?.error_code,
      is_handled: context?.is_handled,
      action: context?.action,
      user_message: context?.user_message,
    });
  }

  // Performance monitoring
  static trackPerformance(metric: string, value: number, properties?: {
    unit?: string;
    context?: string;
    threshold?: number;
    page?: string;
    component?: string;
    endpoint?: string;
  }) {
    analytics.trackPerformance(metric, value, properties);
  }

  // AI generation tracking
  static trackAIGeneration(properties: {
    prompt_length: number;
    response_length?: number;
    model: string;
    quality_score?: number;
    generation_time_ms?: number;
    tokens_used?: number;
    success: boolean;
    error_type?: string;
    prompt_category?: string;
    response_format?: string;
    cost_usd?: number;
  }) {
    analytics.trackAIGeneration(properties.prompt_length?.toString() || '0', properties.model || 'unknown', properties.tokens_used || 0, {
        response_length: properties.response_length,
        quality_score: properties.quality_score,
        generation_time_ms: properties.generation_time_ms,
        success: properties.success,
        error_type: properties.error_type,
        prompt_category: properties.prompt_category,
        response_format: properties.response_format,
        cost_usd: properties.cost_usd,
      });
  }

  // Project tracking
  static trackProjectAction(action: 'created' | 'updated' | 'deleted' | 'shared' | 'exported' | 'published', properties: {
    project_id?: string;
    project_type?: string;
    framework?: string;
    design_mode?: string;
    export_format?: string;
    file_size?: number;
    is_public?: boolean;
  }) {
    analytics.trackProjectAction(action, properties.project_id || 'unknown', properties);
  }

  // User engagement tracking
  static trackEngagement(action: 'login' | 'logout' | 'signup' | 'upgrade' | 'downgrade' | 'cancel', properties?: {
    method?: string;
    plan_from?: string;
    plan_to?: string;
    reason?: string;
    session_duration_ms?: number;
    features_used?: string[];
    payment_method?: string;
    promotion_code?: string;
    trial_length_days?: number;
  }) {
    analytics.trackEngagement(action, properties?.session_duration_ms || 0, properties);
  }

  // Feature usage tracking
  static trackFeatureUsage(feature: string, action: string, properties?: {
    component?: string;
    duration_ms?: number;
    success?: boolean;
    error_type?: string;
    parameters?: Record<string, any>;
    user_plan?: string;
  }) {
    analytics.trackFeature(feature, properties);
  }

  // Conversion tracking
  static trackConversion(conversionType: 'signup' | 'upgrade' | 'trial_start' | 'trial_end', properties?: {
    value?: number;
    currency?: string;
    plan?: string;
    trial_length_days?: number;
    payment_method?: string;
    promotion_code?: string;
    annual_billing?: boolean;
  }) {
    analytics.trackRevenue(properties?.value || 0, properties?.currency || 'USD', {
      conversion_type: conversionType,
      plan: properties?.plan,
      trial_length_days: properties?.trial_length_days,
      payment_method: properties?.payment_method,
      promotion_code: properties?.promotion_code,
      annual_billing: properties?.annual_billing,
    });
  }

  // Search tracking
  static trackSearch(query: string, results?: {
    count?: number;
    clicked_result_index?: number;
    search_time_ms?: number;
    filters?: Record<string, any>;
    search_type?: string;
    category?: string;
  }) {
    analytics.trackSearch(query, results?.count || 0, {
      clicked_result_index: results?.clicked_result_index,
      search_time_ms: results?.search_time_ms,
      filters: results?.filters,
      search_type: results?.search_type,
      category: results?.category,
    });
  }

  // Page view tracking
  static trackPageView(url?: string, properties?: {
    title?: string;
    path?: string;
    referrer?: string;
    user_agent?: string;
    screen_size?: { width: number; height: number };
    device_type?: 'desktop' | 'tablet' | 'mobile';
  }) {
    analytics.page(url || 'unknown', properties);
  }

  // Custom event tracking
  static trackCustomEvent(eventName: string, properties: Record<string, any>, context?: {
    user?: { id: string; email: string; plan: string };
    groups?: { organization: string; project: string };
    value?: number;
    currency?: string;
  }) {
    // Track in PostHog
    analytics.track(eventName, {
      ...properties,
      timestamp: new Date().toISOString(),
      version: process.env.npm_package_version || 'unknown',
      environment: process.env.NODE_ENV || 'development',
    });

    // Track in Sentry if it's an error event
    if (eventName.includes('error') || eventName.includes('failure')) {
      const error = new Error(properties.error_message || eventName);
      captureError(error, context || {});
    }
  }

  // Feature flag checking
  static isFeatureEnabled(featureKey: string): boolean {
    return analytics.isFeatureEnabled?.(featureKey) || false;
  }

  // Get feature flag value
  static getFeatureFlag(featureKey: string, defaultValue: any = false): any {
    return analytics.getFeatureFlag?.(featureKey) ?? defaultValue;
  }

  // Session recording control
  static startSessionRecording() {
    analytics.startSessionRecording();
  }

  static stopSessionRecording() {
    analytics.stopSessionRecording();
  }

  // Get session replay URL
  static getSessionReplayUrl(): string | null {
    return analytics.getSessionReplayUrl();
  }
}

// Export the monitoring system
export const monitoring = MonitoringSystem;
