import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import BrandCard from "../components/ui/BrandCard";
import BrandButton from "../components/ui/BrandButton";
import { getVideos, type Video } from "../services/videos";

const PAGE_SIZE = 12;

function formatDate(value?: string) {
  if (!value) return "DATE UNKNOWN";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "DATE UNKNOWN";
  return date.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
}

export default function VideosArchive() {
  const [videos, setVideos] = useState<Video[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState<"newest" | "oldest" | "featured">("newest");
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        setLoading(true);
        const data = await getVideos();
        if (active) setVideos(data);
      } catch (error) {
        console.error("VIDEO ARCHIVE LOAD ERROR:", error);
        if (active) setVideos([]);
      } finally {
        if (active) setLoading(false);
      }
    }
    void load();
    return () => { active = false; };
  }, []);

  const filteredVideos = useMemo(() => {
    const query = search.trim().toLowerCase();
    const filtered = videos.filter(video =>
      [video.title, video.description, video.platform, video.user_login]
        .filter(Boolean)
        .some(value => String(value).toLowerCase().includes(query))
    );
    return filtered.sort((a, b) => {
      if (sortBy === "featured" && Boolean(a.featured) !== Boolean(b.featured)) {
        return a.featured ? -1 : 1;
      }
      const dateA = a.published_at || a.created_at || "";
      const dateB = b.published_at || b.created_at || "";
      const timeA = new Date(dateA).getTime() || 0;
      const timeB = new Date(dateB).getTime() || 0;
      return sortBy === "oldest" ? timeA - timeB : timeB - timeA;
    });
  }, [videos, search, sortBy]);

  const visibleVideos = filteredVideos.slice(0, visibleCount);
  const hasMore = visibleVideos.length < filteredVideos.length;

  useEffect(() => { setVisibleCount(PAGE_SIZE); }, [search, sortBy]);

  return (
    <main className="min-h-[72vh] bg-[#05070d] px-6 py-12 text-white">
      <div className="mx-auto max-w-7xl">
        <section className="relative mb-10 overflow-hidden rounded-[2rem] border border-cyan-500/20 bg-gradient-to-br from-cyan-950/30 via-[#080b14] to-purple-950/30 p-8 md:p-12">
          <p className="text-xs font-black uppercase tracking-[0.4em] text-cyan-400">PulsePlay Broadcast Network</p>
          <h1 className="mt-4 text-5xl font-black pp-gradient-text md:text-7xl">Video Archive</h1>
          <p className="mt-5 max-w-3xl text-lg leading-8 text-slate-300">
            Browse Veiltactician gameplay, full broadcasts, and highlights. Repeated Twitch recordings are grouped into one archive entry.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link to="/streams"><BrandButton variant="secondary">Broadcast Command Center →</BrandButton></Link>
            <Link to="/"><BrandButton variant="secondary">Return Home</BrandButton></Link>
          </div>
        </section>

        <div className="mb-7 flex flex-col gap-4 rounded-2xl border border-white/10 bg-black/20 p-5 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-xs font-black uppercase tracking-[0.25em] text-cyan-400">Unique Transmissions</p>
            <p className="mt-1 text-3xl font-black text-white">{loading ? "—" : filteredVideos.length}</p>
            <p className="mt-1 text-xs text-slate-500">{loading ? "Connecting to archive..." : `Showing ${visibleVideos.length} of ${filteredVideos.length} matching recordings`}</p>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="text-xs font-bold uppercase tracking-widest text-slate-400">
              Search archive
              <input value={search} onChange={event => setSearch(event.target.value)} placeholder="Search games or broadcasts" className="mt-2 w-full rounded-lg border border-white/10 bg-[#0d1324] px-4 py-3 text-sm normal-case tracking-normal text-white outline-none focus:border-cyan-400/60" />
            </label>
            <label className="text-xs font-bold uppercase tracking-widest text-slate-400">
              Sort archive
              <select value={sortBy} onChange={event => setSortBy(event.target.value as typeof sortBy)} className="mt-2 w-full rounded-lg border border-white/10 bg-[#0d1324] px-4 py-3 text-sm normal-case tracking-normal text-white outline-none focus:border-cyan-400/60">
                <option value="newest">Newest first</option>
                <option value="oldest">Oldest first</option>
                <option value="featured">Featured first</option>
              </select>
            </label>
          </div>
        </div>

        {loading ? (
          <BrandCard scan className="p-8"><p className="text-cyan-300">Scanning the video archive...</p></BrandCard>
        ) : visibleVideos.length ? (
          <>
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {visibleVideos.map(video => (
                <BrandCard key={video.id} className="flex h-full flex-col overflow-hidden p-0">
                  {video.thumbnail && <img src={video.thumbnail} alt={`Thumbnail for ${video.title}`} loading="lazy" decoding="async" className="h-52 w-full object-cover" />}
                  <div className="flex flex-1 flex-col p-6">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[9px] font-black uppercase tracking-[0.25em] text-cyan-400">{video.platform || "Twitch"}</span>
                      {video.featured && <span className="rounded-full border border-pink-400/30 bg-pink-500/10 px-2 py-1 text-[9px] font-black uppercase text-pink-300">Featured</span>}
                    </div>
                    <h2 className="mt-3 text-xl font-black text-white">{video.title}</h2>
                    <p className="mt-2 text-xs text-slate-500">Broadcast date: {formatDate(video.published_at || video.created_at)}</p>
                    {video.description && <p className="mt-3 line-clamp-3 text-sm leading-6 text-slate-400">{video.description}</p>}
                    {video.url && <a href={video.url} target="_blank" rel="noreferrer" className="mt-auto pt-6 text-center text-xs font-black uppercase tracking-widest text-cyan-300 hover:text-cyan-200">Watch Transmission →</a>}
                  </div>
                </BrandCard>
              ))}
            </div>
            {hasMore && <div className="mt-10 flex justify-center"><button onClick={() => setVisibleCount(count => count + PAGE_SIZE)} className="rounded-xl border border-cyan-400/30 bg-cyan-500/10 px-6 py-3 text-sm font-black uppercase tracking-widest text-cyan-300 hover:bg-cyan-500/20">Load More Transmissions</button></div>}
          </>
        ) : (
          <BrandCard className="p-10 text-center">
            <h2 className="text-2xl font-black text-white">No Matching Transmissions</h2>
            <p className="mt-3 text-slate-400">Try another game title or search term.</p>
            {search && <button onClick={() => setSearch("")} className="mt-5 text-sm font-bold text-cyan-300">Clear Search</button>}
          </BrandCard>
        )}
      </div>
    </main>
  );
}
