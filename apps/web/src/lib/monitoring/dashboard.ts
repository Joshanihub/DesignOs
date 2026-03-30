import { captureError, captureMessage, setUser as setSentryUser, clearUser as clearSentryUser } from './sentry';
import { analytics } from './posthog';

// Unified monitoring dashboard combining error tracking and analytics
export class MonitoringDashboard {
  private static instance: MonitoringDashboard;
  
  private constructor() {
    // Private constructor for singleton
  }
  
  public static getInstance(): MonitoringDashboard {
    if (!MonitoringDashboard.instance) {
      MonitoringDashboard.instance = new MonitoringDashboard();
    }
    return MonitoringDashboard.instance;
  }

  // User management - syncs both Sentry and PostHog
  setUser(user: {
    id: string;
    email: string;
    plan: string;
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
    analytics.identify(user.id, {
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

  // Clear user data from both systems
  clearUser() {
    clearSentryUser();
    analytics.reset();
  }

  // Error tracking with both systems
  trackError(error: Error, context?: {
    user?: { id: string; email: string; plan: string };
    tags?: Record<string, string>;
    extra?: Record<string, any>;
    level?: 'fatal' | 'error' | 'warning' | 'info' | 'debug';
    fingerprint?: string[];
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
  trackPerformance(metric: string, value: number, properties?: {
    unit?: string;
    context?: string;
    threshold?: number;
    page?: string;
    component?: string;
    endpoint?: string;
    query_time?: number;
    response_size?: number;
  }) {
    // Track in PostHog for performance metrics
    analytics.trackPerformance(metric, value, properties);
  }

  // AI generation tracking
  trackAIGeneration(prompt: string, model: string, properties: {
    prompt_length?: number;
    response_length?: number;
    quality_score?: number;
    generation_time_ms?: number;
    tokens_used?: number;
    success: boolean;
    error_type?: string;
    prompt_category?: string;
    response_format?: string;
    cost_usd?: number;
  }) {
    analytics.trackAIGeneration(properties.prompt_length?.toString() || '0', model || 'unknown', properties.tokens_used || 0, {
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
  trackProjectAction(action: 'created' | 'updated' | 'deleted' | 'shared' | 'exported' | 'published', properties: {
    project_id?: string;
    project_type?: string;
    framework?: string;
    design_mode?: string;
    export_format?: string;
    file_size?: number;
    is_public?: boolean;
    component_count?: number;
    collaboration_enabled?: boolean;
  }) {
    analytics.trackProjectAction(action, properties.project_id || 'unknown', properties);
  }

  // User engagement tracking
  trackEngagement(action: 'login' | 'logout' | 'signup' | 'upgrade' | 'downgrade' | 'cancel', properties: {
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
    analytics.trackEngagement(action, properties.session_duration_ms || 0, properties);
  }

  // Feature usage tracking
  trackFeatureUsage(feature: string, action: string, properties: {
    component?: string;
    duration_ms?: number;
    success?: boolean;
    error_type?: string;
    parameters?: Record<string, any>;
    user_plan?: string;
    feature_version?: string;
  }) {
    analytics.trackFeature(feature, properties);
  }

  // Conversion tracking
  trackConversion(conversionType: 'signup' | 'upgrade' | 'trial_start' | 'trial_end', properties: {
    value?: number;
    currency?: string;
    plan?: string;
    trial_length_days?: number;
    payment_method?: string;
    promotion_code?: string;
    annual_billing?: boolean;
  }) {
    analytics.trackRevenue(properties.value || 0, properties.currency || 'USD', {
      conversion_type: conversionType,
      plan: properties?.plan,
      trial_length_days: properties?.trial_length_days,
      payment_method: properties?.payment_method,
      promotion_code: properties?.promotion_code,
      annual_billing: properties?.annual_billing,
    });
  }

  // Search tracking
  trackSearch(query: string, results: {
    count?: number;
    clicked_result_index?: number;
    search_time_ms?: number;
    filters?: Record<string, any>;
    search_type?: string;
    category?: string;
  }) {
    analytics.trackSearch(query, results.count || 0, {
      clicked_result_index: results?.clicked_result_index,
      search_time_ms: results?.search_time_ms,
      filters: results?.filters,
      search_type: results?.search_type,
      category: results?.category,
    });
  }

  // Form tracking
  trackFormInteraction(formName: string, action: 'submit' | 'validation_error' | 'abandon', properties: {
    field_errors?: Record<string, string>;
    completion_percentage?: number;
    time_spent_ms?: number;
    form_type?: string;
    step?: string;
    total_steps?: number;
  }) {
    analytics.trackFormInteraction(formName, action, properties);
  }

  // API usage tracking
  trackAPIUsage(endpoint: string, method: string, status: number, duration: number, properties: {
    request_size?: number;
    response_size?: number;
    user_id?: string;
    request_id?: string;
    error_type?: string;
    rate_limited?: boolean;
  }) {
    analytics.trackAPIUsage(endpoint, method, status, duration, {
      request_size: properties?.request_size,
      response_size: properties?.response_size,
      error_type: properties?.error_type,
      rate_limited: properties?.rate_limited,
    });
  }

  // Security event tracking
  trackSecurityEvent(event: string, severity: 'low' | 'medium' | 'high' | 'critical', properties: {
    ip_address?: string;
    user_agent?: string;
    user_id?: string;
    blocked?: boolean;
    reason?: string;
    category?: string;
  }) {
    analytics.trackSecurityEvent(event, severity, {
      ip_address: properties?.ip_address,
      user_agent: properties?.user_agent,
      user_id: properties?.user_id,
      blocked: properties?.blocked,
      reason: properties?.reason,
      category: properties?.category,
    });
  }

  // System health tracking
  trackSystemHealth(status: 'healthy' | 'unhealthy' | 'degraded', metrics: {
    cpu_usage?: number;
    memory_usage?: number;
    disk_usage?: number;
    database_connections?: number;
    response_time_ms?: number;
    error_rate?: number;
    uptime_percentage?: number;
  }) {
    analytics.trackPerformance('system_health', status === 'healthy' ? 100 : 0, {
      context: 'system_monitoring',
      cpu_usage: metrics.cpu_usage,
      memory_usage: metrics.memory_usage,
      disk_usage: metrics.disk_usage,
      database_connections: metrics.database_connections,
      response_time_ms: metrics.response_time_ms,
      error_rate: metrics.error_rate,
      uptime_percentage: metrics.uptime_percentage,
    });
  }

  // Custom event tracking
  trackCustomEvent(eventName: string, properties: Record<string, any>, context?: {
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
      captureError(error, {
        tags: {},
        extra: {},
        user: context?.user,
      });
    }
  }

  // Page view tracking
  trackPageView(url?: string, properties?: {
    title?: string;
    path?: string;
    referrer?: string;
    search_params?: Record<string, string>;
    user_agent?: string;
    screen_size?: { width: number; height: number };
    device_type?: 'desktop' | 'tablet' | 'mobile';
  }) {
    analytics.page(url || 'unknown', properties);
  }

  // Funnel tracking
  trackFunnel(funnelName: string, step: string, properties?: {
    completed?: boolean;
    step_number?: number;
    total_steps?: number;
    time_spent_ms?: number;
    error_message?: string;
  }) {
    analytics.trackFunnel(funnelName, step, properties);
  }

  // A/B test tracking
  trackExperiment(experimentName: string, variation: string, properties?: {
    enrolled?: boolean;
    success?: boolean;
    metric_value?: number;
  }) {
    analytics.trackExperiment(experimentName, variation, properties);
  }

  // Feature flag checking
  isFeatureEnabled(featureKey: string): boolean {
    return analytics.isFeatureEnabled(featureKey) || false;
  }

  // Get feature flag value
  getFeatureFlag(featureKey: string, defaultValue: any = false): any {
    return analytics.getFeatureFlag(featureKey);
  }

  // Session recording control
  startSessionRecording() {
    analytics.startSessionRecording();
  }

  stopSessionRecording() {
    analytics.stopSessionRecording();
  }

  // Get session replay URL
  getSessionReplayUrl(): string | null {
    return analytics.getSessionReplayUrl();
  }

  // Heatmap tracking
  trackHeatmap(element: string, x: number, y: number, properties?: {
    element_type?: string;
    page_section?: string;
    click_type?: string;
  }) {
    analytics.trackHeatmap(element, x, y, properties);
  }

  // Scroll depth tracking
  trackScrollDepth(depth: number, properties?: {
    max_depth?: number;
    page_height?: number;
    viewport_height?: number;
  }) {
    analytics.trackScrollDepth(depth, properties);
  }

  // Time on page tracking
  trackTimeOnPage(duration: number, page: string, properties?: {
    engaged?: boolean;
    interactions?: number;
    bounce?: boolean;
  }) {
    analytics.trackTimeOnPage(duration, page, properties);
  }

  // Export tracking
  trackExport(format: string, projectId: string, properties: {
    file_size?: number;
    download_time_ms?: number;
    success?: boolean;
    error_type?: string;
    components_included?: string[];
  }) {
    analytics.trackExport(format, projectId, {
      file_size: properties?.file_size,
      download_time_ms: properties?.download_time_ms,
      success: properties?.success,
      error_type: properties?.error_type,
      components_included: properties?.components_included,
    });
  }

  // Share tracking
  trackShare(platform: string, content: string, properties?: {
    content_type?: string;
    project_id?: string;
    public?: boolean;
    click_count?: number;
  }) {
    analytics.trackShare(platform, content, {
      content_type: properties?.content_type,
      project_id: properties?.project_id,
      public: properties?.public,
      click_count: properties?.click_count,
    });
  }

  // Feedback tracking
  trackFeedback(type: string, rating: number, comment?: string, properties?: {
    category?: string;
    feature?: string;
    user_agent?: string;
    screenshot_url?: string;
    contact_email?: string;
  }) {
    analytics.trackFeedback(type, rating, comment, properties);
  }

  // Retention tracking
  trackRetention(day: number, properties?: {
    active_users?: number;
    returning_users?: number;
    new_users?: number;
    cohort?: string;
  }) {
    analytics.trackRetention(day, properties);
  }

  // Churn tracking
  trackChurn(reason: string, properties?: {
    plan?: string;
    usage_days?: number;
    last_active_date?: string;
    cancellation_type?: string;
    refund_amount?: number;
  }) {
    analytics.trackChurn(reason, {
      plan: properties?.plan,
      usage_days: properties?.usage_days,
      last_active_date: properties?.last_active_date,
      cancellation_type: properties?.cancellation_type,
      refund_amount: properties?.refund_amount,
    });
  }

  // Revenue tracking
  trackRevenue(amount: number, currency: string = 'USD', properties?: {
    product?: string;
    plan?: string;
    billing_cycle?: string;
    payment_method?: string;
    promotion_code?: string;
  }) {
    analytics.trackRevenue(amount, currency, {
      product: properties?.product,
      plan: properties?.plan,
      billing_cycle: properties?.billing_cycle,
      payment_method: properties?.payment_method,
      promotion_code: properties?.promotion_code,
    });
  }

  // Database operation tracking
  trackDatabaseOperation(operation: string, table: string, duration: number, properties?: {
    query_type?: string;
    rows_affected?: number;
    index_used?: string;
    cache_hit?: boolean;
    error_type?: string;
  }) {
    analytics.trackDatabaseOperation(operation, table, duration, {
      query_type: properties?.query_type,
      rows_affected: properties?.rows_affected,
      index_used: properties?.index_used,
      cache_hit: properties?.cache_hit,
      error_type: properties?.error_type,
    });
  }

  // Cache operation tracking
  trackCacheOperation(operation: string, key: string, hit: boolean, properties?: {
    cache_type?: string;
    ttl?: number;
    size_bytes?: number;
    eviction_reason?: string;
  }) {
    analytics.trackCacheOperation(operation, key, hit, {
      cache_type: properties?.cache_type,
      ttl: properties?.ttl,
      size_bytes: properties?.size_bytes,
      eviction_reason: properties?.eviction_reason,
    });
  }

  // Rate limiting tracking
  trackRateLimit(endpoint: string, limit: number, remaining: number, properties?: {
    window_seconds?: number;
    reset_time?: string;
    user_tier?: string;
  }) {
    analytics.trackRateLimit(endpoint, limit, remaining, {
      window_seconds: properties?.window_seconds,
      reset_time: properties?.reset_time,
      user_tier: properties?.user_tier,
    });
  }

  // Performance metrics tracking
  trackPerformanceMetrics(metrics: Record<string, number>, properties?: {
    page?: string;
    component?: string;
    user_agent?: string;
    connection_type?: string;
    server_region?: string;
  }) {
    Object.entries(metrics).forEach(([metric, value]) => {
      analytics.trackPerformance(metric, value, {
        context: properties?.page,
        component: properties?.component,
        user_agent: properties?.user_agent,
        connection_type: properties?.connection_type,
        server_region: properties?.server_region,
      });
    });
  }

  // User journey tracking
  trackUserJourney(journeyName: string, step: string, properties?: {
    completed?: boolean;
    duration_ms?: number;
    error_message?: string;
    next_step?: string;
  }) {
    analytics.trackUserJourney(journeyName, step, properties);
  }

  // Feature adoption tracking
  trackFeatureAdoption(featureName: string, adopted: boolean, properties?: {
    adoption_date?: string;
    usage_count?: number;
    user_segment?: string;
    feature_category?: string;
  }) {
    analytics.trackFeatureAdoption(featureName, adopted, {
      adoption_date: properties?.adoption_date,
      usage_count: properties?.usage_count,
      user_segment: properties?.user_segment,
      feature_category: properties?.feature_category,
    });
  }

  // User satisfaction tracking
  trackUserSatisfaction(score: number, feedback?: string, properties?: {
    category?: string;
    feature?: string;
    user_plan?: string;
    nps_score?: number;
    would_recommend?: boolean;
  }) {
    analytics.trackUserSatisfaction(score, feedback, {
      category: properties?.category,
      feature: properties?.feature,
      user_plan: properties?.user_plan,
      nps_score: properties?.nps_score,
      would_recommend: properties?.would_recommend,
    });
  }

  // Bug report tracking
  trackBugReport(severity: 'low' | 'medium' | 'high' | 'critical', description: string, properties?: {
    reproduction_steps?: string;
    expected_behavior?: string;
    actual_behavior?: string;
    environment?: string;
    user_agent?: string;
    screenshots?: string[];
    logs?: string;
  }) {
    analytics.trackBugReport(severity, description, {
      reproduction_steps: properties?.reproduction_steps,
      expected_behavior: properties?.expected_behavior,
      actual_behavior: properties?.actual_behavior,
      environment: properties?.environment,
      user_agent: properties?.user_agent,
      screenshots: properties?.screenshots,
      logs: properties?.logs,
    });
  }

  // Feature request tracking
  trackFeatureRequest(feature: string, priority: 'low' | 'medium' | 'high', properties?: {
    description?: string;
    use_case?: string;
    user_plan?: string;
    expected_benefit?: string;
  }) {
    analytics.trackFeatureRequest(feature, priority, {
      description: properties?.description,
      use_case: properties?.use_case,
      user_plan: properties?.user_plan,
      expected_benefit: properties?.expected_benefit,
    });
  }

  // User feedback tracking
  trackUserFeedback(type: string, rating: number, comment?: string, properties?: {
    category?: string;
    feature?: string;
    user_agent?: string;
    screenshot_url?: string;
    contact_email?: string;
    improvement_suggestions?: string;
  }) {
    analytics.trackUserFeedback(type, rating, comment, {
      category: properties?.category,
      feature: properties?.feature,
      user_agent: properties?.user_agent,
      screenshot_url: properties?.screenshot_url,
      contact_email: properties?.contact_email,
      improvement_suggestions: properties?.improvement_suggestions,
    });
  }

  // System health tracking
  trackSystemHealthStatus(status: 'healthy' | 'unhealthy' | 'degraded', metrics: {
    cpu_usage?: number;
    memory_usage?: number;
    disk_usage?: number;
    database_connections?: number;
    response_time_ms?: number;
    error_rate?: number;
    uptime_percentage?: number;
    services?: Record<string, 'up' | 'down' | 'degraded'>;
  }) {
    // Filter out services from metrics to pass only numeric values
    const { services, ...numericMetrics } = metrics;
    analytics.trackSystemHealth(status, numericMetrics);
  }

  // Deployment tracking
  trackDeployment(version: string, environment: string, properties?: {
    build_number?: string;
    commit_sha?: string;
    deploy_time_ms?: number;
    rollback?: boolean;
    features?: string[];
  }) {
    analytics.trackDeployment(version, environment, {
      build_number: properties?.build_number,
      commit_sha: properties?.commit_sha,
      deploy_time_ms: properties?.deploy_time_ms,
      rollback: properties?.rollback,
      features: properties?.features,
    });
  }

  // Error recovery tracking
  trackErrorRecovery(error: string, recovered: boolean, properties?: {
    recovery_method?: string;
    recovery_time_ms?: number;
    automatic?: boolean;
    user_action_required?: boolean;
  }) {
    analytics.track('error_recovery', {
      error,
      recovered,
      recovery_method: properties?.recovery_method,
      recovery_time_ms: properties?.recovery_time_ms,
      automatic: properties?.automatic,
      user_action_required: properties?.user_action_required,
    });
  }

  // User preferences tracking
  trackUserPreferences(preferences: Record<string, any>, properties?: {
    category?: string;
    updated_fields?: string[];
    theme?: string;
    language?: string;
    timezone?: string;
  }) {
    analytics.track('user_preferences_updated', {
      preferences,
      category: properties?.category,
      updated_fields: properties?.updated_fields,
      theme: properties?.theme,
      language: properties?.language,
      timezone: properties?.timezone,
    });
  }

  // Device info tracking
  trackDeviceInfo(device: Record<string, any>, properties?: {
    screen_resolution?: string;
    pixel_ratio?: number;
    color_depth?: number;
    touch_support?: boolean;
  }) {
    analytics.trackDeviceInfo(device, {
      screen_resolution: properties?.screen_resolution,
      pixel_ratio: properties?.pixel_ratio,
      color_depth: properties?.color_depth,
      touch_support: properties?.touch_support,
    });
  }

  // Browser info tracking
  trackBrowserInfo(browser: Record<string, any>, properties?: {
    engine?: string;
    version?: string;
    language?: string;
    cookies_enabled?: boolean;
    javascript_enabled?: boolean;
  }) {
    analytics.trackBrowserInfo(browser, {
      engine: properties?.engine,
      version: properties?.version,
      language: properties?.language,
      cookies_enabled: properties?.cookies_enabled,
      javascript_enabled: properties?.javascript_enabled,
    });
  }

  // Network info tracking
  trackNetworkInfo(network: Record<string, any>, properties?: {
    connection_type?: string;
    effective_type?: string;
    downlink?: number;
    rtt?: number;
    save_data?: boolean;
  }) {
    analytics.trackNetworkInfo(network, {
      connection_type: properties?.connection_type,
      effective_type: properties?.effective_type,
      downlink: properties?.downlink,
      rtt: properties?.rtt,
      save_data: properties?.save_data,
    });
  }

  // Location info tracking
  trackLocationInfo(location: string, properties?: {
    country?: string;
    region?: string;
    city?: string;
    timezone?: string;
    latitude?: number;
    longitude?: number;
  }) {
    analytics.track('location_info', {
      location,
      country: properties?.country,
      region: properties?.region,
      city: properties?.city,
      timezone: properties?.timezone,
      latitude: properties?.latitude,
      longitude: properties?.longitude,
    });
  }

  // Time zone tracking
  trackTimeZone(timeZone: string, properties?: {
    offset?: string;
    dst?: boolean;
    dst_offset?: string;
  }) {
    analytics.trackTimeZone(timeZone, {
      offset: properties?.offset,
      dst: properties?.dst,
      dst_offset: properties?.dst_offset,
    });
  }

  // Language tracking
  trackLanguage(language: string, properties?: {
    dialect?: string;
    locale?: string;
    rtl?: boolean;
  }) {
    analytics.trackLanguage(language, {
      dialect: properties?.dialect,
      locale: properties?.locale,
      rtl: properties?.rtl,
    });
  }

  // Screen size tracking
  trackScreenSize(width: number, height: number, properties?: {
    available_width?: number;
    available_height?: number;
    color_depth?: number;
    pixel_ratio?: number;
  }) {
    analytics.trackScreenSize(width, height, {
      available_width: properties?.available_width,
      available_height: properties?.available_height,
      color_depth: properties?.color_depth,
      pixel_ratio: properties?.pixel_ratio,
    });
  }

  // Viewport size tracking
  trackViewportSize(width: number, height: number, properties?: {
    scroll_width?: number;
    scroll_height?: number;
    device_pixel_ratio?: number;
  }) {
    analytics.trackViewportSize(width, height, {
      scroll_width: properties?.scroll_width,
      scroll_height: properties?.scroll_height,
      device_pixel_ratio: properties?.device_pixel_ratio,
    });
  }

  // Device orientation tracking
  trackDeviceOrientation(orientation: 'portrait' | 'landscape', properties?: {
    angle?: number;
    lock_type?: string;
  }) {
    analytics.track('device_orientation', {
      orientation,
      angle: properties?.angle,
      lock_type: properties?.lock_type,
    });
  }

  // Connection type tracking
  trackConnectionType(connectionType: string, properties?: {
    effective_type?: string;
    downlink?: number;
    rtt?: number;
    save_data?: boolean;
  }) {
    analytics.trackConnectionType(connectionType, {
      effective_type: properties?.effective_type,
      downlink: properties?.downlink,
      rtt: properties?.rtt,
      save_data: properties?.save_data,
    });
  }

  // Battery level tracking
  trackBatteryLevel(level: number, charging: boolean, properties?: {
    charging_time?: number;
    discharging_time?: number;
    battery_health?: number;
  }) {
    analytics.track('battery_level', {
      level,
      charging,
      charging_time: properties?.charging_time,
      discharging_time: properties?.discharging_time,
      battery_health: properties?.battery_health,
    });
  }

  // Memory usage tracking
  trackMemoryUsage(used: number, total: number, properties?: {
    limit?: number;
    pressure?: number;
    heap_used?: number;
    heap_total?: number;
  }) {
    analytics.track('memory_usage', {
      used,
      total,
      limit: properties?.limit,
      pressure: properties?.pressure,
      heap_used: properties?.heap_used,
      heap_total: properties?.heap_total,
    });
  }

  // CPU usage tracking
  trackCPUUsage(usage: number, properties?: {
    cores?: number;
    architecture?: string;
    temperature?: number;
    frequency?: number;
  }) {
    analytics.track('cpu_usage', {
      usage,
      cores: properties?.cores,
      architecture: properties?.architecture,
      temperature: properties?.temperature,
      frequency: properties?.frequency,
    });
  }

  // Storage usage tracking
  trackStorageUsage(used: number, total: number, properties?: {
    quota?: number;
    persistent?: number;
    temporary?: number;
  }) {
    analytics.track('storage_usage', {
      used,
      total,
      quota: properties?.quota,
      persistent: properties?.persistent,
      temporary: properties?.temporary,
    });
  }

  // Network latency tracking
  trackNetworkLatency(latency: number, properties?: {
    server?: string;
    endpoint?: string;
    connection_type?: string;
  }) {
    analytics.track('network_latency', {
      latency,
      server: properties?.server,
      endpoint: properties?.endpoint,
      connection_type: properties?.connection_type,
    });
  }

  // Page load time tracking
  trackPageLoadTime(loadTime: number, properties?: {
    dom_content_loaded?: number;
    dom_complete?: number;
    first_byte?: number;
    first_paint?: number;
    first_contentful_paint?: number;
    largest_contentful_paint?: number;
  }) {
    analytics.track('page_load_time', {
      load_time: loadTime,
      dom_content_loaded: properties?.dom_content_loaded,
      dom_complete: properties?.dom_complete,
      first_byte: properties?.first_byte,
      first_paint: properties?.first_paint,
      first_contentful_paint: properties?.first_contentful_paint,
      largest_contentful_paint: properties?.largest_contentful_paint,
    });
  }

  // API response time tracking
  trackAPIResponseTime(endpoint: string, responseTime: number, properties?: {
    method?: string;
    status?: number;
    cache_hit?: boolean;
    request_size?: number;
    response_size?: number;
  }) {
    analytics.track('api_response_time', {
      endpoint,
      response_time: responseTime,
      method: properties?.method,
      status: properties?.status,
      cache_hit: properties?.cache_hit,
      request_size: properties?.request_size,
      response_size: properties?.response_size,
    });
  }

  // Database query time tracking
  trackDatabaseQueryTime(query: string, queryTime: number, properties?: {
    table?: string;
    operation?: string;
    rows_returned?: number;
    index_used?: string;
    cache_hit?: boolean;
  }) {
    analytics.track('database_query_time', {
      query,
      query_time: queryTime,
      table: properties?.table,
      operation: properties?.operation,
      rows_returned: properties?.rows_returned,
      index_used: properties?.index_used,
      cache_hit: properties?.cache_hit,
    });
  }

  // Cache hit rate tracking
  trackCacheHitRate(key: string, hitRate: number, properties?: {
    cache_type?: string;
    total_requests?: number;
    cache_size?: number;
    eviction_policy?: string;
  }) {
    analytics.track('cache_hit_rate', {
      key,
      hit_rate: hitRate,
      cache_type: properties?.cache_type,
      total_requests: properties?.total_requests,
      cache_size: properties?.cache_size,
      eviction_policy: properties?.eviction_policy,
    });
  }

  // Error rate tracking
  trackErrorRate(endpoint: string, errorRate: number, properties?: {
    total_requests?: number;
    error_types?: string[];
    time_period?: string;
    user_segment?: string;
  }) {
    analytics.track('error_rate', {
      endpoint,
      errorRate,
      total_requests: properties?.total_requests,
      error_types: properties?.error_types,
      time_period: properties?.time_period,
      user_segment: properties?.user_segment,
    });
  }

  // Throughput tracking
  trackThroughput(metric: string, value: number, properties?: {
    unit?: string;
    time_period?: string;
    user_segment?: string;
    feature?: string;
  }) {
    analytics.track('throughput', {
      metric,
      value,
      unit: properties?.unit,
      time_period: properties?.time_period,
      user_segment: properties?.user_segment,
      feature: properties?.feature,
    });
  }

  // Availability tracking
  trackAvailability(service: string, available: boolean, properties?: {
    response_time?: number;
    error_message?: string;
    check_location?: string;
    monitor_type?: string;
  }) {
    analytics.track('availability', {
      service,
      available,
      response_time: properties?.response_time,
      error_message: properties?.error_message,
      check_location: properties?.check_location,
      monitor_type: properties?.monitor_type,
    });
  }

  // Uptime tracking
  trackUptime(service: string, uptime: number, properties?: {
    downtime?: number;
    time_period?: string;
    availability_percentage?: number;
    incidents?: number;
  }) {
    analytics.track('uptime', {
      service,
      uptime,
      downtime: properties?.downtime,
      time_period: properties?.time_period,
      availability_percentage: properties?.availability_percentage,
      incidents: properties?.incidents,
    });
  }

  // Downtime tracking
  trackDowntime(service: string, downtime: number, properties?: {
    reason?: string;
    duration?: number;
    affected_users?: number;
    severity?: 'low' | 'medium' | 'high' | 'critical';
    resolution_time?: number;
  }) {
    analytics.track('downtime', {
      service,
      downtime,
      reason: properties?.reason,
      duration: properties?.duration,
      affected_users: properties?.affected_users,
      severity: properties?.severity,
      resolution_time: properties?.resolution_time,
    });
  }

  // Response time distribution tracking
  trackResponseTimeDistribution(endpoint: string, responseTimes: number[], properties?: {
    percentiles?: Record<string, number>;
    sample_size?: number;
    time_period?: string;
  }) {
    analytics.track('response_time_distribution', {
      endpoint,
      response_times: responseTimes,
      percentiles: properties?.percentiles,
      sample_size: properties?.sample_size,
      time_period: properties?.time_period,
    });
  }

  // Error distribution tracking
  trackErrorDistribution(endpoint: string, errors: string[], properties?: {
    error_counts?: Record<string, number>;
    time_period?: string;
    user_segment?: string;
  }) {
    analytics.track('error_distribution', {
      endpoint,
      errors,
      error_counts: properties?.error_counts,
      time_period: properties?.time_period,
      user_segment: properties?.user_segment,
    });
  }

  // User behavior patterns tracking
  trackUserBehaviorPatterns(patterns: Record<string, any>, properties?: {
    session_duration?: number;
    page_views?: number;
    actions_per_session?: number;
    time_of_day?: string;
    day_of_week?: string;
  }) {
    analytics.track('user_behavior_patterns', {
      patterns,
      session_duration: properties?.session_duration,
      page_views: properties?.page_views,
      actions_per_session: properties?.actions_per_session,
      time_of_day: properties?.time_of_day,
      day_of_week: properties?.day_of_week,
    });
  }

  // Feature usage patterns tracking
  trackFeatureUsagePatterns(patterns: Record<string, any>, properties?: {
    most_used_features?: string[];
    least_used_features?: string[];
    feature_adoption_rates?: Record<string, number>;
    user_segment?: string;
  }) {
    analytics.track('feature_usage_patterns', {
      patterns,
      most_used_features: properties?.most_used_features,
      least_used_features: properties?.least_used_features,
      feature_adoption_rates: properties?.feature_adoption_rates,
      user_segment: properties?.user_segment,
    });
  }

  // User journey patterns tracking
  trackUserJourneyPatterns(patterns: Record<string, any>, properties?: {
      common_paths?: string[];
      drop_off_points?: string[];
      conversion_rates?: Record<string, number>;
      time_to_conversion?: Record<string, number>;
  }) {
    analytics.track('user_journey_patterns', {
      patterns,
      common_paths: properties?.common_paths,
      drop_off_points: properties?.drop_off_points,
      conversion_rates: properties?.conversion_rates,
      time_to_conversion: properties?.time_to_conversion,
    });
  }

  // Conversion patterns tracking
  trackConversionPatterns(patterns: Record<string, any>, properties?: {
    conversion_funnel?: string[];
    best_performing_channels?: string[];
    average_order_value?: number;
    customer_lifetime_value?: number;
  }) {
    analytics.track('conversion_patterns', {
      patterns,
      conversion_funnel: properties?.conversion_funnel,
      best_performing_channels: properties?.best_performing_channels,
      average_order_value: properties?.average_order_value,
      customer_lifetime_value: properties?.customer_lifetime_value,
    });
  }

  // Retention patterns tracking
  trackRetentionPatterns(patterns: Record<string, any>, properties?: {
    cohort_retention?: Record<string, number>;
    average_session_duration?: number;
    churn_rate?: number;
    repeat_purchase_rate?: number;
  }) {
    analytics.track('retention_patterns', {
      patterns,
      cohort_retention: properties?.cohort_retention,
      average_session_duration: properties?.average_session_duration,
      churn_rate: properties?.churn_rate,
      repeat_purchase_rate: properties?.repeat_purchase_rate,
    });
  }

  // Churn patterns tracking
  trackChurnPatterns(patterns: Record<string, any>, properties?: {
    churn_reasons?: Record<string, number>;
    at_risk_users?: number;
    churn_prediction_accuracy?: number;
    intervention_effectiveness?: number;
  }) {
    analytics.track('churn_patterns', {
      patterns,
      churn_reasons: properties?.churn_reasons,
      at_risk_users: properties?.at_risk_users,
      churn_prediction_accuracy: properties?.churn_prediction_accuracy,
      intervention_effectiveness: properties?.intervention_effectiveness,
    });
  }

  // Revenue patterns tracking
  trackRevenuePatterns(patterns: Record<string, any>, properties?: {
    revenue_per_user?: number;
    revenue_per_feature?: Record<string, number>;
    monthly_recurring_revenue?: number;
    one_time_revenue?: number;
  }) {
    analytics.track('revenue_patterns', {
      patterns,
      revenue_per_user: properties?.revenue_per_user,
      revenue_per_feature: properties?.revenue_per_feature,
      monthly_recurring_revenue: properties?.monthly_recurring_revenue,
      one_time_revenue: properties?.one_time_revenue,
    });
  }

  // Cost patterns tracking
  trackCostPatterns(patterns: Record<string, any>, properties?: {
    cost_per_user?: number;
    cost_per_feature?: Record<string, number>;
    infrastructure_costs?: Record<string, number>;
    operational_costs?: Record<string, number>;
  }) {
    analytics.track('cost_patterns', {
      patterns,
      cost_per_user: properties?.cost_per_user,
      cost_per_feature: properties?.cost_per_feature,
      infrastructure_costs: properties?.infrastructure_costs,
      operational_costs: properties?.operational_costs,
    });
  }

  // Efficiency patterns tracking
  trackEfficiencyPatterns(patterns: Record<string, any>, properties?: {
    resource_utilization?: Record<string, number>;
    response_time_efficiency?: number;
    error_rate_efficiency?: number;
    throughput_efficiency?: number;
  }) {
    analytics.track('efficiency_patterns', {
      patterns,
      resource_utilization: properties?.resource_utilization,
      response_time_efficiency: properties?.response_time_efficiency,
      error_rate_efficiency: properties?.error_rate_efficiency,
      throughput_efficiency: properties?.throughput_efficiency,
    });
  }

  // Performance patterns tracking
  trackPerformancePatterns(patterns: Record<string, any>, properties?: {
    performance_trends?: Record<string, number>;
    bottlenecks?: string[];
    optimization_opportunities?: string[];
    user_impact?: Record<string, number>;
  }) {
    analytics.track('performance_patterns', {
      patterns,
      performance_trends: properties?.performance_trends,
      bottlenecks: properties?.bottlenecks,
      optimization_opportunities: properties?.optimization_opportunities,
      user_impact: properties?.user_impact,
    });
  }

  // Security patterns tracking
  trackSecurityPatterns(patterns: Record<string, any>, properties?: {
    attack_types?: Record<string, number>;
    blocked_attempts?: number;
    security_incidents?: Record<string, number>;
    vulnerability_scan_results?: Record<string, any>;
  }) {
    analytics.track('security_patterns', {
      patterns,
      attack_types: properties?.attack_types,
      blocked_attempts: properties?.blocked_attempts,
      security_incidents: properties?.security_incidents,
      vulnerability_scan_results: properties?.vulnerability_scan_results,
    });
  }

  // System health patterns tracking
  trackSystemHealthPatterns(patterns: Record<string, any>, properties?: {
    health_trends?: Record<string, string>;
    maintenance_windows?: Record<string, number>;
    incident_response_times?: Record<string, number>;
    uptime_trends?: Record<string, number>;
  }) {
    analytics.track('system_health_patterns', {
      patterns,
      health_trends: properties?.health_trends,
      maintenance_windows: properties?.maintenance_windows,
      incident_response_times: properties?.incident_response_times,
      uptime_trends: properties?.uptime_trends,
    });
  }
}

// Export singleton instance
export const monitoring = MonitoringDashboard.getInstance();

// Export convenient methods
export const {
  setUser,
  clearUser,
  trackError,
  trackPerformance,
  trackAIGeneration,
  trackProjectAction,
  trackEngagement,
  trackFeatureUsage,
  trackConversion,
  trackSearch,
  trackFormInteraction,
  trackAPIUsage,
  trackSecurityEvent,
  trackSystemHealthStatus,
  trackCustomEvent,
  trackPageView,
  trackFunnel,
  trackExperiment,
  isFeatureEnabled,
  getFeatureFlag,
  startSessionRecording,
  stopSessionRecording,
  getSessionReplayUrl,
  trackHeatmap,
  trackScrollDepth,
  trackTimeOnPage,
  trackExport,
  trackShare,
  trackFeedback,
  trackRetention,
  trackChurn,
  trackRevenue,
  trackDatabaseOperation,
  trackCacheOperation,
  trackRateLimit,
  trackPerformanceMetrics,
  trackUserJourney,
  trackFeatureAdoption,
  trackUserSatisfaction,
  trackBugReport,
  trackFeatureRequest,
  trackUserFeedback,
  trackDeployment,
  trackErrorRecovery,
  trackUserPreferences,
  trackDeviceInfo,
  trackBrowserInfo,
  trackNetworkInfo,
  trackLocationInfo,
  trackTimeZone,
  trackLanguage,
  trackScreenSize,
  trackViewportSize,
  trackDeviceOrientation,
  trackConnectionType,
  trackBatteryLevel,
  trackMemoryUsage,
  trackCPUUsage,
  trackStorageUsage,
  trackNetworkLatency,
  trackPageLoadTime,
  trackAPIResponseTime,
  trackDatabaseQueryTime,
  trackCacheHitRate,
  trackErrorRate,
  trackThroughput,
  trackAvailability,
  trackUptime,
  trackDowntime,
  trackResponseTimeDistribution,
  trackErrorDistribution,
  trackUserBehaviorPatterns,
  trackFeatureUsagePatterns,
  trackUserJourneyPatterns,
  trackConversionPatterns,
  trackRetentionPatterns,
  trackChurnPatterns,
  trackRevenuePatterns,
  trackCostPatterns,
  trackEfficiencyPatterns,
  trackPerformancePatterns,
  trackSecurityPatterns,
  trackSystemHealthPatterns,
} = monitoring;
