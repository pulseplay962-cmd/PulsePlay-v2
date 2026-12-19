import { NavLink } from "react-router-dom";
import BrandButton from "../ui/BrandButton";

export default function Hero() {
  return (
    <section className="relative isolate overflow-hidden py-16 md:py-24">
      <div className="pointer-events-none absolute inset-0 -z-20 bg-gradient-to-r from-purple-600/25 via-cyan-500/15 to-pink-500/20 blur-3xl" />
      <div className="pointer-events-none absolute inset-0 -z-10 pp-scan opacity-25" />

      <div className="mx-auto max-w-7xl px-6">
        <div className="mx-auto max-w-5xl text-center">
          <div className="mx-auto inline-flex items-center gap-3 rounded-full pp-panel px-5 py-2.5 text-xs font-black tracking-[0.2em] text-cyan-300">
            <span className="pp-live-dot" />
            PULSEPLAY GAMING NETWORK
          </div>

          <p className="mt-8 text-xs font-black uppercase tracking-[0.4em] text-purple-300 md:text-sm">
            Gaming • Streaming • News • Community
          </p>

          <h1 className="mt-4 text-5xl font-black uppercase leading-[0.98] tracking-tight text-white sm:text-6xl md:text-8xl">
            Enter the{" "}
            <span className="pp-gradient-text">PulsePlay Network</span>
          </h1>

          <p className="mx-auto mt-6 max-w-2xl text-base leading-8 text-slate-300 md:text-lg">
            Gaming, streaming, gaming news, gear, and a community built for
            players. Everything you love about gaming, connected in one place.
          </p>

          <div className="mt-9 flex flex-col justify-center gap-3 sm:flex-row">
            <NavLink to="/games" className="inline-flex justify-center">
              <BrandButton variant="primary">🎮 Explore Games</BrandButton>
            </NavLink>
            <NavLink to="/streams" className="inline-flex justify-center">
              <BrandButton variant="secondary">📡 Watch Veiltactician</BrandButton>
            </NavLink>
          </div>

          <div className="mt-8 flex flex-wrap justify-center gap-3 text-xs font-black uppercase tracking-widest text-slate-500">
            <NavLink to="/transmissions" className="rounded-full border border-pink-400/15 bg-pink-400/5 px-4 py-2 transition hover:border-pink-400/40 hover:text-pink-300">
              📡 Latest Transmissions
            </NavLink>
            <NavLink to="/community" className="rounded-full border border-cyan-400/15 bg-cyan-400/5 px-4 py-2 transition hover:border-cyan-400/40 hover:text-cyan-300">
              🌐 Community
            </NavLink>
            <NavLink to="/store" className="rounded-full border border-purple-400/15 bg-purple-400/5 px-4 py-2 transition hover:border-purple-400/40 hover:text-purple-300">
              🛒 Store
            </NavLink>
          </div>
        </div>
      </div>
    </section>
  );
}
