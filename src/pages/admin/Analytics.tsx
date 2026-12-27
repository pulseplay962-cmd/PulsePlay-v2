import { useEffect, useState } from "react";

import { supabase } from "../../lib/supabase";
import { getMonetizationStats } from "../../services/monetization";
import {
  buildConversionBreakdowns,
  type ConversionBreakdown,
} from "../../services/analyticsConversions.js";
import { buildAnalyticsInsights } from "../../services/analyticsInsights.js";
import { buildAnalyticsPerformance, type AnalyticsPerformanceReport } from "../../services/analyticsPerformance.js";
import AnalyticsPerformance from "./AnalyticsPerformance";


type AnalyticsStats = {
  news: number;
  ai: number;
  social: number;
  merchandise: number;
  videos: number;
  community: number;
};


type AIStatusStats = {
  pending: number;
  approved: number;
  published: number;
  rejected: number;
};


type RecentNews = {
  id: string;
  title: string;
  created_at?: string;
  published_at?: string;
};


type TrafficEvent = {
  event_type: string;
  session_id: string;
  page_path?: string;
  created_at: string;
  device_category?: "mobile" | "tablet" | "desktop" | "unknown" | null;
  referrer?: string | null;
  utm_source?: string | null;
  utm_medium?: string | null;
  utm_campaign?: string | null;
};


type DailyTraffic = {
  label: string;
  date: string;
  sessions: number;
  views: number;
};


type TopPage = {
  path: string;
  views: number;
};

type TrafficBreakdown = {
  label: string;
  views: number;
  sessions: number;
};

type AnalyticsInsightReport = {
  totalSessions: number;
  convertedSessions: number;
  overallConversionRate: number;
  landingPageBreakdown: { path: string; sessions: number; conversions: number; conversionRate: number }[];
  sourcePerformance: { label: string; sessions: number; conversions: number; pageViews: number; conversionRate: number }[];
  journeyBreakdown: { path: string; sessions: number; conversions: number; conversionRate: number }[];
};

type MonetizationAnalytics = {
  totalLinks: number;
  totalClicks: number;
  totalConversions: number;
  totalRevenue: number;
};


export default function Analytics() {


  const [stats, setStats] =
    useState<AnalyticsStats>({
      news: 0,
      ai: 0,
      social: 0,
      merchandise: 0,
      videos: 0,
      community: 0,
    });


  const [aiStatus, setAIStatus] =
    useState<AIStatusStats>({
      pending: 0,
      approved: 0,
      published: 0,
      rejected: 0,
    });


  const [recentNews, setRecentNews] =
    useState<RecentNews[]>([]);


  const [traffic, setTraffic] =
    useState<DailyTraffic[]>([]);


  const [topPages, setTopPages] =
    useState<TopPage[]>([]);

  const [deviceBreakdown, setDeviceBreakdown] =
    useState<TrafficBreakdown[]>([]);

  const [sourceBreakdown, setSourceBreakdown] =
    useState<TrafficBreakdown[]>([]);

  const [conversionBreakdown, setConversionBreakdown] =
    useState<ConversionBreakdown[]>([]);

  const [campaignConversionBreakdown, setCampaignConversionBreakdown] =
    useState<ConversionBreakdown[]>([]);

  const [insightReport, setInsightReport] = useState<AnalyticsInsightReport>({
    totalSessions: 0, convertedSessions: 0, overallConversionRate: 0,
    landingPageBreakdown: [], sourcePerformance: [], journeyBreakdown: [],
  });

  const [performanceReport, setPerformanceReport] = useState<AnalyticsPerformanceReport>(() =>
    buildAnalyticsPerformance([], new Date())
  );


  const [todaySessions, setTodaySessions] =
    useState(0);


  const [todayViews, setTodayViews] =
    useState(0);


  const [sevenDaySessions, setSevenDaySessions] =
    useState(0);


  const [sevenDayViews, setSevenDayViews] =
    useState(0);


  const [thirtyDaySessions, setThirtyDaySessions] =
    useState(0);


  const [loading, setLoading] =
    useState(true);


  const [lastUpdated, setLastUpdated] =
    useState<Date | null>(null);

  const [monetization, setMonetization] =
    useState<MonetizationAnalytics>({
      totalLinks: 0,
      totalClicks: 0,
      totalConversions: 0,
      totalRevenue: 0,
    });


  async function loadAnalytics() {


    try {


      setLoading(true);


      /*
       * ======================================
       * Existing PulsePlay statistics
       * ======================================
       */


      const [
        news,
        ai,
        social,
        merchandise,
        videos,
        community,
      ] = await Promise.all([


        supabase
          .from("news")
          .select("id", {
            count: "exact",
            head: true,
          }),


        supabase
          .from("ai_content_queue")
          .select("id", {
            count: "exact",
            head: true,
          }),


        supabase
          .from("social_queue")
          .select("id", {
            count: "exact",
            head: true,
          }),


        supabase
          .from("merchandise")
          .select("id", {
            count: "exact",
            head: true,
          }),


        supabase
          .from("videos")
          .select("id", {
            count: "exact",
            head: true,
          }),


        supabase
          .from("community_signups")
          .select("id", {
            count: "exact",
            head: true,
          }),

      ]);


      setStats({
        news: news.count || 0,
        ai: ai.count || 0,
        social: social.count || 0,
        merchandise: merchandise.count || 0,
        videos: videos.count || 0,
        community: community.count || 0,
      });


      /*
       * ======================================
       * AI pipeline
       * ======================================
       */


      const statuses = [
        "pending",
        "approved",
        "published",
        "rejected",
      ];


      const statusResults =
        await Promise.all(

          statuses.map((status) =>

            supabase
              .from("ai_content_queue")
              .select("id", {
                count: "exact",
                head: true,
              })
              .eq("status", status)

          )

        );


      setAIStatus({
        pending: statusResults[0].count || 0,
        approved: statusResults[1].count || 0,
        published: statusResults[2].count || 0,
        rejected: statusResults[3].count || 0,
      });


      /*
       * ======================================
       * Recent News
       * ======================================
       */


      const recentNewsResult =
        await supabase
          .from("news")
          .select(
            "id,title,created_at,published_at"
          )
          .order("created_at", {
            ascending: false,
          })
          .limit(6);


      if (!recentNewsResult.error) {

        setRecentNews(
          recentNewsResult.data || []
        );

      }


      /*
       * ======================================
       * Traffic Analytics
       * ======================================
       */


      const now = new Date();


      const sixtyDaysAgo = new Date(now);
      sixtyDaysAgo.setHours(0, 0, 0, 0);
      sixtyDaysAgo.setDate(sixtyDaysAgo.getDate() - 59);


      const {
        data: trafficEvents,
        error: trafficError,
      } = await supabase
        .from("analytics_events")
        .select(
          "event_type,session_id,page_path,created_at,device_category,referrer,utm_source,utm_medium,utm_campaign"
        )
        .gte(
          "created_at",
          sixtyDaysAgo.toISOString()
        )
        .order("created_at", {
          ascending: true,
        });


      if (trafficError) {

        console.error(
          "TRAFFIC ANALYTICS ERROR:",
          trafficError
        );

      } else {


        const events =
          (trafficEvents ||
            []) as TrafficEvent[];


        const pageViewEvents = events.filter(
          (event) => event.event_type === "page_view"
        );

        buildTrafficAnalytics(
          pageViewEvents,
          now
        );

        buildConversionAnalytics(
          events,
          now
        );

        setInsightReport(buildAnalyticsInsights(events, now));
        setPerformanceReport(buildAnalyticsPerformance(events, now));

      }


      try {
        const { data: sessionData } = await supabase.auth.getSession();
        const token = sessionData.session?.access_token;
        if (token) {
          const monetizationResult = await getMonetizationStats(token);
          if (monetizationResult?.summary) {
            setMonetization({
              totalLinks: Number(monetizationResult.summary.totalLinks || 0),
              totalClicks: Number(monetizationResult.summary.totalClicks || 0),
              totalConversions: Number(monetizationResult.summary.totalConversions || 0),
              totalRevenue: Number(monetizationResult.summary.totalRevenue || 0),
            });
          }
        }
      } catch (monetizationError) {
        console.warn("MONETIZATION LOAD ERROR:", monetizationError);
      }

      setLastUpdated(
        new Date()
      );


    } catch (error) {


      console.error(
        "ANALYTICS LOAD ERROR:",
        error
      );


    } finally {


      setLoading(false);

    }

  }


  function buildTrafficAnalytics(
    events: TrafficEvent[],
    now: Date
  ) {


    /*
     * ======================================
     * Date boundaries
     * ======================================
     */


    const todayStart =
      new Date(now);


    todayStart.setHours(
      0,
      0,
      0,
      0
    );


    const sevenDayStart =
      new Date(todayStart);


    sevenDayStart.setDate(
      sevenDayStart.getDate() - 6
    );


    const thirtyDayStart =
      new Date(todayStart);


    thirtyDayStart.setDate(
      thirtyDayStart.getDate() - 29
    );


    /*
     * ======================================
     * Today
     * ======================================
     */


    const todayEvents =
      events.filter(
        (event) =>
          new Date(
            event.created_at
          ) >= todayStart
      );


    setTodayViews(
      todayEvents.length
    );


    setTodaySessions(
      new Set(
        todayEvents.map(
          (event) =>
            event.session_id
        )
      ).size
    );


    /*
     * ======================================
     * Seven days
     * ======================================
     */


    const sevenDayEvents =
      events.filter(
        (event) =>
          new Date(
            event.created_at
          ) >= sevenDayStart
      );


    setSevenDayViews(
      sevenDayEvents.length
    );


    setSevenDaySessions(
      new Set(
        sevenDayEvents.map(
          (event) =>
            event.session_id
        )
      ).size
    );


    /*
     * ======================================
     * Thirty days
     * ======================================
     */


    const thirtyDayEvents =
      events.filter(
        (event) =>
          new Date(
            event.created_at
          ) >= thirtyDayStart
      );


    setThirtyDaySessions(
      new Set(
        thirtyDayEvents.map(
          (event) =>
            event.session_id
        )
      ).size
    );


    /*
     * ======================================
     * Top Pages
     * ======================================
     */


    const pageCounts =
      new Map<string, number>();


    for (
      const event of thirtyDayEvents
    ) {


      const path =
        event.page_path ||
        "/";


      pageCounts.set(
        path,
        (pageCounts.get(path) || 0) + 1
      );

    }


    const sortedPages =
      Array.from(
        pageCounts.entries()
      )
        .map(
          ([path, views]) => ({
            path,
            views,
          })
        )
        .sort(
          (a, b) =>
            b.views - a.views
        )
        .slice(0, 8);


    setTopPages(
      sortedPages
    );

    const buildBreakdown = (
      getLabel: (event: TrafficEvent) => string
    ): TrafficBreakdown[] => {
      const groups = new Map<string, { views: number; sessions: Set<string> }>();

      for (const event of thirtyDayEvents) {
        const label = getLabel(event);
        const current = groups.get(label) || { views: 0, sessions: new Set<string>() };
        current.views += 1;
        if (event.session_id) current.sessions.add(event.session_id);
        groups.set(label, current);
      }

      return Array.from(groups.entries())
        .map(([label, values]) => ({
          label,
          views: values.views,
          sessions: values.sessions.size,
        }))
        .sort((a, b) => b.views - a.views);
    };

    setDeviceBreakdown(
      buildBreakdown((event) => {
        const device = event.device_category || "not_recorded";
        return device === "not_recorded"
          ? "Not recorded"
          : device.charAt(0).toUpperCase() + device.slice(1);
      })
    );

    setSourceBreakdown(
      buildBreakdown((event) => {
        const campaignSource = event.utm_source?.trim();
        const campaignMedium = event.utm_medium?.trim();
        const campaignName = event.utm_campaign?.trim();
        if (campaignSource) {
          const sourceLabel = campaignMedium
            ? `${campaignSource} / ${campaignMedium}`
            : campaignSource;
          return campaignName
            ? `${sourceLabel} · ${campaignName}`
            : sourceLabel;
        }

        if (event.referrer) {
          try {
            const host = new URL(event.referrer).hostname
              .replace(/^www\./i, "")
              .toLowerCase();
            if (host === "pulseplay.online") return "Internal navigation";
            if (host && host !== "localhost") return host;
          } catch {
            // Invalid referrers are grouped with direct / unknown traffic.
          }
        }

        return "Direct / unknown";
      })
    );


    /*
     * ======================================
     * Seven-day chart data
     * ======================================
     */


    const dailyData: DailyTraffic[] = [];


    for (
      let i = 6;
      i >= 0;
      i--
    ) {


      const date =
        new Date(todayStart);


      date.setDate(
        date.getDate() - i
      );


      const nextDate =
        new Date(date);


      nextDate.setDate(
        nextDate.getDate() + 1
      );


      const dayEvents =
        sevenDayEvents.filter(
          (event) => {

            const eventDate =
              new Date(
                event.created_at
              );

            return (
              eventDate >= date &&
              eventDate < nextDate
            );

          }
        );


      const sessions =
        new Set(
          dayEvents.map(
            (event) =>
              event.session_id
          )
        ).size;


      const views =
        dayEvents.length;


      dailyData.push({

        label:
          date.toLocaleDateString(
            undefined,
            {
              weekday: "short",
            }
          ),

        date:
          date.toISOString(),

        sessions,

        views,

      });

    }


    setTraffic(
      dailyData
    );

  }


  function buildConversionAnalytics(events: TrafficEvent[], now: Date) {
    const breakdowns = buildConversionBreakdowns(events, now);
    setConversionBreakdown(breakdowns.conversionBreakdown);
    setCampaignConversionBreakdown(breakdowns.campaignConversionBreakdown);
  }

  useEffect(() => {

    // Defer the initial load so its loading-state update happens after this effect.
    const initialLoad = window.setTimeout(() => {
      void loadAnalytics();
    }, 0);

    const refreshAfterPublish = () => {
      void loadAnalytics();
    };

    window.addEventListener(
      "pulseplay:ai-published",
      refreshAfterPublish
    );

    return () => {
      window.clearTimeout(initialLoad);
      window.removeEventListener(
        "pulseplay:ai-published",
        refreshAfterPublish
      );
    };

    // loadAnalytics only uses stable state setters and imported services.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);


  const totalAI =
    aiStatus.pending +
    aiStatus.approved +
    aiStatus.published +
    aiStatus.rejected;


  const maxTraffic =
    Math.max(
      ...traffic.map(
        (day) => day.views
      ),
      1
    );


  const maxContent =
    Math.max(
      stats.news,
      stats.ai,
      stats.videos,
      1
    );


  function percentage(
    value: number,
    total: number
  ) {

    if (!total) return 0;

    return Math.round(
      (value / total) * 100
    );

  }


  function formatDate(
    date?: string
  ) {

    if (!date) return "Unknown";


    return new Date(
      date
    ).toLocaleDateString(
      undefined,
      {
        month: "short",
        day: "numeric",
        year: "numeric",
      }
    );

  }


  const affiliateClickRate = thirtyDaySessions
    ? (monetization.totalClicks / thirtyDaySessions) * 100
    : 0;

  const revenuePerAffiliateClick = monetization.totalClicks
    ? monetization.totalRevenue / monetization.totalClicks
    : 0;

  return (

    <div className="space-y-8">


      {/* ======================================
          HEADER
      ======================================= */}

      <section
        className="
          pp-panel
          p-6
          flex
          flex-col
          lg:flex-row
          lg:items-center
          lg:justify-between
          gap-5
        "
      >

        <div>

          <h1
            className="
              text-4xl
              font-black
              pp-gradient-text
            "
          >

            📈 PulsePlay Analytics

          </h1>


          <p className="mt-3 text-slate-400">

            Real-time website traffic,
            content performance, AI activity,
            and platform statistics.

          </p>

        </div>


        <div className="flex items-center gap-4">


          {lastUpdated && (

            <span
              className="
                text-xs
                text-slate-500
              "
            >

              Updated{" "}
              {lastUpdated.toLocaleTimeString()}

            </span>

          )}


          <button
            onClick={loadAnalytics}
            disabled={loading}
            className="
              rounded-xl
              bg-cyan-500/20
              px-5
              py-3
              font-bold
              text-cyan-300
              transition
              hover:bg-cyan-500/30
              disabled:opacity-50
            "
          >

            {loading
              ? "⏳ Loading..."
              : "🔄 Refresh"}

          </button>


        </div>

      </section>


      {/* ======================================
          MONETIZATION PERFORMANCE
      ======================================= */}

      <section>
        <div className="mb-4">
          <h2 className="text-2xl font-black text-purple-400">💰 MONETIZATION PERFORMANCE</h2>
          <p className="mt-2 text-sm text-slate-500">
            Affiliate activity connected to PulsePlay traffic. Revenue reflects reported affiliate earnings.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          <TrafficCard title="Affiliate Clicks" value={monetization.totalClicks} icon="🖱️" color="purple" loading={loading} />
          <TrafficCard title="Conversions" value={monetization.totalConversions} icon="🛒" color="green" loading={loading} />
          <TrafficCard title="Affiliate Revenue" value={"$" + monetization.totalRevenue.toFixed(2)} icon="💵" color="cyan" loading={loading} />
          <TrafficCard title="Active Links" value={monetization.totalLinks} icon="🔗" color="pink" loading={loading} />
        </div>

        <div className="mt-4 pp-panel p-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-cyan-400">Revenue Funnel</p>
              <p className="mt-1 text-sm text-slate-400">Traffic → affiliate clicks → conversions → reported revenue</p>
            </div>
            <div className="flex flex-wrap gap-4 text-sm">
              <span className="text-slate-400">Affiliate clicks per 30-day session: <strong className="text-white">{affiliateClickRate.toFixed(2)}%</strong></span>
              <span className="text-slate-400">Revenue / click: <strong className="text-white">{"$" + revenuePerAffiliateClick.toFixed(4)}</strong></span>
            </div>
          </div>
        </div>
      </section>

      {/* ======================================
          TRAFFIC OVERVIEW
      ======================================= */}

      <section>

        <div className="mb-4">

          <h2
            className="
              text-2xl
              font-black
              text-cyan-400
            "
          >

            🌐 TRAFFIC OVERVIEW

          </h2>

        </div>


        <div
          className="
            grid
            grid-cols-1
            sm:grid-cols-2
            lg:grid-cols-3
            xl:grid-cols-5
            gap-5
          "
        >


          <TrafficCard
            title="Sessions Today"
            value={todaySessions}
            icon="👥"
            color="cyan"
            loading={loading}
          />


          <TrafficCard
            title="Page Views Today"
            value={todayViews}
            icon="👁️"
            color="purple"
            loading={loading}
          />


          <TrafficCard
            title="7-Day Sessions"
            value={sevenDaySessions}
            icon="📈"
            color="green"
            loading={loading}
          />


          <TrafficCard
            title="7-Day Views"
            value={sevenDayViews}
            icon="📊"
            color="yellow"
            loading={loading}
          />


          <TrafficCard
            title="30-Day Sessions"
            value={thirtyDaySessions}
            icon="📅"
            color="pink"
            loading={loading}
          />


        </div>

      </section>


      <AnalyticsPerformance report={performanceReport} loading={loading} />

      {/* ======================================
          7 DAY TRAFFIC
      ======================================= */}

      <section className="pp-panel p-6">

        <div
          className="
            flex
            flex-col
            md:flex-row
            md:items-center
            md:justify-between
            gap-3
          "
        >

          <div>

            <h2
              className="
                text-2xl
                font-black
                text-cyan-400
              "
            >

              📈 7-DAY TRAFFIC

            </h2>


            <p
              className="
                mt-1
                text-sm
                text-slate-500
              "
            >

              Page views recorded across
              the PulsePlay website.

            </p>

          </div>


          <div
            className="
              flex
              items-center
              gap-4
              text-xs
              text-slate-400
            "
          >

            <span className="flex items-center gap-2">

              <span className="h-2 w-2 rounded-full bg-cyan-400" />

              Page Views

            </span>


            <span className="flex items-center gap-2">

              <span className="h-2 w-2 rounded-full bg-purple-400" />

              Sessions

            </span>

          </div>

        </div>


        <div
          className="
            mt-8
            flex
            h-64
            items-end
            gap-3
            overflow-x-auto
            pb-8
          "
        >


          {traffic.map(
            (day) => {


              const viewHeight =
                Math.max(
                  4,
                  (day.views /
                    maxTraffic) *
                    100
                );


              const sessionHeight =
                maxTraffic > 0
                  ? Math.max(
                      4,
                      (day.sessions /
                        maxTraffic) *
                        100
                    )
                  : 4;


              return (

                <div
                  key={day.date}
                  className="
                    flex
                    min-w-[70px]
                    flex-1
                    flex-col
                    items-center
                    justify-end
                    gap-2
                  "
                >


                  <div
                    className="
                      flex
                      h-48
                      w-full
                      items-end
                      justify-center
                      gap-1
                    "
                  >


                    <div
                      className="
                        w-5
                        rounded-t-lg
                        bg-cyan-400
                        transition-all
                        duration-700
                      "
                      style={{
                        height:
                          `${viewHeight}%`,
                      }}
                      title={`${day.views} page views`}
                    />


                    <div
                      className="
                        w-5
                        rounded-t-lg
                        bg-purple-400
                        transition-all
                        duration-700
                      "
                      style={{
                        height:
                          `${sessionHeight}%`,
                      }}
                      title={`${day.sessions} sessions`}
                    />

                  </div>


                  <span
                    className="
                      text-xs
                      font-bold
                      text-slate-500
                    "
                  >

                    {day.label}

                  </span>


                  <span
                    className="
                      text-[10px]
                      text-slate-600
                    "
                  >

                    {day.views}

                  </span>

                </div>

              );

            }

          )}


          {traffic.length === 0 && (

            <div
              className="
                flex
                w-full
                items-center
                justify-center
                text-slate-500
              "
            >

              No traffic data available yet.

            </div>

          )}

        </div>

      </section>


      {/* ======================================
          TOP PAGES
      ======================================= */}

      <section
        className="
          grid
          grid-cols-1
          lg:grid-cols-2
          gap-6
        "
      >


        <div className="pp-panel p-6">

          <h2
            className="
              text-2xl
              font-black
              text-green-400
            "
          >

            🔥 TOP PAGES

          </h2>


          <p
            className="
              mt-2
              text-sm
              text-slate-500
            "
          >

            Most viewed pages during the
            last 30 days.

          </p>


          <div className="mt-6 space-y-4">


            {topPages.length === 0 ? (

              <div
                className="
                  rounded-xl
                  border
                  border-white/10
                  bg-black/20
                  p-5
                  text-center
                  text-slate-500
                "
              >

                No page views recorded yet.

              </div>

            ) : (

              topPages.map(
                (page, index) => {


                  const maxViews =
                    topPages[0]?.views ||
                    1;


                  const width =
                    (page.views /
                      maxViews) *
                    100;


                  return (

                    <div
                      key={page.path}
                    >

                      <div
                        className="
                          flex
                          items-center
                          justify-between
                          gap-4
                          text-sm
                        "
                      >

                        <div
                          className="
                            flex
                            min-w-0
                            items-center
                            gap-3
                          "
                        >

                          <span
                            className="
                              flex
                              h-7
                              w-7
                              shrink-0
                              items-center
                              justify-center
                              rounded-lg
                              bg-cyan-500/10
                              text-xs
                              font-black
                              text-cyan-400
                            "
                          >

                            {index + 1}

                          </span>


                          <span
                            className="
                              truncate
                              font-bold
                              text-slate-300
                            "
                          >

                            {page.path}

                          </span>

                        </div>


                        <span
                          className="
                            shrink-0
                            font-black
                            text-white
                          "
                        >

                          {page.views}

                        </span>

                      </div>


                      <div
                        className="
                          mt-2
                          h-2
                          overflow-hidden
                          rounded-full
                          bg-white/5
                        "
                      >

                        <div
                          className="
                            h-full
                            rounded-full
                            bg-gradient-to-r
                            from-cyan-500
                            to-purple-500
                          "
                          style={{
                            width:
                              `${width}%`,
                          }}
                        />

                      </div>

                    </div>

                  );

                }

              )

            )}

          </div>

        </div>


        {/* ======================================
            CONTENT MIX
        ======================================= */}

        <div className="pp-panel p-6">

          <h2
            className="
              text-2xl
              font-black
              text-purple-400
            "
          >

            📊 CONTENT MIX

          </h2>


          <p
            className="
              mt-2
              text-sm
              text-slate-500
            "
          >

            Current PulsePlay content inventory.

          </p>


          <div className="mt-6 space-y-5">


            <MetricBar
              label="News Articles"
              value={stats.news}
              max={maxContent}
              icon="📰"
            />


            <MetricBar
              label="AI Content"
              value={stats.ai}
              max={maxContent}
              icon="🤖"
            />


            <MetricBar
              label="Videos"
              value={stats.videos}
              max={maxContent}
              icon="🎥"
            />


            <MetricBar
              label="Merchandise"
              value={stats.merchandise}
              max={
                Math.max(
                  stats.merchandise,
                  stats.news,
                  1
                )
              }
              icon="👕"
            />


          </div>

        </div>

      </section>


      {/* ======================================
          DEVICE + TRAFFIC SOURCES
      ======================================= */}

      <section className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="pp-panel p-6">
          <h2 className="text-2xl font-black text-cyan-400">📱 DEVICE BREAKDOWN</h2>
          <p className="mt-2 text-sm text-slate-500">Page views by device category over the last 30 days.</p>
          <div className="mt-6 space-y-5">
            {deviceBreakdown.length === 0 ? (
              <p className="text-sm text-slate-500">No device data available yet.</p>
            ) : deviceBreakdown.map((item) => {
              const maxViews = deviceBreakdown[0]?.views || 1;
              return (
                <div key={item.label}>
                  <div className="mb-2 flex items-center justify-between gap-3 text-sm">
                    <span className="font-bold text-slate-300">{item.label}</span>
                    <span className="text-slate-400">{item.views} views · {item.sessions} sessions</span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-white/5">
                    <div className="h-full rounded-full bg-gradient-to-r from-cyan-500 to-purple-500" style={{ width: `${(item.views / maxViews) * 100}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="pp-panel p-6">
          <h2 className="text-2xl font-black text-purple-400">🌐 TRAFFIC SOURCES</h2>
          <p className="mt-2 text-sm text-slate-500">Campaign tags and referring websites over the last 30 days.</p>
          <div className="mt-6 space-y-5">
            {sourceBreakdown.length === 0 ? (
              <p className="text-sm text-slate-500">No traffic-source data available yet.</p>
            ) : sourceBreakdown.map((item) => {
              const maxViews = sourceBreakdown[0]?.views || 1;
              return (
                <div key={item.label}>
                  <div className="mb-2 flex items-center justify-between gap-3 text-sm">
                    <span className="font-bold text-slate-300">{item.label}</span>
                    <span className="text-slate-400">{item.views} views · {item.sessions} sessions</span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-white/5">
                    <div className="h-full rounded-full bg-gradient-to-r from-purple-500 to-pink-500" style={{ width: `${(item.views / maxViews) * 100}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>


      {/* ======================================
          CONVERSION & ENGAGEMENT TRACKING
      ======================================= */}
      <section className="pp-panel p-6">
        <div className="mb-5">
          <h2 className="text-2xl font-black text-green-400">🎯 CONVERSION & ENGAGEMENT ACTIONS</h2>
          <p className="mt-2 text-sm text-slate-500">
            Confirmed product clicks, community signups, and feedback submissions over the last 30 days.
          </p>
        </div>

        {conversionBreakdown.length === 0 ? (
          <p className="rounded-xl border border-white/10 bg-black/20 p-5 text-sm text-slate-500">
            No conversion or engagement actions have been recorded yet. New successful signups and feedback submissions will appear here.
          </p>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {conversionBreakdown.map((item) => (
              <div key={item.label} className="rounded-xl border border-white/10 bg-black/20 p-5">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-500">{item.label}</p>
                <p className="mt-2 text-3xl font-black text-white">{item.events}</p>
                <p className="mt-1 text-xs text-slate-400">{item.sessions} sessions</p>
              </div>
            ))}
          </div>
        )}

        <div className="mt-7">
          <h3 className="text-sm font-black uppercase tracking-wider text-purple-300">Actions by campaign / source</h3>
          <p className="mt-1 text-xs text-slate-500">Uses first-touch campaign tags when available; older or untagged visits may appear as direct / unknown.</p>
          <div className="mt-4 space-y-3">
            {campaignConversionBreakdown.length === 0 ? (
              <p className="text-sm text-slate-500">Campaign-attributed actions will appear as tracked links bring visitors to the site.</p>
            ) : campaignConversionBreakdown.map((item) => (
              <div key={item.label} className="flex items-center justify-between gap-4 rounded-lg border border-white/10 bg-black/20 px-4 py-3">
                <span className="min-w-0 truncate text-sm font-semibold text-slate-300">{item.label}</span>
                <span className="shrink-0 text-sm font-bold text-white">{item.events} actions · {item.sessions} sessions</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ======================================
          STAGE 4: ANALYTICS INSIGHTS
      ====================================== */}
      <section className="space-y-6">
        <div>
          <h2 className="text-2xl font-black text-cyan-300">🧭 ANALYTICS INSIGHTS</h2>
          <p className="mt-2 text-sm text-slate-500">Session-based landing pages, source effectiveness, and common visitor journeys over the last 30 days.</p>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="pp-panel p-5"><p className="text-xs font-bold uppercase tracking-wider text-slate-500">Sessions with page views</p><p className="mt-2 text-3xl font-black text-white">{insightReport.totalSessions}</p></div>
          <div className="pp-panel p-5"><p className="text-xs font-bold uppercase tracking-wider text-slate-500">Sessions with a tracked action</p><p className="mt-2 text-3xl font-black text-white">{insightReport.convertedSessions}</p></div>
          <div className="pp-panel p-5"><p className="text-xs font-bold uppercase tracking-wider text-slate-500">Session action rate</p><p className="mt-2 text-3xl font-black text-white">{insightReport.overallConversionRate}%</p></div>
        </div>
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
          <div className="pp-panel p-6">
            <h3 className="text-xl font-black text-purple-300">🏁 LANDING PAGE PERFORMANCE</h3>
            <p className="mt-2 text-xs text-slate-500">First page recorded in each session. Actions are attributed to the session, not claimed as caused by that page.</p>
            <div className="mt-5 space-y-3">
              {insightReport.landingPageBreakdown.length === 0 ? <p className="text-sm text-slate-500">Landing-page insights will appear as sessions are recorded.</p> : insightReport.landingPageBreakdown.map((item) => (
                <div key={item.path} className="rounded-lg border border-white/10 bg-black/20 p-3">
                  <div className="flex flex-wrap items-center justify-between gap-2"><span className="font-semibold text-slate-200">{item.path}</span><span className="text-sm text-slate-400">{item.sessions} sessions</span></div>
                  <p className="mt-1 text-xs text-slate-500">{item.conversions} tracked actions · {item.conversionRate}% of sessions had an action</p>
                </div>
              ))}
            </div>
          </div>
          <div className="pp-panel p-6">
            <h3 className="text-xl font-black text-cyan-300">📣 SOURCE EFFECTIVENESS</h3>
            <p className="mt-2 text-xs text-slate-500">First-touch source comparison. Rates may be unstable with small sample sizes.</p>
            <div className="mt-5 space-y-3">
              {insightReport.sourcePerformance.length === 0 ? <p className="text-sm text-slate-500">Source comparisons will appear as attributed sessions are recorded.</p> : insightReport.sourcePerformance.map((item) => (
                <div key={item.label} className="rounded-lg border border-white/10 bg-black/20 p-3">
                  <div className="flex flex-wrap items-center justify-between gap-2"><span className="font-semibold text-slate-200">{item.label}</span><span className="text-sm text-slate-400">{item.sessions} sessions</span></div>
                  <p className="mt-1 text-xs text-slate-500">{item.pageViews} page views · {item.conversions} tracked actions · {item.conversionRate}% session action rate</p>
                </div>
              ))}
            </div>
          </div>
        </div>
        <div className="pp-panel p-6">
          <h3 className="text-xl font-black text-pink-300">🧩 COMMON VISITOR JOURNEYS</h3>
          <p className="mt-2 text-xs text-slate-500">Aggregated page sequences by session. Consecutive duplicate views are collapsed; session IDs and personal form fields are never displayed.</p>
          <div className="mt-5 space-y-3">
            {insightReport.journeyBreakdown.length === 0 ? <p className="text-sm text-slate-500">Journey patterns will appear after visitors move between tracked pages.</p> : insightReport.journeyBreakdown.map((item) => (
              <div key={item.path} className="rounded-lg border border-white/10 bg-black/20 p-4">
                <p className="break-words font-semibold text-slate-200">{item.path}</p>
                <p className="mt-1 text-xs text-slate-500">{item.sessions} sessions · {item.conversions} tracked actions · {item.conversionRate}% session action rate</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ======================================
          AI PIPELINE + RECENT CONTENT
      ======================================= */}

      <section
        className="
          grid
          grid-cols-1
          lg:grid-cols-2
          gap-6
        "
      >


        <div className="pp-panel p-6">

          <div
            className="
              flex
              flex-col
              md:flex-row
              md:items-center
              md:justify-between
              gap-3
            "
          >

            <div>

              <h2
                className="
                  text-2xl
                  font-black
                  text-cyan-400
                "
              >

                🤖 AI CONTENT PIPELINE

              </h2>


              <p
                className="
                  mt-1
                  text-sm
                  text-slate-500
                "
              >

                AI content workflow status.

              </p>

            </div>


            <div
              className="
                text-sm
                text-slate-400
              "
            >

              Total:{" "}

              <span className="font-bold text-white">

                {totalAI}

              </span>

            </div>

          </div>


          <div className="mt-6 space-y-5">


            <PipelineBar
              label="Pending"
              value={aiStatus.pending}
              total={totalAI}
              icon="⏳"
            />


            <PipelineBar
              label="Approved"
              value={aiStatus.approved}
              total={totalAI}
              icon="✅"
            />


            <PipelineBar
              label="Published"
              value={aiStatus.published}
              total={totalAI}
              icon="🚀"
            />


            <PipelineBar
              label="Rejected"
              value={aiStatus.rejected}
              total={totalAI}
              icon="❌"
            />


          </div>

        </div>


        <div className="pp-panel p-6">

          <h2
            className="
              text-2xl
              font-black
              text-purple-400
            "
          >

            📰 RECENT CONTENT

          </h2>


          <p
            className="
              mt-2
              text-sm
              text-slate-500
            "
          >

            Recently added news content.

          </p>


          <div className="mt-5 space-y-3">


            {recentNews.length === 0 ? (

              <div
                className="
                  rounded-xl
                  border
                  border-white/10
                  bg-black/20
                  p-5
                  text-center
                  text-slate-500
                "
              >

                No recent content found.

              </div>

            ) : (

              recentNews.map(
                (item) => (

                  <div
                    key={item.id}
                    className="
                      rounded-xl
                      border
                      border-white/10
                      bg-black/20
                      p-4
                      transition
                      hover:border-cyan-500/30
                    "
                  >

                    <div
                      className="
                        font-bold
                        text-white
                        line-clamp-2
                      "
                    >

                      {item.title}

                    </div>


                    <div
                      className="
                        mt-2
                        text-xs
                        text-slate-500
                      "
                    >

                      Added{" "}

                      {formatDate(
                        item.created_at
                      )}

                    </div>

                  </div>

                )

              )

            )}

          </div>

        </div>


      </section>


      {/* ======================================
          PULSEPLAY INSIGHTS
      ======================================= */}

      <section className="pp-panel p-6">

        <h2
          className="
            text-2xl
            font-black
            text-yellow-400
          "
        >

          ⚡ PULSEPLAY INSIGHTS

        </h2>


        <div
          className="
            mt-5
            grid
            grid-cols-1
            md:grid-cols-3
            gap-5
          "
        >


          <InsightCard
            icon="👥"
            title="Audience"
            text={
              todaySessions > 0
                ? `${todaySessions} session${todaySessions === 1 ? "" : "s"} recorded today.`
                : "Session data will appear as people visit PulsePlay."
            }
          />


          <InsightCard
            icon="🔥"
            title="Top Page"
            text={
              topPages.length > 0
                ? `${topPages[0].path} is currently your most-viewed page.`
                : "Your most-viewed page will appear once traffic is recorded."
            }
          />


          <InsightCard
            icon="🤖"
            title="AI Automation"
            text={
              totalAI > 0
                ? `${percentage(
                    aiStatus.published,
                    totalAI
                  )}% of your AI content is currently published.`
                : "Your AI content pipeline is ready for data."
            }
          />


        </div>

      </section>


    </div>

  );

}


/* =========================================================
   TRAFFIC CARD
========================================================= */


function TrafficCard({
  title,
  value,
  icon,
  color,
  loading,
}: {
  title: string;
  value: number | string;
  icon: string;
  color: string;
  loading: boolean;
}) {


  const colors: Record<string, string> = {

    cyan:
      "border-cyan-500/20 text-cyan-400",

    purple:
      "border-purple-500/20 text-purple-400",

    green:
      "border-green-500/20 text-green-400",

    yellow:
      "border-yellow-500/20 text-yellow-400",

    pink:
      "border-pink-500/20 text-pink-400",

  };


  return (

    <div
      className={`
        pp-panel
        rounded-2xl
        border
        p-5
        ${colors[color]}
      `}
    >

      <div
        className="
          flex
          items-center
          justify-between
        "
      >

        <span className="text-2xl">

          {icon}

        </span>


        <span
          className="
            text-xs
            uppercase
            tracking-wider
            text-slate-500
          "
        >

          Live

        </span>

      </div>


      <div
        className="
          mt-4
          text-3xl
          font-black
        "
      >

        {loading ? "..." : value}

      </div>


      <div
        className="
          mt-1
          text-sm
          text-slate-400
        "
      >

        {title}

      </div>

    </div>

  );

}


/* =========================================================
   PIPELINE BAR
========================================================= */


function PipelineBar({
  label,
  value,
  total,
  icon,
}: {
  label: string;
  value: number;
  total: number;
  icon: string;
}) {


  const width =
    total > 0
      ? Math.min(
          100,
          (value / total) * 100
        )
      : 0;


  return (

    <div>

      <div
        className="
          mb-2
          flex
          items-center
          justify-between
          text-sm
        "
      >

        <span
          className="
            flex
            items-center
            gap-2
            font-bold
            text-slate-300
          "
        >

          <span>{icon}</span>

          {label}

        </span>


        <span className="text-slate-400">

          {value}

          <span className="text-slate-600">

            {" "}({Math.round(width)}%)

          </span>

        </span>

      </div>


      <div
        className="
          h-3
          overflow-hidden
          rounded-full
          bg-white/5
        "
      >

        <div
          className="
            h-full
            rounded-full
            bg-gradient-to-r
            from-purple-500
            to-cyan-400
            transition-all
            duration-700
          "
          style={{
            width: `${width}%`,
          }}
        />

      </div>

    </div>

  );

}


/* =========================================================
   METRIC BAR
========================================================= */


function MetricBar({
  label,
  value,
  max,
  icon,
}: {
  label: string;
  value: number;
  max: number;
  icon: string;
}) {


  const width =
    max > 0
      ? Math.min(
          100,
          (value / max) * 100
        )
      : 0;


  return (

    <div>

      <div
        className="
          mb-2
          flex
          justify-between
          text-sm
        "
      >

        <span
          className="
            flex
            items-center
            gap-2
            text-slate-300
          "
        >

          <span>{icon}</span>

          {label}

        </span>


        <span
          className="
            font-bold
            text-white
          "
        >

          {value}

        </span>

      </div>


      <div
        className="
          h-2
          overflow-hidden
          rounded-full
          bg-white/5
        "
      >

        <div
          className="
            h-full
            rounded-full
            bg-cyan-400
            transition-all
            duration-700
          "
          style={{
            width: `${width}%`,
          }}
        />

      </div>

    </div>

  );

}


/* =========================================================
   INSIGHT CARD
========================================================= */


function InsightCard({
  icon,
  title,
  text,
}: {
  icon: string;
  title: string;
  text: string;
}) {


  return (

    <div
      className="
        rounded-2xl
        border
        border-white/10
        bg-black/20
        p-5
      "
    >

      <div className="text-3xl">

        {icon}

      </div>


      <h3
        className="
          mt-3
          font-black
          text-white
        "
      >

        {title}

      </h3>


      <p
        className="
          mt-2
          text-sm
          leading-6
          text-slate-400
        "
      >

        {text}

      </p>

    </div>

  );

}