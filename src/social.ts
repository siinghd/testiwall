// Social media testimonial import — extracts author + text from URLs

interface ExtractedTestimonial {
  author_name: string;
  author_role?: string;
  author_avatar_url?: string;
  text: string;
  source: string;
  source_url: string;
}

const FETCH_TIMEOUT = 5_000;

function fetchWithTimeout(url: string): Promise<Response> {
  return fetch(url, { signal: AbortSignal.timeout(FETCH_TIMEOUT) });
}

function stripHtml(html: string): string {
  return html
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<[^>]*>/g, "")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, " ")
    .trim();
}

function extractMeta(html: string, property: string): string | null {
  const re = new RegExp(
    `<meta[^>]+(?:property|name)=["']${property}["'][^>]+content=["']([^"']*)["']` +
    `|<meta[^>]+content=["']([^"']*)["'][^>]+(?:property|name)=["']${property}["']`,
    "i",
  );
  const m = html.match(re);
  return m ? (m[1] ?? m[2] ?? null) : null;
}

function extractFirstParagraph(html: string): string | null {
  const m = html.match(/<p[^>]*>([\s\S]*?)<\/p>/i);
  return m ? stripHtml(m[1]) : null;
}

// ── Twitter / X ─────────────────────────────────────────────────────────────

async function extractFromTwitter(url: string): Promise<ExtractedTestimonial | null> {
  const oembedUrl = `https://publish.twitter.com/oembed?url=${encodeURIComponent(url)}&omit_script=true`;
  const res = await fetchWithTimeout(oembedUrl);
  if (!res.ok) return null;

  const data = (await res.json()) as {
    author_name?: string;
    author_url?: string;
    html?: string;
  };

  const text = data.html ? stripHtml(data.html) : "";
  if (!text) return null;

  return {
    author_name: data.author_name ?? "Unknown",
    text,
    source: "twitter",
    source_url: url,
  };
}

// ── LinkedIn ────────────────────────────────────────────────────────────────

async function extractFromLinkedIn(url: string): Promise<ExtractedTestimonial | null> {
  const res = await fetchWithTimeout(url);
  if (!res.ok) return null;

  const html = await res.text();
  const title = extractMeta(html, "og:title");
  const description = extractMeta(html, "og:description");
  const image = extractMeta(html, "og:image");

  const text = description || title;
  if (!text) return null;

  return {
    author_name: title && description ? stripHtml(title) : "LinkedIn User",
    text: stripHtml(text),
    author_avatar_url: image || undefined,
    source: "linkedin",
    source_url: url,
  };
}

// ── Generic web page ────────────────────────────────────────────────────────

async function extractFromWeb(url: string): Promise<ExtractedTestimonial | null> {
  const res = await fetchWithTimeout(url);
  if (!res.ok) return null;

  const html = await res.text();
  const title = extractMeta(html, "og:title");
  const description = extractMeta(html, "og:description");
  const image = extractMeta(html, "og:image");

  const text = description || title || extractFirstParagraph(html);
  if (!text) return null;

  return {
    author_name: title ? stripHtml(title) : new URL(url).hostname,
    text: stripHtml(text),
    author_avatar_url: image || undefined,
    source: "web",
    source_url: url,
  };
}

// ── Public API ──────────────────────────────────────────────────────────────

export async function extractFromUrl(url: string): Promise<ExtractedTestimonial | null> {
  try {
    const u = new URL(url);
    const host = u.hostname.replace(/^www\./, "");

    if (
      (host === "twitter.com" || host === "x.com") &&
      /\/status\/\d+/.test(u.pathname)
    ) {
      return await extractFromTwitter(url);
    }

    if (
      host === "linkedin.com" || host === "www.linkedin.com" ||
      host.endsWith(".linkedin.com")
    ) {
      if (u.pathname.startsWith("/posts/") || u.pathname.startsWith("/feed/")) {
        return await extractFromLinkedIn(url);
      }
    }

    return await extractFromWeb(url);
  } catch {
    return null;
  }
}
