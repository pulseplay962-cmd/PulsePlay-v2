import { useEffect, useState } from "react";
import { getSettings } from "../../services/settings";

export default function AnnouncementBanner() {
  const [announcement, setAnnouncement] = useState("");

  useEffect(() => {
    let active = true;

    getSettings()
      .then((data) => {
        if (!active) return;
        const values = new Map(data.map((item) => [item.key, item.value ?? ""]));
        const enabled = values.get("homepage_announcement_enabled") === "true";
        const message = (values.get("homepage_announcement_message") || "").trim();
        setAnnouncement(enabled ? message.slice(0, 240) : "");
      })
      .catch((error) => {
        console.error("Unable to load homepage announcement:", error);
      });

    return () => {
      active = false;
    };
  }, []);

  if (!announcement) return null;

  return (
    <aside
      aria-label="PulsePlay announcement"
      className="mx-auto mb-2 max-w-7xl px-6 pt-4"
    >
      <div className="rounded-xl border border-cyan-400/25 bg-gradient-to-r from-purple-950/70 via-[#0d1324] to-cyan-950/60 px-5 py-4 text-center shadow-[0_0_28px_rgba(34,211,238,.08)]">
        <p className="text-[10px] font-black uppercase tracking-[0.3em] text-cyan-300">
          PulsePlay Network Announcement
        </p>
        <p className="mt-2 text-sm font-semibold leading-6 text-white sm:text-base">
          {announcement}
        </p>
      </div>
    </aside>
  );
}
