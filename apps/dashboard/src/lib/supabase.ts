import { createClient, SupabaseClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";

export const isSupabaseConfigured = Boolean(
  url && anonKey && !url.includes("YOUR_PROJECT_REF")
);

let client: SupabaseClient | null = null;

export function getSupabase(): SupabaseClient | null {
  if (!isSupabaseConfigured) return null;
  if (!client) {
    client = createClient(url, anonKey, {
      realtime: {
        params: { eventsPerSecond: 10 },
      },
    });
  }
  return client;
}

export const GITHUB_REPO_URL =
  process.env.NEXT_PUBLIC_GITHUB_REPO ||
  "https://github.com/Loccao102/Bo-hoc-tam-ly";

export const DRIVE_ROOT_URL =
  process.env.NEXT_PUBLIC_DRIVE_ROOT_URL ||
  "https://drive.google.com/drive/folders/1om9KqEZx3oDT8n5fHDmf20kJm59ehjVS";
