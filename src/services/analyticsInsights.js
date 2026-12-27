const CONVERSION_EVENT_TYPES = new Set(["affiliate_click", "community_signup", "feedback_submit"]);

function getTrafficSource(event) {
  const source = event.utm_source?.trim();
  const medium = event.utm_medium?.trim();
  const campaign = event.utm_campaign?.trim();
  if (source) {
    const label = medium ? `${source} / ${medium}` : source;
    return campaign ? `${label} · ${campaign}` : label;
  }
  if (event.referrer) {
    try {
      const host = new URL(event.referrer).hostname.replace(/^www\\./i, "").toLowerCase();
      if (host && host !== "localhost" && host !== "pulseplay.online") return host;
    } catch {
      // Invalid or unavailable referrers are unattributed.
    }
  }
  return "Direct / unknown";
}

function conversionRate(conversions, sessions) {
  return sessions ? Math.round((conversions / sessions) * 1000) / 10 : 0;
}

export function buildAnalyticsInsights(events, now) {
  const start = new Date(now);
  start.setDate(start.getDate() - 29);
  const recentEvents = events.filter((event) => {
    const date = new Date(event.created_at);
    return Number.isFinite(date.getTime()) && date >= start;
  });
  const sessions = new Map();

  for (const event of recentEvents) {
    if (!event.session_id) continue;
    const session = sessions.get(event.session_id) || { pageViews: [], conversions: 0 };
    if (event.event_type === "page_view") session.pageViews.push(event);
    if (CONVERSION_EVENT_TYPES.has(event.event_type)) session.conversions += 1;
    sessions.set(event.session_id, session);
  }

  const landingPages = new Map();
  const sources = new Map();
  const journeys = new Map();

  for (const session of sessions.values()) {
    session.pageViews.sort((a, b) => new Date(a.created_at) - new Date(b.created_at));
    if (!session.pageViews.length) continue;

    const firstPage = session.pageViews[0];
    const landingPath = firstPage.page_path || "/";
    const landing = landingPages.get(landingPath) || { sessions: 0, convertedSessions: 0, conversions: 0 };
    landing.sessions += 1;
    landing.conversions += session.conversions;
    if (session.conversions > 0) landing.convertedSessions += 1;
    landingPages.set(landingPath, landing);

    const sourceLabel = getTrafficSource(firstPage);
    const source = sources.get(sourceLabel) || { sessions: 0, convertedSessions: 0, conversions: 0, pageViews: 0 };
    source.sessions += 1;
    source.conversions += session.conversions;
    if (session.conversions > 0) source.convertedSessions += 1;
    source.pageViews += session.pageViews.length;
    sources.set(sourceLabel, source);

    const path = [];
    for (const page of session.pageViews) {
      const pagePath = page.page_path || "/";
      if (path[path.length - 1] !== pagePath) path.push(pagePath);
    }
    const journeyLabel = path.length > 4 ? `${path.slice(0, 4).join(" → ")} → …` : path.join(" → ");
    const journey = journeys.get(journeyLabel) || { sessions: 0, convertedSessions: 0, conversions: 0 };
    journey.sessions += 1;
    journey.conversions += session.conversions;
    if (session.conversions > 0) journey.convertedSessions += 1;
    journeys.set(journeyLabel, journey);
  }

  const landingPageBreakdown = Array.from(landingPages, ([path, values]) => ({
    path, sessions: values.sessions, conversions: values.conversions,
    conversionRate: conversionRate(values.convertedSessions, values.sessions),
  })).sort((a, b) => b.sessions - a.sessions).slice(0, 8);

  const sourcePerformance = Array.from(sources, ([label, values]) => ({
    label, sessions: values.sessions, conversions: values.conversions, pageViews: values.pageViews,
    conversionRate: conversionRate(values.convertedSessions, values.sessions),
  })).sort((a, b) => b.sessions - a.sessions);

  const journeyBreakdown = Array.from(journeys, ([path, values]) => ({
    path, sessions: values.sessions, conversions: values.conversions,
    conversionRate: conversionRate(values.convertedSessions, values.sessions),
  })).sort((a, b) => b.sessions - a.sessions).slice(0, 8);

  const sessionsWithPages = Array.from(sessions.values()).filter((session) => session.pageViews.length);
  const convertedSessions = sessionsWithPages.filter((session) => session.conversions > 0).length;

  return {
    totalSessions: sessionsWithPages.length,
    convertedSessions,
    overallConversionRate: conversionRate(convertedSessions, sessionsWithPages.length),
    landingPageBreakdown,
    sourcePerformance,
    journeyBreakdown,
  };
}
