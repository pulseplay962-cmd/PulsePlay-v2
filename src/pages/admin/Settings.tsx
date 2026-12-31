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

const urlKeys = new Set(["website_url", "amazon_url", "throne_url", "discord_url", "youtube_url"]);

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
                    <input
                      id={field.key}
                      type={field.kind === "url" ? "url" : "text"}
                      inputMode={field.kind === "url" ? "url" : "text"}
                      autoComplete="off"
                      value={settings[field.key] || ""}
                      onChange={(event) => update(field.key, event.target.value)}
                      placeholder={field.kind === "url" ? "https://" : ""}
                      className="w-full rounded-lg border border-slate-700 bg-[#1f2937] p-3 text-white outline-none transition focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/20"
                    />
                    <p className="mt-2 text-xs leading-5 text-slate-400">{field.help}</p>
                  </div>
                ))}
              </div>
            </section>
          ))}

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
