export type AnalyticsPerformanceMetrics = {
  sessions: number;
  pageViews: number;
  conversions: number;
  affiliateClicks: number;
  communitySignups: number;
  feedbackSubmissions: number;
};

export type AnalyticsComparison = {
  current: number;
  previous: number;
  changePercent: number | null;
};

export type AnalyticsPerformanceReport = {
  current7: AnalyticsPerformanceMetrics;
  previous7: AnalyticsPerformanceMetrics;
  current30: AnalyticsPerformanceMetrics;
  previous30: AnalyticsPerformanceMetrics;
  comparisons: {
    sessions7: AnalyticsComparison;
    pageViews7: AnalyticsComparison;
    conversions7: AnalyticsComparison;
    sessions30: AnalyticsComparison;
    pageViews30: AnalyticsComparison;
    conversions30: AnalyticsComparison;
  };
  alerts: Array<{
    severity: "warning" | "positive";
    label: string;
    changePercent: number;
    message: string;
  }>;
};

export function buildAnalyticsPerformance(
  events: Array<{ event_type: string; session_id?: string | null; created_at: string }>,
  now?: Date | string | number
): AnalyticsPerformanceReport;
