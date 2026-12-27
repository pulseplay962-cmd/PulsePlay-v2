const CONVERSION_EVENT_LABELS = {
  affiliate_click: "Product / Affiliate Clicks",
  community_signup: "Community Signups",
  feedback_submit: "Feedback Submissions",
};

export function buildConversionBreakdowns(events, now) {
  const thirtyDayStart = new Date(now);
  thirtyDayStart.setDate(thirtyDayStart.getDate() - 29);

  const conversionEvents = events.filter((event) =>
    Object.prototype.hasOwnProperty.call(CONVERSION_EVENT_LABELS, event.event_type) &&
    new Date(event.created_at) >= thirtyDayStart
  );

  const groupEvents = (getLabel) => {
    const groups = new Map();

    for (const event of conversionEvents) {
      const label = getLabel(event);
      const current = groups.get(label) || {
        events: 0,
        sessions: new Set(),
      };
      current.events += 1;
      if (event.session_id) current.sessions.add(event.session_id);
      groups.set(label, current);
    }

    return Array.from(groups.entries())
      .map(([label, values]) => ({
        label,
        events: values.events,
        sessions: values.sessions.size,
      }))
      .sort((a, b) => b.events - a.events || a.label.localeCompare(b.label));
  };

  const conversionBreakdown = groupEvents(
    (event) => CONVERSION_EVENT_LABELS[event.event_type]
  );

  const campaignConversionBreakdown = groupEvents((event) => {
    const source = event.utm_source?.trim();
    const medium = event.utm_medium?.trim();
    const campaign = event.utm_campaign?.trim();

    if (source) {
      const sourceLabel = medium ? `${source} / ${medium}` : source;
      return campaign ? `${sourceLabel} · ${campaign}` : sourceLabel;
    }

    if (event.referrer) {
      try {
        const host = new URL(event.referrer).hostname
          .replace(/^www\./i, "")
          .toLowerCase();
        if (host && host !== "localhost" && host !== "pulseplay.online") {
          return host;
        }
      } catch {
        // Invalid referrers are grouped as direct / unknown.
      }
    }

    return "Direct / unknown";
  });

  return {
    conversionBreakdown,
    campaignConversionBreakdown,
  };
}
