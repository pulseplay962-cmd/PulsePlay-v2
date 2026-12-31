import { supabase } from "../lib/supabase";

const API_URL = (
  import.meta.env.VITE_API_URL || "https://pulseplay-api-yubf.onrender.com"
).replace(/\/$/, "");

type SettingRow = { key: string; value: string | null };

let settingsCache: SettingRow[] | null = null;
let settingsRequest: Promise<SettingRow[]> | null = null;

async function readResponse(response: Response) {
  const payload = await response.json().catch(() => ({}));
  if (!response.ok || payload.success === false) {
    throw new Error(payload.error || "Site settings request failed.");
  }
  return payload;
}

export async function getSettings(): Promise<SettingRow[]> {
  if (settingsCache) return settingsCache;
  if (settingsRequest) return settingsRequest;

  settingsRequest = (async () => {
    const response = await fetch(`${API_URL}/api/settings`);
    const payload = await readResponse(response);
    const rows = Array.isArray(payload.settings) ? payload.settings : [];
    settingsCache = rows;
    return rows;
  })();

  try {
    return await settingsRequest;
  } finally {
    settingsRequest = null;
  }
}

export async function updateSetting(key: string, value: string): Promise<void> {
  const { data, error } = await supabase.auth.getSession();
  const token = data.session?.access_token;

  if (error || !token) {
    throw new Error("Please sign in with an administrator account to save site settings.");
  }

  const response = await fetch(`${API_URL}/api/settings`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ settings: { [key]: value } }),
  });

  await readResponse(response);
  settingsCache = null;
}
