import { useState } from "react";

import BrandCard from "../components/ui/BrandCard";
import BrandButton from "../components/ui/BrandButton";
import { submitPartnershipInquiry } from "../services/partnerships";

const partnershipTypes = [
  "Sponsorship",
  "Equipment sponsorship / donation",
  "Product collaboration",
  "Affiliate partnership",
  "Sponsored content",
  "Product review",
  "Giveaway",
  "Creator partnership",
  "Other",
];

const partnershipBenefits = [
  ["🎮", "Gaming-Focused Exposure", "Reach players, creators, and gaming enthusiasts through PulsePlay content and channels."],
  ["📡", "Creator Integration", "Explore Twitch and creator-focused activations built around authentic gaming content."],
  ["📱", "Social Promotion", "Potential campaign support across Facebook, short-form video, Reels, and community content."],
  ["📰", "Editorial Content", "Feature relevant products and brands through gaming guides, reviews, news, and sponsored content."],
  ["🎁", "Community Activations", "Build engagement through giveaways, community events, launches, and special campaigns."],
  ["⚡", "Affiliate Partnerships", "Connect relevant gaming products with the PulsePlay commerce and content ecosystem."],
];

const equipmentPriorities = [
  {
    priority: "PRIORITY 1 — PRIMARY GOAL",
    title: "Complete Gaming PC",
    description: "Our first objective is a complete gaming desktop to support future gaming, streaming, editing, and content production.",
    items: ["Complete gaming desktop", "Graphics card", "Processor and motherboard", "RAM and storage", "Power supply, case, and cooling"],
    accent: "border-cyan-400/30 bg-cyan-400/5",
    label: "text-cyan-300",
  },
  {
    priority: "PRIORITY 2",
    title: "Professional Streaming Equipment",
    description: "Once the PC goal is underway, we want to improve stream quality and production capabilities.",
    items: ["Professional microphone", "Webcam", "Capture card", "Gaming monitor", "Lighting equipment"],
    accent: "border-purple-400/30 bg-purple-400/5",
    label: "text-purple-300",
  },
  {
    priority: "PRIORITY 3",
    title: "Gaming & Streaming Accessories",
    description: "Additional accessories can help complete and improve the overall gaming and streaming setup.",
    items: ["Headset", "Keyboard and mouse", "Microphone accessories", "Streaming accessories", "Additional monitors and peripherals"],
    accent: "border-pink-400/30 bg-pink-400/5",
    label: "text-pink-300",
  },
];

const sponsorLevels = [
  {
    title: "Founding Partner",
    description: "For a business providing a complete gaming PC or a substantial equipment contribution.",
    recognition: ["Featured sponsor recognition", "PulsePlay sponsor spotlight", "Veiltactician social acknowledgment", "Agreed Twitch sponsorship placement"],
    accent: "border-cyan-400/30",
  },
  {
    title: "Platinum Partner",
    description: "For businesses contributing major PC components or professional streaming equipment.",
    recognition: ["Website sponsor recognition", "Dedicated social appreciation", "Product feature opportunities", "Agreed brand mentions"],
    accent: "border-purple-400/30",
  },
  {
    title: "Community Partner",
    description: "For businesses contributing individual PC components, gaming accessories, or equipment.",
    recognition: ["Sponsor appreciation post", "Website recognition", "Community acknowledgment"],
    accent: "border-pink-400/30",
  },
  {
    title: "Supporting Partner",
    description: "For individuals and businesses providing smaller contributions, equipment, or services.",
    recognition: ["Public thank-you", "Community appreciation", "Supporter recognition where appropriate"],
    accent: "border-white/15",
  },
];

const partnershipCategories = [
  "Gaming Hardware",
  "Gaming Peripherals",
  "Creator Equipment",
  "Gaming Displays",
  "Gaming Setup",
  "Gaming Software",
  "Gaming Lifestyle",
];

const sponsorCommitments = [
  "Treat donated and sponsored equipment responsibly.",
  "Provide honest product feedback and genuine experiences.",
  "Acknowledge sponsors appropriately and disclose sponsored relationships.",
  "Follow promotional commitments agreed upon with each partner.",
  "Share available performance and engagement information.",
  "Maintain professional communication and be transparent about progress.",
];

export default function Partners() {
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    company_name: "",
    contact_name: "",
    email: "",
    website: "",
    partnership_type: "Sponsorship",
    message: "",
    campaign_start: "",
    campaign_end: "",
    budget: "",
    how_heard: "",
  });

  function updateField(field: keyof typeof form, value: string) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      await submitPartnershipInquiry({
        ...form,
        website: form.website || undefined,
        campaign_start: form.campaign_start || undefined,
        campaign_end: form.campaign_end || undefined,
        budget: form.budget || undefined,
        how_heard: form.how_heard || undefined,
      });

      setSubmitted(true);
      setForm({
        company_name: "",
        contact_name: "",
        email: "",
        website: "",
        partnership_type: "Sponsorship",
        message: "",
        campaign_start: "",
        campaign_end: "",
        budget: "",
        how_heard: "",
      });
    } catch (err: any) {
      console.error("Partnership inquiry error:", err);
      setError(err?.message || "Unable to submit the partnership request.");
    } finally {
      setLoading(false);
    }
  }

  const inputClass =
    "w-full rounded-xl border border-white/10 bg-black/40 p-3 text-white outline-none transition placeholder:text-slate-600 focus:border-cyan-400/50";

  return (
    <main className="px-6 py-16 md:py-20">
      <section className="mx-auto max-w-6xl text-center">
        <div className="inline-flex rounded-full px-5 py-2 pp-hud text-sm font-black tracking-[0.25em] text-cyan-300">
          🤝 PARTNERSHIP NETWORK
        </div>

        <h1 className="mt-8 text-5xl font-black pp-gradient-text md:text-6xl">
          PARTNER WITH PULSEPLAY
        </h1>

        <p className="mx-auto mt-5 max-w-3xl text-lg leading-relaxed text-slate-400">
          LEVEL UP TOGETHER. PulsePlay.online connects gaming, streaming,
          community, content, and gaming products through one unified command
          center. We welcome local and national businesses interested in
          building authentic relationships with gaming creators and communities.
        </p>
      </section>

      <section className="mx-auto mt-14 grid max-w-6xl gap-6 md:grid-cols-2 lg:grid-cols-3">
        {partnershipBenefits.map(([icon, title, description]) => (
          <BrandCard key={title}>
            <div className="text-3xl">{icon}</div>
            <h2 className="mt-4 text-xl font-black text-white">{title}</h2>
            <p className="mt-3 leading-relaxed text-slate-400">{description}</p>
          </BrandCard>
        ))}
      </section>

      <section className="mx-auto mt-16 max-w-6xl">
        <div className="rounded-3xl border border-cyan-400/20 bg-gradient-to-br from-cyan-950/30 via-[#080d1b] to-purple-950/30 p-7 md:p-10">
          <p className="text-xs font-black uppercase tracking-[0.35em] text-cyan-400">
            VEILTACTICIAN × PULSEPLAY
          </p>
          <h2 className="mt-3 text-3xl font-black text-white md:text-4xl">
            BUILD THE NEXT LEVEL.
          </h2>
          <p className="mt-5 max-w-4xl leading-relaxed text-slate-300">
            Veiltactician is a gaming creator focused on PlayStation gameplay,
            Twitch streaming, and community growth. PulsePlay is a growing
            gaming network focused on gaming news, content, gear, streaming,
            and community engagement. Together, the two brands offer potential
            partners an opportunity to support an emerging creator and a
            developing gaming platform.
          </p>
          <div className="mt-6 grid gap-4 md:grid-cols-2">
            <div className="rounded-2xl border border-white/10 bg-black/20 p-5">
              <h3 className="font-black text-white">VEILTACTICIAN — GAMING CREATOR</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-400">
                Gameplay, Twitch streaming, gaming content, and building
                connections with fellow gamers.
              </p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-black/20 p-5">
              <h3 className="font-black text-white">PULSEPLAY — GAMING NETWORK</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-400">
                Gaming news and articles, gaming gear, creator promotion,
                entertainment, and community engagement.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto mt-16 max-w-6xl">
        <div className="mb-8 text-center">
          <div className="text-sm font-black tracking-[0.25em] text-cyan-400">
            SPONSOR MEDIA KIT
          </div>
          <h2 className="mt-3 text-3xl font-black text-white md:text-4xl">
            OUR EQUIPMENT SPONSORSHIP GOALS
          </h2>
          <p className="mx-auto mt-3 max-w-3xl text-slate-400">
            Our primary goal is to obtain a complete gaming PC. Professional
            streaming equipment and accessories follow as the setup grows.
            Contributions can be complete systems, individual components,
            refurbished equipment in good working condition, or financial
            support toward the equipment goal.
          </p>
        </div>

        <div className="grid gap-5 lg:grid-cols-3">
          {equipmentPriorities.map((item) => (
            <div key={item.title} className={`rounded-2xl border p-6 ${item.accent}`}>
              <p className={`text-xs font-black tracking-[0.22em] ${item.label}`}>
                {item.priority}
              </p>
              <h3 className="mt-3 text-2xl font-black text-white">{item.title}</h3>
              <p className="mt-3 min-h-20 text-sm leading-relaxed text-slate-400">
                {item.description}
              </p>
              <ul className="mt-5 space-y-3">
                {item.items.map((entry) => (
                  <li key={entry} className="flex gap-2 text-sm text-slate-300">
                    <span className="text-cyan-400">◆</span>
                    <span>{entry}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto mt-16 max-w-6xl">
        <div className="mb-8 text-center">
          <p className="text-xs font-black uppercase tracking-[0.35em] text-purple-400">
            Partnership Opportunities
          </p>
          <h2 className="mt-3 text-3xl font-black text-white md:text-4xl">
            SPONSORSHIP PARTNERSHIP LEVELS
          </h2>
          <p className="mx-auto mt-3 max-w-3xl text-slate-400">
            We welcome local and national sponsors. These are flexible
            contribution categories, not fixed-price packages. Equipment,
            components, services, and financial contributions are all welcome.
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          {sponsorLevels.map((level) => (
            <div key={level.title} className={`rounded-2xl border bg-[#0d1324]/80 p-6 ${level.accent}`}>
              <h3 className="text-2xl font-black text-white">{level.title}</h3>
              <p className="mt-3 leading-relaxed text-slate-400">{level.description}</p>
              <p className="mt-5 text-xs font-black uppercase tracking-[0.2em] text-cyan-300">
                Potential Partner Recognition
              </p>
              <ul className="mt-3 space-y-2">
                {level.recognition.map((item) => (
                  <li key={item} className="flex gap-2 text-sm text-slate-300">
                    <span className="text-cyan-400">✓</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <p className="mt-5 text-center text-xs leading-relaxed text-slate-500">
          All recognition and promotional commitments will be agreed upon with
          each sponsor and depend on the contribution, available audience,
          platform capabilities, and partnership terms.
        </p>
      </section>

      <section className="mx-auto mt-16 grid max-w-6xl gap-6 lg:grid-cols-2">
        <BrandCard>
          <p className="text-xs font-black uppercase tracking-[0.3em] text-cyan-400">
            Why Partner With Us
          </p>
          <h2 className="mt-3 text-2xl font-black text-white">
            TWO CONNECTED GAMING BRANDS
          </h2>
          <ul className="mt-5 space-y-4 text-sm leading-relaxed text-slate-300">
            <li><strong className="text-white">Two connected brands:</strong> Support an emerging gaming creator and a developing gaming network.</li>
            <li><strong className="text-white">Authentic content:</strong> Feature products that genuinely support gaming and streaming.</li>
            <li><strong className="text-white">Long-term growth:</strong> Build a relationship beyond a one-time contribution.</li>
            <li><strong className="text-white">Community development:</strong> Help create opportunities for gamers and businesses to connect.</li>
          </ul>
        </BrandCard>

        <BrandCard>
          <p className="text-xs font-black uppercase tracking-[0.3em] text-purple-400">
            Our Commitment
          </p>
          <h2 className="mt-3 text-2xl font-black text-white">
            PROFESSIONAL. TRANSPARENT. AUTHENTIC.
          </h2>
          <ul className="mt-5 space-y-3">
            {sponsorCommitments.map((item) => (
              <li key={item} className="flex gap-3 text-sm leading-relaxed text-slate-300">
                <span className="text-cyan-400">✓</span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
          <p className="mt-4 text-xs leading-relaxed text-slate-500">
            We do not promise guaranteed sales, audience numbers, or exposure
            that we cannot substantiate. Sponsored relationships will be
            disclosed appropriately.
          </p>
        </BrandCard>
      </section>

      <section className="mx-auto mt-16 max-w-6xl">
        <div className="mb-8 text-center">
          <div className="text-sm font-black tracking-[0.25em] text-purple-400">
            PARTNERSHIP CATEGORIES
          </div>
          <h2 className="mt-3 text-3xl font-black text-white">
            BUILT FOR THE GAMING ECOSYSTEM
          </h2>
          <p className="mx-auto mt-3 max-w-2xl text-slate-400">
            PulsePlay is open to relevant opportunities involving gaming
            hardware, peripherals, creator equipment, displays, gaming
            setups, software, and gaming lifestyle products.
          </p>
        </div>

        <div className="flex flex-wrap justify-center gap-3">
          {partnershipCategories.map((category) => (
            <span
              key={category}
              className="rounded-full border border-cyan-400/20 bg-cyan-400/5 px-4 py-2 text-sm font-bold text-cyan-300"
            >
              {category}
            </span>
          ))}
        </div>
      </section>

      <section className="mx-auto mt-16 max-w-4xl">
        <BrandCard>
          {submitted ? (
            <div className="py-10 text-center">
              <div className="text-5xl">✅</div>
              <h2 className="mt-5 text-3xl font-black text-green-400">
                PARTNERSHIP REQUEST RECEIVED
              </h2>
              <p className="mx-auto mt-4 max-w-xl text-slate-400">
                Thanks for reaching out to PulsePlay. Your opportunity has
                been sent to the partnership queue for review.
              </p>
            </div>
          ) : (
            <>
              <div className="mb-8">
                <div className="text-sm font-black tracking-[0.25em] text-pink-400">
                  BECOME A PULSEPLAY PARTNER
                </div>
                <h2 className="mt-3 text-3xl font-black text-white">
                  LET&apos;S BUILD THE NEXT LEVEL TOGETHER
                </h2>
                <p className="mt-3 text-slate-400">
                  Are you a local business, PC builder, gaming hardware brand,
                  or streaming equipment company? Tell us about your
                  sponsorship, equipment donation, product, or collaboration
                  opportunity. We&apos;ll review the request and follow up
                  with next steps.
                </p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="grid gap-5 md:grid-cols-2">
                  <input className={inputClass} placeholder="Company / Brand *" value={form.company_name} onChange={(e) => updateField("company_name", e.target.value)} required />
                  <input className={inputClass} placeholder="Contact Name *" value={form.contact_name} onChange={(e) => updateField("contact_name", e.target.value)} required />
                  <input className={inputClass} type="email" placeholder="Email *" value={form.email} onChange={(e) => updateField("email", e.target.value)} required />
                  <input className={inputClass} type="url" placeholder="Website" value={form.website} onChange={(e) => updateField("website", e.target.value)} />
                  <select className={inputClass} value={form.partnership_type} onChange={(e) => updateField("partnership_type", e.target.value)}>
                    {partnershipTypes.map((type) => <option key={type}>{type}</option>)}
                  </select>
                  <input className={inputClass} placeholder="Estimated Budget (optional)" value={form.budget} onChange={(e) => updateField("budget", e.target.value)} />
                  <input className={inputClass} type="date" aria-label="Campaign start" value={form.campaign_start} onChange={(e) => updateField("campaign_start", e.target.value)} />
                  <input className={inputClass} type="date" aria-label="Campaign end" value={form.campaign_end} onChange={(e) => updateField("campaign_end", e.target.value)} />
                </div>

                <input className={inputClass} placeholder="How did you hear about PulsePlay?" value={form.how_heard} onChange={(e) => updateField("how_heard", e.target.value)} />

                <textarea className={`${inputClass} min-h-40`} placeholder="Tell us about your opportunity, the equipment you can provide, or the partnership you have in mind *" value={form.message} onChange={(e) => updateField("message", e.target.value)} required />

                {error && <p className="text-sm text-red-400">{error}</p>}

                <BrandButton type="submit" disabled={loading}>
                  {loading ? "TRANSMITTING..." : "SEND PARTNERSHIP INQUIRY"}
                </BrandButton>
              </form>
            </>
          )}
        </BrandCard>
      </section>

      <div className="mx-auto mt-10 max-w-6xl text-center">
        <p className="text-xs font-black uppercase tracking-[0.3em] text-slate-500">
          VEILTACTICIAN × PULSEPLAY — BUILD THE NEXT LEVEL
        </p>
      </div>
    </main>
  );
}
