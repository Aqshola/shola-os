import { getEmDashContent, EmDashEntry } from "@/lib/emdash";

export interface SocialData {
  name?: string;
  url?: string;
}

export interface Social {
  id: string;
  name?: string;
  url?: string;
  created: string;
  updated: string;
}

function mapEntryToSocial(entry: EmDashEntry<SocialData>): Social {
  return {
    id: entry.id,
    name: entry.data?.name,
    url: entry.data?.url,
    created: entry.createdAt,
    updated: entry.updatedAt,
  };
}

export async function getListSocial(): Promise<Social[]> {
  // 1. Try Cloudflare Worker edge cache (/api/social) in production
  if (typeof window !== "undefined" && window.location.origin && !import.meta.env.DEV) {
    try {
      const edgeRes = await fetch("/api/social");
      if (edgeRes.ok) {
        const items: EmDashEntry<SocialData>[] = await edgeRes.json();
        if (Array.isArray(items)) {
          return items.map(mapEntryToSocial);
        }
      }
    } catch (_) {}
  }

  // 2. Fetch directly from Emdash CMS
  try {
    const response = await getEmDashContent<SocialData>("social", { status: "published" });
    return (response.items || []).map(mapEntryToSocial);
  } catch (error) {
    console.error("Failed to fetch social links from Emdash:", error);
    return [];
  }
}
