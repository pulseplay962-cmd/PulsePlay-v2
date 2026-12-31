import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import TwitchSection from "../components/home/TwitchSection";
import BrandCard from "../components/ui/BrandCard";
import {
  getTwitchStatus,
  type TwitchStreamData,
} from "../services/twitch";

export default function Streams() {
  const [stream, setStream] = useState<TwitchStreamData | null>(null);
  const [streamLoading, setStreamLoading] = useState(true);

  useEffect(() => {
    let active = true;

    async function checkBroadcast() {
      try {
        const data = await getTwitchStatus("Veiltactician");
        if (active) setStream(data.stream);
      } catch (error) {
        console.error("FAILED TO LOAD STREAM STATUS:", error);
        if (active) setStream(null);
      } finally {
        if (active) setStreamLoading(false);
      }
    }

    checkBroadcast();
    return () => {
      active = false;
    };
  }, []);

  const broadcastStatus = streamLoading
    ? "CHECKING"
    : stream
      ? "LIVE NOW"
      : "OFFLINE";

  return (
    <main className="min-h-[72vh] bg-[#05070d] px-4 py-10 text-white sm:px-6 sm:py-14">
      <div className="mx-auto max-w-7xl">
        <section className="relative mb-10 overflow-hidden rounded-[2rem] border border-cyan-500/20 bg-gradient-to-br from-cyan-950/30 via-[#080b14] to-purple-950/30 p-7 shadow-[0_0_70px_rgba(34,211,238,.08)] sm:p-10 lg:p-14">
          <div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-cyan-500/10 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-32 -left-20 h-80 w-80 rounded-full bg-purple-500/10 blur-3xl" />
          <div className="relative">
            <p className="text-xs font-black uppercase tracking-[0.4em] text-cyan-300">PulsePlay Gaming Network</p>
            <h1 className="mt-4 text-5xl font-black tracking-tight pp-gradient-text sm:text-6xl lg:text-7xl">
              STREAMS & VEILTACTICIAN
            </h1>
            <p className="mt-5 max-w-3xl text-base leading-8 text-slate-300 sm:text-lg">
              One home for PulsePlay broadcasts and featured creator Veiltactician. Watch live gameplay, explore recorded videos, follow the creator journey, and find gaming updates from across the network.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <a href="https://www.twitch.tv/Veiltactician" target="_blank" rel="noreferrer"
                className="rounded-xl bg-cyan-400 px-5 py-3 text-sm font-black text-black transition hover:bg-cyan-300">
                Watch on Twitch →
              </a>
              <a href="#creator-profile"
                className="rounded-xl border border-white/15 bg-white/5 px-5 py-3 text-sm font-bold text-white transition hover:border-cyan-300/50 hover:bg-white/10">
                Meet Veiltactician
              </a>
              <Link to="/videos"
                className="rounded-xl border border-white/15 bg-white/5 px-5 py-3 text-sm font-bold text-white transition hover:border-cyan-300/50 hover:bg-white/10">
                Browse video archive
              </Link>
            </div>
          </div>
        </section>

        <section className="mb-10 grid gap-4 sm:grid-cols-3">
          <BrandCard className="border-cyan-400/20">
            <p className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-500">Featured creator</p>
            <p className="mt-3 text-2xl font-black text-white">Veiltactician</p>
            <p className="mt-2 text-sm text-slate-400">Gaming, streaming, and community powered by PulsePlay.</p>
            <a href="#creator-profile" className="mt-4 inline-block text-sm font-black text-cyan-300 hover:text-cyan-200">Creator profile ↓</a>
          </BrandCard>

          <BrandCard className="border-red-400/20">
            <p className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-500">Broadcast status</p>
            <p className={`mt-3 text-2xl font-black ${streamLoading ? "text-yellow-300" : stream ? "text-red-300" : "text-slate-300"}`}>
              {broadcastStatus}
            </p>
            <p className="mt-2 text-sm text-slate-400">
              {streamLoading ? "Checking the Twitch channel." : stream ? stream.title : "No live PulsePlay broadcast is detected right now."}
            </p>
          </BrandCard>

          <BrandCard className="border-purple-400/20">
            <p className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-500">Recorded gameplay</p>
            <p className="mt-3 text-2xl font-black text-white">Video archive</p>
            <p className="mt-2 text-sm text-slate-400">Catch up on available gameplay and past recordings.</p>
            <Link to="/videos" className="mt-4 inline-block text-sm font-black text-purple-300 hover:text-purple-200">Explore recordings →</Link>
          </BrandCard>
        </section>

        <section id="live-broadcast" className="mb-12 scroll-mt-28">
          <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs font-black uppercase tracking-[0.35em] text-red-400">Live channel</p>
              <h2 className="mt-2 text-3xl font-black text-white sm:text-4xl">Watch Veiltactician</h2>
              <p className="mt-2 max-w-2xl text-sm leading-7 text-slate-400">The featured PulsePlay broadcast. When Veiltactician goes live, watch the channel here.</p>
            </div>
            <span className={`inline-flex w-fit items-center gap-2 rounded-full border px-4 py-2 text-[10px] font-black uppercase tracking-widest ${stream ? "border-red-400/30 bg-red-400/10 text-red-300" : "border-slate-500/30 bg-white/5 text-slate-400"}`}>
              <span className={`h-2 w-2 rounded-full ${stream ? "animate-pulse bg-red-400" : "bg-slate-500"}`} />
              {broadcastStatus}
            </span>
          </div>
          <BrandCard className="overflow-hidden border-red-400/20 p-3 sm:p-5">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3 px-2">
              <div>
                <p className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-500">Featured channel</p>
                <h3 className="mt-1 text-2xl font-black text-white">Veiltactician</h3>
              </div>
              <a href="https://www.twitch.tv/Veiltactician" target="_blank" rel="noreferrer"
                className="text-sm font-bold text-cyan-300 hover:text-cyan-200">Open Twitch channel ↗</a>
            </div>
            <TwitchSection channel="Veiltactician" />
          </BrandCard>
        </section>

        <section id="creator-profile" className="mb-12 scroll-mt-28">
          <div className="mb-6">
            <p className="text-xs font-black uppercase tracking-[0.35em] text-purple-300">Featured PulsePlay Creator</p>
            <h2 className="mt-2 text-3xl font-black text-white sm:text-4xl">Meet Veiltactician</h2>
            <p className="mt-3 max-w-3xl text-sm leading-7 text-slate-400">
              Veiltactician is the featured gaming creator on PulsePlay, sharing console gameplay, livestreams, and the journey of building a gaming community. Follow along on Twitch and explore creator content throughout the network.
            </p>
          </div>
          <div className="grid gap-4 md:grid-cols-3">
            <BrandCard className="h-full border-cyan-400/20">
              <span className="text-3xl">🎮</span>
              <h3 className="mt-4 text-xl font-black text-white">Gameplay Library</h3>
              <p className="mt-2 text-sm leading-6 text-slate-400">Browse available broadcasts, highlights, and recorded gameplay.</p>
              <Link to="/videos" className="mt-5 inline-block text-sm font-black text-cyan-300 hover:text-cyan-200">Explore videos →</Link>
            </BrandCard>
            <BrandCard className="h-full border-pink-400/20">
              <span className="text-3xl">📰</span>
              <h3 className="mt-4 text-xl font-black text-white">Gaming Intel</h3>
              <p className="mt-2 text-sm leading-6 text-slate-400">Keep up with gaming news, announcements, and industry developments.</p>
              <Link to="/news" className="mt-5 inline-block text-sm font-black text-pink-300 hover:text-pink-200">Read gaming news →</Link>
            </BrandCard>
            <BrandCard className="h-full border-purple-400/20">
              <span className="text-3xl">🌐</span>
              <h3 className="mt-4 text-xl font-black text-white">Join the Community</h3>
              <p className="mt-2 text-sm leading-6 text-slate-400">Connect with the PulsePlay network and take part in the conversation.</p>
              <Link to="/community" className="mt-5 inline-block text-sm font-black text-purple-300 hover:text-purple-200">Enter community →</Link>
            </BrandCard>
          </div>
          <div className="mt-6 flex flex-wrap gap-3">
            <a href="https://www.twitch.tv/Veiltactician" target="_blank" rel="noreferrer"
              className="rounded-xl bg-purple-500 px-5 py-3 text-sm font-black text-white transition hover:bg-purple-400">Follow Veiltactician on Twitch ↗</a>
            <a href="#live-broadcast" className="rounded-xl border border-white/15 px-5 py-3 text-sm font-bold text-white transition hover:border-cyan-300/50">Back to live broadcast ↑</a>
          </div>
        </section>

        <section className="mb-12 overflow-hidden rounded-[2rem] border border-cyan-400/20 bg-gradient-to-r from-cyan-950/30 via-[#080b14] to-purple-950/30 p-7 sm:p-9">
          <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
            <div className="max-w-3xl">
              <p className="text-xs font-black uppercase tracking-[0.35em] text-cyan-300">Support the Creator</p>
              <h2 className="mt-3 text-2xl font-black text-white sm:text-3xl">Help Build the Next Level</h2>
              <p className="mt-3 text-sm leading-7 text-slate-300">
                Contributions help Veiltactician build a stronger gaming and streaming setup, including the equipment needed to create more gameplay, broadcasts, and PulsePlay content. Support is completely optional and appreciated.
              </p>
            </div>
            <a href="https://gofund.me/1db375509" target="_blank" rel="noopener noreferrer"
              className="inline-flex shrink-0 items-center justify-center rounded-xl bg-gradient-to-r from-cyan-400 to-purple-500 px-6 py-4 text-sm font-black text-[#05070d] transition hover:brightness-110">
              Support the Mission ↗
            </a>
          </div>
        </section>

        <section className="mb-12 grid gap-6 lg:grid-cols-2">
          <BrandCard className="border-purple-400/20">
            <p className="text-xs font-black uppercase tracking-[0.35em] text-purple-300">Upcoming broadcasts</p>
            <h2 className="mt-3 text-2xl font-black text-white">Stream schedule</h2>
            <p className="mt-3 text-sm leading-7 text-slate-400">No upcoming broadcast times have been announced yet. This section is reserved for confirmed stream dates, games, and special community events.</p>
            <Link to="/community" className="mt-5 inline-block text-sm font-black text-purple-300 hover:text-purple-200">Join the community for updates →</Link>
          </BrandCard>
          <BrandCard className="border-cyan-400/20">
            <p className="text-xs font-black uppercase tracking-[0.35em] text-cyan-300">After the stream</p>
            <h2 className="mt-3 text-2xl font-black text-white">Missed the broadcast?</h2>
            <p className="mt-3 text-sm leading-7 text-slate-400">Visit the PulsePlay video archive for available recordings and gameplay content.</p>
            <Link to="/videos" className="mt-5 inline-block text-sm font-black text-cyan-300 hover:text-cyan-200">Open gameplay archive →</Link>
          </BrandCard>
        </section>

        <div className="flex flex-col gap-3 border-t border-white/10 pt-6 text-[10px] font-bold uppercase tracking-[0.2em] text-slate-500 sm:flex-row sm:items-center sm:justify-between">
          <span>PulsePlay Gaming Network // Streams & Creator Hub</span>
          <a href="#creator-profile" className="text-cyan-400 transition hover:text-cyan-200">Veiltactician creator profile ↑</a>
        </div>
      </div>
    </main>
  );
}
