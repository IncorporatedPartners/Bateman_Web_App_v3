// src/services/jobService.ts
import type { Job } from "../types";

export type RawApifyJob = {
  company?: string;
  title?: string;
  location?: string;
  posted_on_text?: string;
  url?: string;
  scraped_at?: string;
  // Allow extra fields without breaking
  [key: string]: unknown;
};

const APIFY_DATASET_ID = import.meta.env.VITE_APIFY_DATASET_ID as string | undefined;
const APIFY_TOKEN = import.meta.env.VITE_APIFY_TOKEN as string | undefined;

function normalizeString(value: unknown): string | undefined {
  if (typeof value !== "string") return undefined;
  const trimmed = value.trim();
  return trimmed.length ? trimmed : undefined;
}

function cleanLocation(rawLocation: unknown): string {
  const loc = normalizeString(rawLocation);
  if (!loc) return "Unknown";

  // Strip leading "locations" label and collapse whitespace/newlines
  return loc
    .replace(/^locations\s*/i, "")
    .replace(/\s+/g, " ")
    .trim();
}

function buildId(raw: RawApifyJob): string {
  const url = normalizeString(raw.url);
  if (url) return url;

  const company = normalizeString(raw.company) ?? "unknown-company";
  const title = normalizeString(raw.title) ?? "unknown-title";
  const scrapedAt = normalizeString(raw.scraped_at) ?? new Date().toISOString();

  return `${company}:${title}:${scrapedAt}`;
}

function derivePostedAt(raw: RawApifyJob): string {
  const scrapedAt = normalizeString(raw.scraped_at);
  if (scrapedAt) {
    const d = new Date(scrapedAt);
    if (!isNaN(d.getTime())) return d.toISOString();
  }

  // Future-friendly: if posted_on_text starts carrying real dates / "X days ago",
  // that logic can live here. For now, fall back to "now" to satisfy Job type.
  return new Date().toISOString();
}

function deriveTags(raw: RawApifyJob): string[] {
  const tags = new Set<string>();

  const title = (normalizeString(raw.title) ?? "").toLowerCase();
  const location = (normalizeString(raw.location) ?? "").toLowerCase();
  const company = (normalizeString(raw.company) ?? "").toLowerCase();

  // Seniority / function
  if (/vice president|vp\b/.test(title)) tags.add("Senior");
  if (/director/.test(title)) tags.add("Director");
  if (/manager/.test(title)) tags.add("Manager");
  if (/associate/.test(title)) tags.add("Associate");
  if (/analyst/.test(title)) tags.add("Analyst");
  if (/executive assistant|assistant/.test(title)) tags.add("Support");

  // Geography (simple keyword scan)
  if (/miami/.test(location)) tags.add("Miami");
  if (/london/.test(location)) tags.add("London");
  if (/washington/.test(location)) tags.add("Washington");
  if (/florida/.test(location)) tags.add("Florida");
  if (/uk/.test(location)) tags.add("UK");

  // Company
  if (company) tags.add(company.replace(/\b\w/g, (c) => c.toUpperCase()));

  return Array.from(tags);
}

function inferUrgency(raw: RawApifyJob, postedAtIso: string): Job["urgency"] {
  const title = (normalizeString(raw.title) ?? "").toLowerCase();

  // Basic title-based heuristic. This can be replaced later with model-driven logic.
  if (/vice president|vp\b|director|head/.test(title)) return "CRITICAL";
  if (/manager|associate|analyst/.test(title)) return "HIGH";

  // As a future hook, we could use recency vs. now() to bump urgency.
  // For now, default.
  void postedAtIso; // unused, kept for future logic
  return "NORMAL";
}

export function mapRawToJob(raw: RawApifyJob): Job {
  const id = buildId(raw);
  const title = normalizeString(raw.title) ?? "Untitled role";
  const company = normalizeString(raw.company) ?? "Unknown company";
  const location = cleanLocation(raw.location);
  const postedAt = derivePostedAt(raw);
  const tags = deriveTags(raw);
  const urgency = inferUrgency(raw, postedAt);

  return {
    id,
    title,
    company,
    location,
    tags,
    salary: "Not disclosed",
    applicants: 0,
    postedAt,
    urgency,
    url: normalizeString(raw.url) ?? "#",
  };
}

export async function fetchJobs(): Promise<Job[]> {
  if (!APIFY_DATASET_ID || !APIFY_TOKEN) {
    console.error(
      "[jobService] Missing Apify config. Ensure VITE_APIFY_DATASET_ID and VITE_APIFY_TOKEN are set."
    );
    return [];
  }

  const url = new URL(
    `https://api.apify.com/v2/datasets/${encodeURIComponent(
      APIFY_DATASET_ID
    )}/items`
  );

  url.searchParams.set("token", APIFY_TOKEN);
  // Clean mode strips internal Apify metadata, which you do not need in the UI.
  url.searchParams.set("clean", "true");

  try {
    const response = await fetch(url.toString());

    if (!response.ok) {
      console.error(
        `[jobService] Apify request failed: ${response.status} ${response.statusText}`
      );
      return [];
    }

    const data: unknown = await response.json();

    if (!Array.isArray(data)) {
      console.error("[jobService] Unexpected Apify payload shape (expected array).");
      return [];
    }

    const jobs: Job[] = [];

    for (const item of data) {
      if (!item || typeof item !== "object") continue;
      const raw = item as RawApifyJob;
      try {
        const job = mapRawToJob(raw);
        jobs.push(job);
      } catch (err) {
        console.error("[jobService] Failed to map item to Job", err, raw);
      }
    }

    return jobs;
  } catch (err) {
    console.error("[jobService] Network / parsing error while fetching jobs", err);
    return [];
  }
}
