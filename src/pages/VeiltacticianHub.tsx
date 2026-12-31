import { Link } from "react-router-dom";

import TwitchSection from "../components/home/TwitchSection";
import BrandCard from "../components/ui/BrandCard";
import BrandButton from "../components/ui/BrandButton";

export default function VeiltacticianHub() {
  return (
    <main className="min-h-[72vh] px-4 py-10 text-white sm:px-6 sm:py-14">
      <div className="mx-auto max-w-7xl">
        <section className="relative mb-12 overflow-hidden rounded-[2rem] border border-purple-500/25 bg-gradient-to-br from-purple-950/50 via-[#080b16] to-cyan-950/30 p-7 shadow-[0_0_70px_rgba(139,92,246,.10)] sm:p-10 lg:p-14">
          <div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-purple-500/15 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-32 -left-20 h-80 w-80 rounded-full bg-cyan-500/10 blur-3xl" />
          <div className="relative">
            <span className="inline-flex items-center rounded-full border border-purple-400/25 bg-purple-400/10 px-4 py-2 text-[10px] font-black uppercase tracking-[0.3em] text-purple-200">
              Featured PulsePlay Creator
            </span>
            <p className="mt-7 text-xs font-black uppercase tracking-[0.4em] text-cyan-300">Gaming • Streaming • Community</p>
            <h1 className="mt-3 text-5xl font-black tracking-tight pp-gradient-text sm:text-6xl lg:text-8xl">VEILTACTICIAN</h1>
            <p className="mt-5 max-w-3xl text-base leading-8 text-slate-300 sm:text-lg">
              Follow the gameplay, broadcasts, and gaming journey of Veiltactician — featured on the PulsePlay Gaming Network.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a href="https://www.twitch.tv/Veiltactician" target="_blank" rel="noreferrer">
                <BrandButton>Visit Twitch Channel →</BrandButton>
              </a>
              <Link to="/videos"><BrandButton variant="secondary">Browse Gameplay Videos</BrandButton></Link>
            </div>
          </div>
        </section>

        <section className="mb-12">
          <div className="mb-6">
            <p className="text-xs font-black uppercase tracking-[0.35em] text-red-400">Primary Broadcast</p>
            <h2 className="mt-2 text-3xl font-black text-white sm:text-4xl">Watch Veiltactician</h2>
            <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-400">The channel's current broadcast status and stream appear here when available.</p>
          </div>
          <BrandCard className="overflow-hidden border-purple-400/20 p-3 sm:p-5">
            <TwitchSection channel="Veiltactician" />
          </BrandCard>
        </section>

        <section className="mb-12">
          <div className="mb-6">
            <p className="text-xs font-black uppercase tracking-[0.35em] text-cyan-400">Creator Content</p>
            <h2 className="mt-2 text-3xl font-black text-white sm:text-4xl">Explore the Journey</h2>
            <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-400">Find gameplay, gaming coverage, and community activity across PulsePlay.</p>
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
        </section>
      </div>
    </main>
  );
}
