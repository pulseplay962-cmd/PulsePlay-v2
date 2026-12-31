import { NavLink } from "react-router-dom";
import Hero from "../components/home/Hero";
import AnnouncementBanner from "../components/home/AnnouncementBanner";
import FeaturedGames from "../components/home/FeaturedGames";
import TwitchSection from "../components/home/TwitchSection";
import LatestVideos from "../components/home/LatestVideos";
import LatestNews from "../components/LatestNews";
import MerchBanner from "../components/MerchBanner";
import SignupPanel from "../components/community/SignupPanel";

const networkDestinations = [
  {
    eyebrow: "FEATURED CREATOR",
    title: "Veiltactician Hub",
    description: "Follow the featured creator, broadcasts, and gameplay.",
    href: "/veiltactician",
    accent: "purple",
    icon: "🎥",
  },
  {
    eyebrow: "DISCOVER",
    title: "Explore Games",
    description: "Browse featured games and find your next mission.",
    href: "/games",
    accent: "cyan",
    icon: "🎮",
  },
  {
    eyebrow: "INTEL",
    title: "Latest News",
    description: "Catch up on gaming stories and network updates.",
    href: "/transmissions",
    accent: "pink",
    icon: "📡",
  },
  {
    eyebrow: "BROADCAST",
    title: "Watch Streams",
    description: "Find Veiltactician's broadcasts and video content.",
    href: "/streams",
    accent: "purple",
    icon: "🎙️",
  },
  {
    eyebrow: "CONNECT",
    title: "Join Community",
    description: "Stay connected with the PulsePlay gaming network.",
    href: "/community",
    accent: "cyan",
    icon: "🌐",
  },
  {
    eyebrow: "LOADOUT",
    title: "Store & Gear",
    description: "Explore PulsePlay apparel, gaming gear and creator equipment.",
    href: "/store",
    accent: "purple",
    icon: "🛒",
  },
  {
    eyebrow: "YOUR VOICE",
    title: "Send Feedback",
    description: "Help shape the next improvements to PulsePlay.",
    href: "/feedback",
    accent: "pink",
    icon: "💬",
  },
] as const;

const accentStyles = {
  cyan: "border-cyan-400/20 hover:border-cyan-300/50 hover:bg-cyan-400/5",
  purple: "border-purple-400/20 hover:border-purple-300/50 hover:bg-purple-400/5",
  pink: "border-pink-400/20 hover:border-pink-300/50 hover:bg-pink-400/5",
} as const;

const eyebrowStyles = {
  cyan: "text-cyan-400",
  purple: "text-purple-400",
  pink: "text-pink-400",
} as const;

function NetworkNavigation() {
  return (
    <section
      aria-labelledby="network-navigation-title"
      className="mx-auto max-w-7xl px-6 py-10 md:py-14"
    >
      <div className="mb-7 flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-xs font-black uppercase tracking-[0.35em] text-cyan-400">
            Enter the network
          </p>
          <h2
            id="network-navigation-title"
            className="mt-2 text-3xl font-black text-white md:text-4xl"
          >
            Your Next Destination
          </h2>
          <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-400 md:text-base">
            Jump straight into the games, stories, broadcasts and community
            that make up PulsePlay.
          </p>
        </div>
        <NavLink
          to="/media-kit"
          className="text-sm font-bold text-purple-300 transition hover:text-purple-200"
        >
          Partnership opportunities <span aria-hidden="true">→</span>
        </NavLink>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {networkDestinations.map((destination) => (
          <NavLink
            key={destination.href}
            to={destination.href}
            className={`group rounded-2xl border bg-[#0b1020]/80 p-5 transition duration-200 hover:-translate-y-1 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cyan-300 ${accentStyles[destination.accent]}`}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className={`text-[10px] font-black uppercase tracking-[0.25em] ${eyebrowStyles[destination.accent]}`}>
                  {destination.eyebrow}
                </p>
                <h3 className="mt-2 text-lg font-black text-white">
                  {destination.title}
                </h3>
              </div>
              <span aria-hidden="true" className="text-2xl">
                {destination.icon}
              </span>
            </div>
            <p className="mt-2 text-sm leading-6 text-slate-400">
              {destination.description}
            </p>
            <span className="mt-4 inline-flex items-center gap-2 text-xs font-black uppercase tracking-wider text-slate-300 transition group-hover:text-white">
              Explore <span aria-hidden="true">→</span>
            </span>
          </NavLink>
        ))}
      </div>
    </section>
  );
}

export default function Home() {
  return (
    <>
      <AnnouncementBanner />
      <Hero />
      <NetworkNavigation />

      <section className="mx-auto max-w-7xl px-6 py-8 md:py-12" aria-labelledby="featured-creator-heading">
        <div className="relative overflow-hidden rounded-3xl border border-purple-400/20 bg-gradient-to-r from-purple-950/40 via-[#0b1020] to-cyan-950/30 p-6 md:p-9">
          <div className="pointer-events-none absolute -right-16 -top-20 h-64 w-64 rounded-full bg-purple-500/10 blur-3xl" />
          <div className="relative flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
            <div>
              <p className="text-xs font-black uppercase tracking-[0.35em] text-purple-300">Featured Creator</p>
              <h2 id="featured-creator-heading" className="mt-2 text-3xl font-black text-white md:text-4xl">Meet Veiltactician</h2>
              <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-300 md:text-base">
                Follow gameplay, broadcasts, and creator updates from the face of PulsePlay's featured gaming channel.
              </p>
            </div>
            <NavLink to="/veiltactician" className="shrink-0 rounded-xl border border-purple-300/30 bg-purple-400/10 px-5 py-3 text-center text-sm font-black text-purple-200 transition hover:border-purple-200/60 hover:bg-purple-400/20">
              Enter Creator Hub →
            </NavLink>
          </div>
        </div>
      </section>

      <section
        aria-label="Veiltactician live stream"
        className="mx-auto max-w-7xl px-6 py-8 md:py-12"
      >
        <TwitchSection channel="Veiltactician" />
      </section>

      <section
        aria-labelledby="featured-games-heading"
        className="mx-auto max-w-7xl px-6 py-8 md:py-12"
      >
        <div className="mb-8">
          <p className="text-xs font-black uppercase tracking-[0.35em] text-cyan-400">
            Discover
          </p>
          <h2
            id="featured-games-heading"
            className="mt-2 text-3xl font-black text-white md:text-4xl"
          >
            Find Your Next Game
          </h2>
          <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-400 md:text-base">
            Explore featured games and discover what is coming next.
          </p>
        </div>
        <FeaturedGames />
      </section>

      <LatestNews />

      <section
        aria-labelledby="latest-videos-heading"
        className="mx-auto max-w-7xl px-6 py-8 md:py-12"
      >
        <div className="mb-8">
          <p className="text-xs font-black uppercase tracking-[0.35em] text-purple-400">
            From the Stream
          </p>
          <h2
            id="latest-videos-heading"
            className="mt-2 text-3xl font-black text-white md:text-4xl"
          >
            Latest Videos
          </h2>
          <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-400 md:text-base">
            Catch up on Veiltactician and the latest PulsePlay video content.
          </p>
        </div>
        <LatestVideos />
      </section>

      <section className="mx-auto max-w-7xl px-6 py-8 md:py-12">
        <MerchBanner />
      </section>

      <section
        aria-labelledby="community-invitation-heading"
        className="mx-auto max-w-7xl px-6 py-12 md:py-16"
      >
        <div className="mb-8 text-center">
          <p className="text-xs font-black uppercase tracking-[0.35em] text-cyan-400">
            You're Invited
          </p>
          <h2
            id="community-invitation-heading"
            className="mt-2 text-3xl font-black text-white md:text-4xl"
          >
            Be Part of PulsePlay
          </h2>
          <p className="mx-auto mt-3 max-w-2xl text-sm leading-7 text-slate-400 md:text-base">
            PulsePlay is built around gamers, creators, and people who simply
            love finding something fun to play. Come hang out and be part of
            the network.
          </p>
        </div>
        <SignupPanel />
      </section>
    </>
  );
}
