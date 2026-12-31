import { useEffect, useState } from "react";
import { getSettings } from "../../services/settings";
import { NavLink } from "react-router-dom";

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [logoUrl, setLogoUrl] = useState("");

  useEffect(() => {
    let active = true;
    getSettings()
      .then((data) => {
        if (!active) return;
        const logo = data.find((item) => item.key === "homepage_logo_url")?.value?.trim() || "";
        setLogoUrl(logo);
      })
      .catch((error) => console.error("Unable to load PulsePlay logo setting:", error));
    return () => { active = false; };
  }, []);

  const links = [
    { name: "Home", icon: "🏠", path: "/" },
    { name: "Games", icon: "🎮", path: "/games" },
    { name: "Streams", icon: "📡", path: "/streams" },
    { name: "Veiltactician", icon: "🎥", path: "/veiltactician" },
    { name: "Store", icon: "🛒", path: "/store" },
    { name: "Gaming Gear", icon: "⚡", path: "/gaming-gear" },
    { name: "Latest Transmissions", icon: "📡", path: "/transmissions" },
    { name: "Community", icon: "🌐", path: "/community" },
    { name: "Feedback", icon: "📝", path: "/feedback" },
    { name: "About", icon: "📖", path: "/about" },
    { name: "Contact", icon: "💬", path: "/contact" },
  ];

  return (
    <header className="sticky top-0 z-50 px-4 py-4">
      <nav className="mx-auto max-w-[1600px] overflow-hidden rounded-2xl border border-cyan-500/20 bg-black/55 shadow-[0_0_40px_rgba(34,211,238,.08)] backdrop-blur-xl">
        <div className="flex items-center justify-between border-b border-white/5 px-6 py-2 text-[10px] uppercase tracking-[.35em] text-slate-500">
          <div className="flex items-center gap-2">
            <span className="pp-live-dot" />
            <span className="text-green-400">System Online</span>
          </div>
          <div className="hidden md:block">PulsePlay Gaming Network</div>
          <div className="text-cyan-400">Build v2.1</div>
        </div>

        <div className="flex items-center justify-between gap-4 px-6 py-4">
          <NavLink to="/" onClick={() => setOpen(false)} className="group flex shrink-0 items-center gap-4">
            {logoUrl ? (
              <img
                src={logoUrl}
                alt="PulsePlay logo"
                className="h-14 w-14 rounded-2xl object-contain shadow-[0_0_35px_rgba(34,211,238,.25)] transition-transform duration-300 group-hover:scale-105"
                onError={() => setLogoUrl("")}
              />
            ) : (
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-purple-600 via-purple-500 to-cyan-400 font-black text-black shadow-[0_0_35px_rgba(34,211,238,.45)] transition-all duration-300 group-hover:rotate-6 group-hover:scale-110">
                PP
              </div>
            )}
            <div>
              <h1 className="text-3xl font-black pp-gradient-text">PulsePlay</h1>
              <p className="text-[11px] uppercase tracking-[.45em] text-cyan-400">Gaming Command Center</p>
            </div>
          </NavLink>

          <div className="hidden min-w-0 flex-1 items-center justify-end gap-1 2xl:flex">
            {links.map((link) => (
              <NavLink
                key={link.path}
                to={link.path}
                className={({ isActive }) => `relative flex shrink-0 items-center gap-1.5 rounded-xl px-3 py-2.5 text-xs font-bold transition-all duration-300 ${isActive ? "bg-cyan-400 text-black shadow-[0_0_25px_rgba(34,211,238,.5)]" : "text-slate-300 hover:bg-white/5 hover:text-cyan-300"}`}
              >
                <span className="text-base">{link.icon}</span>
                {link.name}
              </NavLink>
            ))}
          </div>

          <div className="hidden shrink-0 items-center gap-3 2xl:flex">
            <NavLink to="/media-kit" className={({ isActive }) => `rounded-xl border px-4 py-2.5 text-xs font-black uppercase tracking-widest transition-all ${isActive ? "border-purple-300 bg-purple-400 text-black" : "border-purple-400/30 bg-purple-400/10 text-purple-300 hover:border-purple-300/60 hover:bg-purple-400/20"}`}>
              📋 Media Kit
            </NavLink>
            <div className="text-right">
              <div className="text-[10px] uppercase tracking-widest text-slate-500">Network Status</div>
              <div className="text-sm font-bold text-green-400">● Online</div>
            </div>
            <NavLink to="/gaming-gear" className={({ isActive }) => `rounded-xl border px-4 py-2.5 text-xs font-black uppercase tracking-widest transition-all ${isActive ? "border-cyan-300 bg-cyan-400 text-black" : "border-cyan-400/30 bg-cyan-400/10 text-cyan-300 hover:border-cyan-300/60 hover:bg-cyan-400/20"}`}>
              ⚡ Gaming Gear
            </NavLink>
            <a href="https://throne.com/veiltactician" target="_blank" rel="noopener noreferrer" className="rounded-xl bg-gradient-to-r from-purple-600 to-pink-500 px-4 py-2.5 text-xs font-black shadow-[0_0_30px_rgba(236,72,153,.35)] transition-all duration-300 hover:-translate-y-1 hover:scale-105">
              🎁 Support
            </a>
          </div>

          <button onClick={() => setOpen(!open)} className="shrink-0 text-4xl text-cyan-400 transition hover:scale-110 2xl:hidden" aria-label="Toggle Menu">
            {open ? "✕" : "☰"}
          </button>
        </div>

        {open && (
          <div className="border-t border-white/10 bg-black/70 p-5 backdrop-blur-xl 2xl:hidden">
            <div className="grid gap-3">
              {links.map((link) => (
                <NavLink
                  key={link.path}
                  to={link.path}
                  onClick={() => setOpen(false)}
                  className={({ isActive }) => `flex items-center gap-3 rounded-xl px-5 py-4 font-bold transition-all ${isActive ? "bg-cyan-400 text-black" : "bg-white/5 text-slate-300 hover:bg-white/10"}`}
                >
                  <span className="text-xl">{link.icon}</span>
                  {link.name}
                </NavLink>
              ))}
              <NavLink to="/media-kit" onClick={() => setOpen(false)} className={({ isActive }) => `flex items-center gap-3 rounded-xl px-5 py-4 font-black transition-all ${isActive ? "bg-purple-400 text-black" : "bg-purple-400/10 text-purple-300 hover:bg-purple-400/20"}`}>
                <span className="text-xl">📋</span>
                Media Kit
              </NavLink>
              <a href="https://throne.com/veiltactician" target="_blank" rel="noopener noreferrer" className="mt-3 rounded-xl bg-gradient-to-r from-purple-600 to-pink-500 px-5 py-4 text-center font-black text-white">
                🎁 Support Creator
              </a>
            </div>
          </div>
        )}
      </nav>
    </header>
  );
}
