/**
 * Public framework-content read adapter.
 *
 * Only the Supabase publishable/anon key belongs in EXPO_PUBLIC_* variables.
 * Never place service_role, secret keys, grading keys, or database passwords in
 * the Android bundle. RLS remains the authorization boundary.
 */
export type FrameworkBlock = {
  id: string;
  type: "paragraph" | "heading" | "bullet_list" | "callout" | "reflection";
  titleAm?: string;
  titleEn?: string;
  bodyAm?: string;
  bodyEn?: string;
  bulletsAm?: string[];
  bulletsEn?: string[];
};

export type PublishedSection = {
  id: string;
  frameworkVersion: string;
  sectionCode: string;
  titleAm: string;
  titleEn: string | null;
  contentBlocks: FrameworkBlock[];
  sortOrder: number;
  contentHash: string;
};

type SectionRow = {
  id: unknown;
  framework_version: unknown;
  section_code: unknown;
  title_am: unknown;
  title_en: unknown;
  content_blocks: unknown;
  sort_order: unknown;
  content_hash: unknown;
  published: unknown;
};

const SUPABASE_URL = (process.env.EXPO_PUBLIC_SUPABASE_URL || "https://hlrfgsgzzuugpvoruijd.supabase.co").replace(/\/$/, "");
// Supabase publishable key (safe for client distribution; RLS is mandatory).
const SUPABASE_KEY = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY || "sb_publishable_yLWUvw4e4_5IT57dJZltIQ_OxBB6ZeI";

function requiredString(value: unknown, field: string): string {
  if (typeof value !== "string" || value.trim().length === 0) {
    throw new Error(`Invalid published framework row: ${field}`);
  }
  return value;
}

function optionalString(value: unknown): string | null {
  return typeof value === "string" ? value : null;
}

function stringArray(value: unknown): string[] | undefined {
  if (!Array.isArray(value) || !value.every((v) => typeof v === "string")) return undefined;
  return value;
}

function parseBlocks(value: unknown): FrameworkBlock[] {
  if (!Array.isArray(value)) throw new Error("Invalid content_blocks format");
  return value.map((raw, index) => {
    if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
      throw new Error(`Invalid content block at index ${index}`);
    }
    const b = raw as Record<string, unknown>;
    const normalizedType = b.type === "summary" ? "paragraph" : b.type;
    const allowed = ["paragraph", "heading", "bullet_list", "callout", "reflection"] as const;
    if (typeof normalizedType !== "string" || !allowed.includes(normalizedType as (typeof allowed)[number])) {
      throw new Error(`Unsupported content block type at index ${index}`);
    }
    return {
      id: typeof b.block_id === "string" ? b.block_id : (typeof b.id === "string" ? b.id : `block-${index + 1}`),
      type: normalizedType as FrameworkBlock["type"],
      titleAm: optionalString(b.heading_am) ?? optionalString(b.title_am) ?? undefined,
      titleEn: optionalString(b.heading_en) ?? optionalString(b.title_en) ?? undefined,
      bodyAm: optionalString(b.text_am) ?? optionalString(b.body_am) ?? undefined,
      bodyEn: optionalString(b.text_en) ?? optionalString(b.body_en) ?? undefined,
      bulletsAm: stringArray(b.bullets_am),
      bulletsEn: stringArray(b.bullets_en),
    };
  });
}

function mapRow(row: SectionRow): PublishedSection {
  if (row.published !== true) throw new Error("Unpublished section rejected by client");
  if (typeof row.sort_order !== "number" || !Number.isInteger(row.sort_order)) {
    throw new Error("Invalid published framework row: sort_order");
  }
  return {
    id: requiredString(row.id, "id"),
    frameworkVersion: requiredString(row.framework_version, "framework_version"),
    sectionCode: requiredString(row.section_code, "section_code"),
    titleAm: requiredString(row.title_am, "title_am"),
    titleEn: optionalString(row.title_en),
    contentBlocks: parseBlocks(row.content_blocks),
    sortOrder: row.sort_order,
    contentHash: requiredString(row.content_hash, "content_hash"),
  };
}

export class FrameworkContentError extends Error {
  constructor(message: string, public readonly status?: number) {
    super(message);
    this.name = "FrameworkContentError";
  }
}

/**
 * Reads only published rows; RLS policy published_sections_read also restricts
 * anonymous/authenticated SELECT. Does not write learner state or expose keys.
 */
export async function fetchPublishedFrameworkSections(options?: {
  frameworkVersion?: string;
  signal?: AbortSignal;
}): Promise<PublishedSection[]> {
  if (!SUPABASE_URL || !SUPABASE_KEY) {
    throw new FrameworkContentError(
      "Supabase is not configured. Set EXPO_PUBLIC_SUPABASE_URL and EXPO_PUBLIC_SUPABASE_ANON_KEY."
    );
  }

  const params = new URLSearchParams({
    select: "id,framework_version,section_code,title_am,title_en,content_blocks,sort_order,content_hash,published",
    published: "eq.true",
    order: "sort_order.asc",
    limit: "500",
  });
  if (options?.frameworkVersion) {
    params.set("framework_version", `eq.${options.frameworkVersion}`);
  }

  let response: Response;
  try {
    response = await fetch(`${SUPABASE_URL}/rest/v1/framework_sections?${params.toString()}`, {
      method: "GET",
      headers: {
        apikey: SUPABASE_KEY,
        Authorization: `Bearer ${SUPABASE_KEY}`,
        Accept: "application/json",
      },
      signal: options?.signal,
    });
  } catch (error) {
    if (options?.signal?.aborted) throw error;
    throw new FrameworkContentError("Unable to reach the learning-content service.");
  }

  if (!response.ok) {
    // Do not surface response bodies: they may contain implementation details.
    throw new FrameworkContentError(
      response.status === 401 || response.status === 403
        ? "The learning-content service rejected public access. Verify its publishable key and SELECT policy."
        : "The learning-content service returned an error.",
      response.status
    );
  }

  let rows: unknown;
  try {
    rows = await response.json();
  } catch {
    throw new FrameworkContentError("The learning-content service returned invalid JSON.");
  }
  if (!Array.isArray(rows)) throw new FrameworkContentError("Unexpected learning-content response.");
  return (rows as SectionRow[]).map(mapRow).sort((a, b) => a.sortOrder - b.sortOrder);
}
