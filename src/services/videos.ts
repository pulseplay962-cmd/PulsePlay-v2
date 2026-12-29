import { supabase } from "../lib/supabase";

export type Video = {
  id: string;
  title: string;
  description?: string | null;
  thumbnail?: string | null;
  url?: string | null;
  platform?: string | null;
  featured?: boolean;
  created_at?: string;
  twitch_id?: string | null;
  published_at?: string | null;
  duration?: string | null;
  view_count?: number | null;
  user_login?: string | null;
};

function extractTwitchVideoId(value?: string | null): string | null {
  if (!value) return null;
  const match = value.match(/twitch\.tv\/(?:videos\/)?(\d+)(?:[/?#]|$)/i);
  return match?.[1] || null;
}

function normalizeVideoUrl(value?: string | null): string {
  return String(value || "").trim().replace(/\/$/, "").toLowerCase();
}

function deduplicateVideos(rows: Video[]): Video[] {
  const seen = new Set<string>();
  return rows.filter((video) => {
    const twitchId = video.twitch_id || extractTwitchVideoId(video.url);
    const url = normalizeVideoUrl(video.url);
    const key = twitchId ? `twitch:${twitchId}` : url ? `url:${url}` : `row:${video.id}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

export async function getVideos(): Promise<Video[]> {
  const { data, error } = await supabase
    .from("videos")
    .select("*")
    .order("created_at", { ascending: false })
    .range(0, 999);

  if (error) {
    console.error("Error loading videos:", error);
    return [];
  }

  return deduplicateVideos((data ?? []) as Video[]);
}

export async function addVideo(
  video: Omit<Video, "id" | "created_at">
) {
  const twitchId = video.twitch_id || extractTwitchVideoId(video.url);
  let existing: Pick<Video, "id"> | null = null;

  if (twitchId) {
    const { data, error } = await supabase
      .from("videos")
      .select("id")
      .eq("twitch_id", twitchId)
      .order("created_at", { ascending: true })
      .limit(1);

    if (error) throw error;
    existing = data?.[0] ?? null;
  }

  if (!existing && video.url) {
    const { data, error } = await supabase
      .from("videos")
      .select("id")
      .eq("url", video.url.trim())
      .order("created_at", { ascending: true })
      .limit(1);

    if (error) throw error;
    existing = data?.[0] ?? null;
  }

  if (existing?.id) {
    const { data, error } = await supabase
      .from("videos")
      .update({ ...video, ...(twitchId ? { twitch_id: twitchId } : {}) })
      .eq("id", existing.id)
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  const { data, error } = await supabase
    .from("videos")
    .insert({ ...video, ...(twitchId ? { twitch_id: twitchId } : {}) })
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function updateVideo(
  id: string,
  video: Partial<Omit<Video, "id" | "created_at">>
) {
  const { data, error } = await supabase
    .from("videos")
    .update(video)
    .eq("id", id)
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function deleteVideo(id: string) {
  const { error } = await supabase
    .from("videos")
    .delete()
    .eq("id", id);

  if (error) throw error;
  return true;
}
