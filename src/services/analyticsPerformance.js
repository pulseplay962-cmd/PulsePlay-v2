const CONVERSION_TYPES = ["affiliate_click", "community_signup", "feedback_submit"];

function startOfDay(value) {
  const date = new Date(value);
  date.setHours(0, 0, 0, 0);
  return date;
}

function summarize(events, start, end) {
  const periodEvents = events.filter((event) => {
    const createdAt = new Date(event.created_at);
    return Number.isFinite(createdAt.getTime()) && createdAt >= start && createdAt < end;
  });
  const pageViews = periodEvents.filter((event) => event.event_type === "page_view");
  const sessions = new Set(pageViews.map((event) => event.session_id).filter(Boolean));
  const conversions = periodEvents.filter((event) => CONVERSION_TYPES.includes(event.event_type));

  return {
    sessions: sessions.size,
    pageViews: pageViews.length,
    conversions: conversions.length,
    affiliateClicks: conversions.filter((event) => event.event_type === "affiliate_click").length,
    communitySignups: conversions.filter((event) => event.event_type === "community_signup").length,
    feedbackSubmissions: conversions.filter((event) => event.event_type === "feedback_submit").length,
  };
}

function compare(current, previous) {
  return {
    current,
    previous,
    changePercent: previous > 0 ? Math.round(((current - previous) / previous) * 1000) / 10 : null,
  };
}

export function buildAnalyticsPerformance(events, now = new Date()) {
  const today = startOfDay(now);
  const sevenDayStart = new Date(today);
  sevenDayStart.setDate(sevenDayStart.getDate() - 6);
  const previousSevenStart = new Date(sevenDayStart);
  previousSevenStart.setDate(previousSevenStart.getDate() - 7);

  const thirtyDayStart = new Date(today);
  thirtyDayStart.setDate(thirtyDayStart.getDate() - 29);
  const previousThirtyStart = new Date(thirtyDayStart);
  previousThirtyStart.setDate(previousThirtyStart.getDate() - 30);

  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  const current7 = summarize(events, sevenDayStart, tomorrow);
  const previous7 = summarize(events, previousSevenStart, sevenDayStart);
  const current30 = summarize(events, thirtyDayStart, tomorrow);
  const previous30 = summarize(events, previousThirtyStart, thirtyDayStart);

  const comparisons = {
    sessions7: compare(current7.sessions, previous7.sessions),
    pageViews7: compare(current7.pageViews, previous7.pageViews),
    conversions7: compare(current7.conversions, previous7.conversions),
    sessions30: compare(current30.sessions, previous30.sessions),
    pageViews30: compare(current30.pageViews, previous30.pageViews),
    conversions30: compare(current30.conversions, previous30.conversions),
  };

  const alerts = [];
  for (const [label, metric] of [
    ["Sessions", comparisons.sessions7],
    ["Conversions", comparisons.conversions7],
  ]) {
    if (metric.changePercent !== null && metric.changePercent <= -20) {
      alerts.push({ severity: "warning", label, changePercent: metric.changePercent, message: `${label} are down ${Math.abs(metric.changePercent)}% compared with the previous 7 days.` });
    } else if (metric.changePercent !== null && metric.changePercent >= 20) {
      alerts.push({ severity: "positive", label, changePercent: metric.changePercent, message: `${label} are up ${metric.changePercent}% compared with the previous 7 days.` });
    }
  }

  return { current7, previous7, current30, previous30, comparisons, alerts };
}
