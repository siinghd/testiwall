import { Hono } from "hono";
import { serveStatic } from "hono/bun";
import {
  createSpace, getSpaceBySlug, updateSpaceSettings, deleteSpace,
  addTestimonial, getTestimonials, getApprovedTestimonials,
  getTestimonialCounts, setTestimonialStatus, toggleTestimonialStar,
  deleteTestimonial, getTestimonialById, getGlobalStats,
  incrementViewCount, getAverageRating, getLatestApprovedTestimonials,
  fireWebhook,
} from "./db";
import type { Space } from "./db";
import {
  landingPage, createPage, createSuccessPage,
  collectPage, wallPage, embedPage,
  managePage, settingsPage, notFoundPage,
} from "./views";

// Lazy-load widgets to tolerate missing file during build
let widgets: any = null;
function getWidgets() {
  if (!widgets) {
    try { widgets = require("./widgets"); } catch { widgets = {}; }
  }
  return widgets;
}

const app = new Hono();
const PORT = parseInt(process.env.PORT || "3860", 10);

function getBaseUrl(c: any): string {
  const proto = c.req.header("x-forwarded-proto") || "https";
  const host = c.req.header("host") || `localhost:${PORT}`;
  return `${proto}://${host}`;
}

function authSpace(space: Space | null, key: string | undefined): space is Space {
  return !!space && !!key && space.manage_key === key;
}

// Static files
app.use("/favicon.svg", serveStatic({ root: "./public" }));
app.use("/robots.txt", serveStatic({ root: "./public" }));

// =================== LANDING ===================

app.get("/", (c) => c.html(landingPage()));

// =================== CREATE SPACE ===================

app.get("/new", (c) => c.html(createPage()));

app.post("/new", async (c) => {
  const body = await c.req.parseBody();
  const name = (body.name as string || "").trim();
  if (!name) return c.html(createPage("Please enter a name for your space."));

  const result = createSpace({
    name,
    description: (body.description as string || "").trim() || undefined,
    website_url: (body.website_url as string || "").trim() || undefined,
    logo_url: (body.logo_url as string || "").trim() || undefined,
    owner_email: (body.owner_email as string || "").trim() || undefined,
  });

  return c.html(createSuccessPage(result.space, result.manage_key, getBaseUrl(c)));
});

// =================== COLLECTION FORM ===================

app.get("/collect/:slug", (c) => {
  const space = getSpaceBySlug(c.req.param("slug"));
  if (!space) return c.html(notFoundPage(), 404);
  return c.html(collectPage(space));
});

app.post("/collect/:slug", async (c) => {
  const space = getSpaceBySlug(c.req.param("slug"));
  if (!space) return c.html(notFoundPage(), 404);

  const body = await c.req.parseBody();
  const author_name = (body.author_name as string || "").trim();
  const text = (body.text as string || "").trim();
  const rating = Math.min(5, Math.max(1, parseInt(body.rating as string || "5", 10)));

  if (!author_name || !text) {
    return c.html(collectPage(space, undefined, "Please fill in your name and testimonial."));
  }

  const testimonial = addTestimonial(space.id, {
    author_name,
    author_role: (body.author_role as string || "").trim() || undefined,
    author_company: (body.author_company as string || "").trim() || undefined,
    author_avatar_url: (body.author_avatar_url as string || "").trim() || undefined,
    rating,
    text,
  });

  // Fire webhook notification
  fireWebhook(space, testimonial);

  return c.html(collectPage(space, "Thank you for your testimonial!"));
});

// =================== WALL OF LOVE ===================

app.get("/wall/:slug", (c) => {
  const space = getSpaceBySlug(c.req.param("slug"));
  if (!space) return c.html(notFoundPage(), 404);
  incrementViewCount(space.id);
  const testimonials = getApprovedTestimonials(space.id);
  return c.html(wallPage(space, testimonials));
});

// =================== EMBED WIDGETS ===================

app.get("/embed/:slug", (c) => {
  const space = getSpaceBySlug(c.req.param("slug"));
  if (!space) return c.text("Space not found", 404);

  incrementViewCount(space.id);
  const type = c.req.query("type") || "wall";
  const theme = c.req.query("theme") || space.theme;
  const spaceWithTheme = { ...space, theme };
  const testimonials = getApprovedTestimonials(space.id);
  const w = getWidgets();

  switch (type) {
    case "carousel":
      if (w.carouselEmbed) return c.html(w.carouselEmbed(spaceWithTheme, testimonials));
      break;
    case "marquee":
      if (w.marqueeEmbed) return c.html(w.marqueeEmbed(spaceWithTheme, testimonials));
      break;
    case "hero":
      if (w.heroEmbed) return c.html(w.heroEmbed(spaceWithTheme, testimonials));
      break;
    case "badge": {
      const { avg, count } = getAverageRating(space.id);
      if (w.badgeEmbed) return c.html(w.badgeEmbed(spaceWithTheme, testimonials, { avg, count }));
      break;
    }
    case "wall":
    default:
      return c.html(embedPage(spaceWithTheme, testimonials));
  }

  // Fallback to default wall embed
  return c.html(embedPage(spaceWithTheme, testimonials));
});

// FOMO popup script
app.get("/widget.js", (c) => {
  const slug = c.req.query("slug");
  if (!slug) return c.text("// Missing slug parameter", 400);

  const space = getSpaceBySlug(slug);
  if (!space) return c.text("// Space not found", 404);

  const latest = getLatestApprovedTestimonials(space.id, 10);
  const w = getWidgets();

  c.header("Content-Type", "application/javascript");
  c.header("Cache-Control", "public, max-age=300");

  if (w.fomoScript) return c.text(w.fomoScript(space, latest));
  return c.text("// FOMO widget not available yet");
});

// =================== MANAGEMENT DASHBOARD ===================

app.get("/manage/:slug", (c) => {
  const space = getSpaceBySlug(c.req.param("slug"));
  const key = c.req.query("key") || "";
  if (!authSpace(space, key)) return c.html(notFoundPage(), 404);

  const filter = c.req.query("filter") as string | undefined;
  const testimonials = filter ? getTestimonials(space.id, filter) : getTestimonials(space.id);
  const counts = getTestimonialCounts(space.id);

  return c.html(managePage(space, testimonials, counts, key, getBaseUrl(c), filter));
});

app.post("/manage/:slug/action/:id", async (c) => {
  const space = getSpaceBySlug(c.req.param("slug"));
  const key = c.req.query("key") || "";
  if (!authSpace(space, key)) return c.html(notFoundPage(), 404);

  const id = parseInt(c.req.param("id"), 10);
  const action = c.req.query("action");
  const redirect = c.req.query("redirect") || `/manage/${space.slug}?key=${key}`;

  const testimonial = getTestimonialById(id);
  if (!testimonial || testimonial.space_id !== space.id) return c.redirect(redirect);

  switch (action) {
    case "approve": setTestimonialStatus(id, "approved"); break;
    case "reject": setTestimonialStatus(id, "rejected"); break;
    case "star": toggleTestimonialStar(id); break;
    case "delete": deleteTestimonial(id); break;
  }

  return c.redirect(redirect);
});

// =================== SETTINGS ===================

app.get("/manage/:slug/settings", (c) => {
  const space = getSpaceBySlug(c.req.param("slug"));
  const key = c.req.query("key") || "";
  if (!authSpace(space, key)) return c.html(notFoundPage(), 404);
  return c.html(settingsPage(space, key));
});

app.post("/manage/:slug/settings", async (c) => {
  const space = getSpaceBySlug(c.req.param("slug"));
  const key = c.req.query("key") || "";
  if (!authSpace(space, key)) return c.html(notFoundPage(), 404);

  const body = await c.req.parseBody();
  updateSpaceSettings(space.id, {
    name: (body.name as string || "").trim() || undefined,
    description: (body.description as string || "").trim(),
    website_url: (body.website_url as string || "").trim(),
    logo_url: (body.logo_url as string || "").trim(),
    theme: (body.theme as string || "light").trim(),
  });

  return c.html(settingsPage(
    { ...space, ...(body as any) },
    key,
    "Settings saved successfully!"
  ));
});

// =================== REST API ===================

app.get("/api/spaces/:slug", (c) => {
  const space = getSpaceBySlug(c.req.param("slug"));
  if (!space) return c.json({ error: "Space not found" }, 404);
  const testimonials = getApprovedTestimonials(space.id);
  const { avg, count } = getAverageRating(space.id);
  return c.json({
    name: space.name,
    slug: space.slug,
    description: space.description,
    website_url: space.website_url,
    logo_url: space.logo_url,
    theme: space.theme,
    average_rating: avg,
    total_reviews: count,
    view_count: space.view_count,
    testimonials: testimonials.map(t => ({
      author_name: t.author_name,
      author_role: t.author_role,
      author_company: t.author_company,
      author_avatar_url: t.author_avatar_url,
      rating: t.rating,
      text: t.text,
      starred: !!t.starred,
      video_url: t.video_url,
      created_at: t.created_at,
    })),
  });
});

app.post("/api/spaces/:slug/testimonials", async (c) => {
  const space = getSpaceBySlug(c.req.param("slug"));
  if (!space) return c.json({ error: "Space not found" }, 404);

  try {
    const body = await c.req.json();
    if (!body.author_name || !body.text) {
      return c.json({ error: "author_name and text are required" }, 400);
    }
    const t = addTestimonial(space.id, {
      author_name: body.author_name,
      author_role: body.author_role,
      author_company: body.author_company,
      author_avatar_url: body.author_avatar_url,
      rating: body.rating || 5,
      text: body.text,
    });
    fireWebhook(space, t);
    return c.json({ success: true, id: t.id, status: "pending" }, 201);
  } catch {
    return c.json({ error: "Invalid JSON" }, 400);
  }
});

// JSON-LD structured data for SEO
app.get("/api/spaces/:slug/schema", (c) => {
  const space = getSpaceBySlug(c.req.param("slug"));
  if (!space) return c.json({ error: "Space not found" }, 404);
  const { avg, count } = getAverageRating(space.id);

  c.header("Content-Type", "application/ld+json");
  return c.json({
    "@context": "https://schema.org",
    "@type": "Product",
    name: space.name,
    description: space.description || `${space.name} - customer testimonials`,
    url: space.website_url,
    aggregateRating: {
      "@type": "AggregateRating",
      ratingValue: avg.toString(),
      bestRating: "5",
      ratingCount: count.toString(),
    },
  });
});

app.get("/api/stats", (c) => c.json(getGlobalStats()));

// 404
app.notFound((c) => {
  if (c.req.path.startsWith("/api/")) return c.json({ error: "Not found" }, 404);
  return c.html(notFoundPage(), 404);
});

export default { port: PORT, fetch: app.fetch };
console.log(`TestiWall running on http://localhost:${PORT}`);
