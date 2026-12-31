import { useEffect, useMemo, useState } from "react";
import { getSettings, updateSetting } from "../../services/settings";

type SettingsMap = Record<string, string>;

const sections = [
  {
    title: "Homepage branding",
    description: "Update the PulsePlay name treatment and tagline shown in the homepage hero.",
    fields: [
      { key: "hero_title", label: "Hero Title", help: "The large brand title displayed in the homepage hero.", kind: "text" },
      { key: "hero_subtitle", label: "Hero Subtitle", help: "The tagline displayed directly beneath the brand title.", kind: "text" },
      { key: "website_url", label: "Website URL", help: "The public address for PulsePlay.online.", kind: "url" },
    ],
  },
  {
    title: "Homepage display",
    description: "Control the logo, featured game panel, and announcement shown on the public homepage.",
    fields: [
      { key: "homepage_logo_url", label: "Logo Image URL", help: "Optional HTTPS image URL for the PulsePlay logo in the site navigation. Leave blank to use the built-in PP mark.", kind: "url" },
      { key: "homepage_featured_games_enabled", label: "Show Featured Games", help: "Turn the homepage Featured Games section on or off.", kind: "toggle" },
      { key: "homepage_featured_games_limit", label: "Featured Games Count", help: "Choose how many featured games appear (1–12).", kind: "number" },
      { key: "homepage_announcement_enabled", label: "Show Announcement", help: "Display the announcement banner above the homepage hero.", kind: "toggle" },
      { key: "homepage_announcement_message", label: "Announcement Message", help: "Short public message shown in the homepage announcement banner (240 characters max).", kind: "textarea" },
    ],
  },
  {
    title: "Streaming & community",
    description: "Keep your creator and community destinations up to date.",
    fields: [
      { key: "twitch_channel", label: "Twitch Channel", help: "Your Twitch channel name or channel reference.", kind: "text" },
      { key: "discord_url", label: "Discord", help: "Invite link for your community server.", kind: "url" },
      { key: "youtube_url", label: "YouTube", help: "Your YouTube channel URL.", kind: "url" },
    ],
  },
  {
    title: "Support & affiliate links",
    description: "Manage the external destinations used for creator support and affiliate referrals.",
    fields: [
      { key: "amazon_url", label: "Amazon Affiliate", help: "Your Amazon Associates storefront or tagged link.", kind: "url" },
      { key: "throne_url", label: "Throne Wishlist", help: "Your public Throne wishlist URL.", kind: "url" },
    ],
  },
] as const;

const urlKeys = new Set(["website_url", "amazon_url", "throne_url", "discord_url", "youtube_url", "homepage_logo_url"]);

export default function Settings() {
  const [settings, setSettings] = useState<SettingsMap>({});
  const [dirtyKeys, setDirtyKeys] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [saveMessage, setSaveMessage] = useState("");
  const [validationError, setValidationError] = useState("");

  useEffect(() => {
    let active = true;

    async function load() {
      try {
        const data = await getSettings();
        if (!active) return;
        const map: SettingsMap = {};
        data.forEach((item: { key: string; value: string | null }) => {
          map[item.key] = item.value ?? "";
        });
        map.homepage_logo_url ??= "";
        map.homepage_featured_games_enabled ??= "true";
        map.homepage_featured_games_limit ??= "6";
        map.homepage_announcement_enabled ??= "false";
        map.homepage_announcement_message ??= "";
        setSettings(map);
        setLoadError("");
      } catch (err) {
        console.error(err);
        if (active) setLoadError("We couldn't load site settings. Please refresh and try again.");
      } finally {
        if (active) setLoading(false);
      }
    }

    load();
    return () => {
      active = false;
    };
  }, []);

  const hasChanges = dirtyKeys.length > 0;
  const changedCount = useMemo(() => dirtyKeys.length, [dirtyKeys]);

  function update(key: string, value: string) {
    setSettings((prev) => ({ ...prev, [key]: value }));
    setDirtyKeys((prev) => (prev.includes(key) ? prev : [...prev, key]));
    setSaveMessage("");
    setValidationError("");
  }

  function validate() {
    for (const key of dirtyKeys) {
      const value = (settings[key] || "").trim();
      if (urlKeys.has(key) && value) {
        try {
          const parsed = new URL(value);
          if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
            throw new Error("Unsupported protocol");
          }
        } catch {
          return "Please enter a complete URL beginning with https:// or http://.";
        }
      }
    }
    if ((settings.homepage_announcement_message || "").length > 240) {
      return "Announcement messages must be 240 characters or fewer.";
    }
    const gameLimit = Number(settings.homepage_featured_games_limit || "6");
    if (!Number.isInteger(gameLimit) || gameLimit < 1 || gameLimit > 12) {
      return "Featured games count must be a whole number from 1 to 12.";
    }
    return "";
  }

  async function save() {
    const error = validate();
    if (error) {
      setValidationError(error);
      return;
    }
    if (!hasChanges) {
      setSaveMessage("There are no unsaved changes.");
      return;
    }

    setSaving(true);
    setSaveMessage("");
    setValidationError("");

    try {
      for (const key of dirtyKeys) {
        await updateSetting(key, settings[key] ?? "");
      }
      setDirtyKeys([]);
      setSaveMessage("Your site settings have been saved.");
    } catch (err) {
      console.error(err);
      setValidationError("Some settings could not be saved. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <main className="mx-auto max-w-5xl">
      <div className="mb-8">
        <p className="mb-2 text-sm font-bold uppercase tracking-[0.2em] text-cyan-400">
          PulsePlay Control Center
        </p>
        <h1 className="text-4xl font-black text-white">Site Settings</h1>
        <p className="mt-3 max-w-3xl text-sm leading-6 text-slate-400">
          Manage the website details and links used across the PulsePlay network.
          Changes are saved to the existing site settings store.
        </p>
      </div>

      {loading ? (
        <div className="rounded-xl border border-slate-700 bg-[#111827] p-6 text-slate-300" role="status">
          Loading site settings…
        </div>
      ) : loadError ? (
        <div className="rounded-xl border border-red-500/40 bg-red-950/30 p-6 text-red-200" role="alert">
          {loadError}
        </div>
      ) : (
        <div className="space-y-6">
          {sections.map((section) => (
            <section key={section.title} className="rounded-xl border border-slate-700 bg-[#111827] p-6 md:p-8">
              <div className="mb-6">
                <h2 className="text-xl font-bold text-white">{section.title}</h2>
                <p className="mt-2 text-sm text-slate-400">{section.description}</p>
              </div>
              <div className="grid gap-5 md:grid-cols-2">
                {section.fields.map((field) => (
                  <div key={field.key} className="min-w-0">
                    <label htmlFor={field.key} className="mb-2 block text-sm font-bold text-slate-100">
                      {field.label}
                    </label>
                    {field.kind === "toggle" ? (
                      <div className="flex min-h-12 items-center gap-3 rounded-lg border border-slate-700 bg-[#1f2937] px-3 text-sm font-semibold text-slate-100">
                        <input
                          id={field.key}
                          type="checkbox"
                          checked={(settings[field.key] || "false") === "true"}
                          onChange={(event) => update(field.key, event.target.checked ? "true" : "false")}
                          className="h-5 w-5 accent-cyan-400"
                        />
                        {settings[field.key] === "true" ? "Enabled" : "Disabled"}
                      </div>
                    ) : field.kind === "textarea" ? (
                      <textarea
                        id={field.key}
                        rows={3}
                        maxLength={240}
                        value={settings[field.key] || ""}
                        onChange={(event) => update(field.key, event.target.value)}
                        className="w-full resize-y rounded-lg border border-slate-700 bg-[#1f2937] p-3 text-white outline-none transition focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/20"
                      />
                    ) : (
                      <input
                        id={field.key}
                        type={field.kind === "url" ? "url" : field.kind === "number" ? "number" : "text"}
                        inputMode={field.kind === "url" ? "url" : "text"}
                        min={field.kind === "number" ? 1 : undefined}
                        max={field.kind === "number" ? 12 : undefined}
                        autoComplete="off"
                        value={settings[field.key] || ""}
                        onChange={(event) => update(field.key, event.target.value)}
                        placeholder={field.kind === "url" ? "https://" : ""}
                        className="w-full rounded-lg border border-slate-700 bg-[#1f2937] p-3 text-white outline-none transition focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/20"
                      />
                    )}
                    <p className="mt-2 text-xs leading-5 text-slate-400">{field.help}</p>
                  </div>
                ))}
              </div>
            </section>
          ))}

          <section className="rounded-xl border border-purple-400/20 bg-[#0b1020] p-6 md:p-8" aria-labelledby="homepage-elements-preview-title">
            <div className="mb-5">
              <p className="text-xs font-black uppercase tracking-[0.25em] text-purple-300">Preview</p>
              <h2 id="homepage-elements-preview-title" className="mt-2 text-xl font-bold text-white">Homepage display preview</h2>
              <p className="mt-2 text-sm text-slate-400">See how your logo and announcement will appear. The public homepage changes only after saving.</p>
            </div>
            <div className="grid gap-5 md:grid-cols-2">
              <div className="rounded-xl border border-white/10 bg-[#111827] p-5">
                <p className="mb-4 text-xs font-black uppercase tracking-widest text-slate-400">Navigation logo</p>
                <div className="flex min-h-24 items-center gap-4">
                  {settings.homepage_logo_url?.trim() ? (
                    <img src={settings.homepage_logo_url.trim()} alt="PulsePlay logo preview" className="h-20 w-20 rounded-xl bg-black/40 object-contain p-2" />
                  ) : (
                    <div className="flex h-20 w-20 items-center justify-center rounded-xl bg-gradient-to-br from-purple-600 via-purple-500 to-cyan-400 text-2xl font-black text-black">PP</div>
                  )}
                  <div>
                    <p className="text-xl font-black text-white">PulsePlay</p>
                    <p className="text-[10px] uppercase tracking-widest text-cyan-300">Gaming Command Center</p>
                  </div>
                </div>
              </div>
              <div className="rounded-xl border border-white/10 bg-[#111827] p-5">
                <p className="mb-4 text-xs font-black uppercase tracking-widest text-slate-400">Announcement banner</p>
                {settings.homepage_announcement_enabled === "true" && settings.homepage_announcement_message?.trim() ? (
                  <div className="rounded-lg border border-cyan-400/25 bg-gradient-to-r from-purple-950/70 to-cyan-950/60 px-4 py-5 text-center">
                    <p className="text-[10px] font-black uppercase tracking-widest text-cyan-300">PulsePlay Network Announcement</p>
                    <p className="mt-2 text-sm font-semibold leading-6 text-white">{settings.homepage_announcement_message.trim()}</p>
                  </div>
                ) : (
                  <div className="flex min-h-24 items-center justify-center rounded-lg border border-dashed border-slate-700 px-4 text-center text-sm text-slate-500">
                    Announcement is currently disabled or has no message.
                  </div>
                )}
              </div>
            </div>
          </section>

          <section className="overflow-hidden rounded-xl border border-cyan-400/20 bg-[#0b1020] p-6 md:p-8" aria-labelledby="hero-preview-title">
            <div className="mb-5">
              <p className="text-xs font-black uppercase tracking-[0.25em] text-cyan-400">Live preview</p>
              <h2 id="hero-preview-title" className="mt-2 text-xl font-bold text-white">Homepage hero preview</h2>
              <p className="mt-2 text-sm text-slate-400">Preview of the brand title and tagline using your current edits. The public homepage changes only after you save.</p>
            </div>
            <div className="rounded-xl border border-purple-400/20 bg-gradient-to-r from-purple-950/40 via-[#0b1020] to-cyan-950/30 px-5 py-10 text-center">
              <p className="text-xs font-black uppercase tracking-[0.35em] text-cyan-300">PulsePlay Online</p>
              <h3 className="mt-4 break-words text-4xl font-black tracking-tight text-white sm:text-5xl">{settings.hero_title?.trim() || "PULSEPLAY"}</h3>
              <p className="mt-3 text-lg font-bold text-purple-200">{settings.hero_subtitle?.trim() || "The Pulse of Gaming"}</p>
            </div>
          </section>

          <div className="sticky bottom-4 flex flex-col gap-3 rounded-xl border border-slate-700 bg-[#0d1324]/95 p-4 shadow-xl backdrop-blur sm:flex-row sm:items-center sm:justify-between">
            <div aria-live="polite" className="text-sm">
              {validationError ? (
                <span className="text-red-300">{validationError}</span>
              ) : saveMessage ? (
                <span className="text-emerald-300">{saveMessage}</span>
              ) : hasChanges ? (
                <span className="text-amber-200">{changedCount} setting{changedCount === 1 ? "" : "s"} changed but not saved.</span>
              ) : (
                <span className="text-slate-400">All settings are up to date.</span>
              )}
            </div>
            <button
              type="button"
              onClick={save}
              disabled={saving || loading || !hasChanges}
              className="rounded-lg bg-cyan-500 px-6 py-3 font-bold text-[#070b14] transition hover:bg-cyan-400 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {saving ? "Saving…" : "Save Settings"}
            </button>
          </div>
        </div>
      )}
    </main>
  );
}
