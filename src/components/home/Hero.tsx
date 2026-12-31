import { useEffect, useState } from "react";
import { NavLink } from "react-router-dom";
import { getSettings } from "../../services/settings";
import BrandButton from "../ui/BrandButton";

const DEFAULT_TITLE = "PULSEPLAY";
const DEFAULT_SUBTITLE = "The Pulse of Gaming";

export default function Hero() {
  const [heroTitle, setHeroTitle] = useState(DEFAULT_TITLE);
  const [heroSubtitle, setHeroSubtitle] = useState(DEFAULT_SUBTITLE);

  useEffect(() => {
    let active = true;

    async function loadBranding() {
      try {
        const data = await getSettings();
        if (!active) return;

        const values = new Map<string, string>(
          data.map((item: { key: string; value: string | null }) => [item.key, item.value ?? ""]),
        );

        setHeroTitle(values.get("hero_title")?.trim() || DEFAULT_TITLE);
        setHeroSubtitle(values.get("hero_subtitle")?.trim() || DEFAULT_SUBTITLE);
      } catch (error) {
        // Keep the branded defaults visible if settings cannot be reached.
        console.error("Unable to load homepage branding settings:", error);
      }
    }

    loadBranding();
    return () => {
      active = false;
    };
  }, []);

  return (
    <section className="relative overflow-hidden py-16 md:py-24">
      <div className="pointer-events-none absolute inset-0 -z-20 bg-gradient-to-r from-purple-600/25 via-cyan-500/15 to-pink-500/20 blur-3xl" />
      <div className="pointer-events-none absolute inset-0 -z-10 pp-scan opacity-25" />

      <div className="mx-auto max-w-7xl px-6">
        <div className="mx-auto max-w-4xl text-center">
          <div className="mx-auto inline-flex items-center gap-3 rounded-full pp-panel px-5 py-2.5 text-xs font-black tracking-[0.2em] text-cyan-300">
            <span className="pp-live-dot" />
            PULSEPLAY ONLINE
          </div>

          <p className="mt-10 text-xs font-black uppercase tracking-[0.4em] text-purple-300 md:text-sm">
            Gaming News • Releases • Gameplay • Community
          </p>

          <h1 className="mt-4 break-words text-6xl font-black leading-none tracking-tight pp-gradient-text sm:text-7xl md:text-9xl">
            {heroTitle}
          </h1>

          <h2 className="mt-5 break-words text-2xl font-black uppercase tracking-[0.12em] text-white md:text-4xl">
            {heroSubtitle}
          </h2>

          <p className="mx-auto mt-6 max-w-2xl text-base leading-8 text-slate-300 md:text-lg">
            Your destination for gaming news, upcoming releases, gameplay, creator broadcasts, and a community built around the games you love.
          </p>

          <div className="mt-9 flex flex-col justify-center gap-3 sm:flex-row">
            <NavLink to="/news">
              <BrandButton variant="primary">📰 Explore Gaming News</BrandButton>
            </NavLink>
            <NavLink to="/veiltactician">
              <BrandButton variant="secondary">🎥 Meet Veiltactician</BrandButton>
            </NavLink>
          </div>

          <div className="mt-8 flex flex-wrap justify-center gap-3 text-xs font-black uppercase tracking-widest text-slate-500">
            <NavLink to="/veiltactician" className="rounded-full border border-pink-400/15 bg-pink-400/5 px-4 py-2 transition hover:border-pink-400/40 hover:text-pink-300">
              🎥 Featured Creator: Veiltactician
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
