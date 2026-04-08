import { Hono } from "hono";
import { serveStatic } from "hono/bun";
import {
  createSpace, getSpaceBySlug, updateSpaceSettings, deleteSpace,
  addTestimonial, getTestimonials, getApprovedTestimonials,
  getTestimonialCounts, setTestimonialStatus, toggleTestimonialStar,
  deleteTestimonial, getTestimonialById, getGlobalStats,
} from "./db";
import type { Space } from "./db";
import {
  landingPage, createPage, createSuccessPage,
  collectPage, wallPage, embedPage,
  managePage, settingsPage, notFoundPage,
} from "./views";

const app = new Hono();

const PORT = parseInt(process.env.PORT || "3860", 10);

function getBaseUrl(c: any): string {
  const proto = c.req.header("x-forwarded-proto") || "https";
  const host = c.req.header("host") || `localhost:${PORT}`;
  return `${proto}://${host}`;
}

// Auth helper: check manage_key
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

  addTestimonial(space.id, {
    author_name,
    author_role: (body.author_role as string || "").trim() || undefined,
    author_company: (body.author_company as string || "").trim() || undefined,
    author_avatar_url: (body.author_avatar_url as string || "").trim() || undefined,
    rating,
    text,
  });

  return c.html(collectPage(space, "Thank you for your testimonial!"));
});

// =================== WALL OF LOVE ===================

app.get("/wall/:slug", (c) => {
  const space = getSpaceBySlug(c.req.param("slug"));
  if (!space) return c.html(notFoundPage(), 404);
  const testimonials = getApprovedTestimonials(space.id);
  return c.html(wallPage(space, testimonials));
});

// =================== EMBED ===================

app.get("/embed/:slug", (c) => {
  const space = getSpaceBySlug(c.req.param("slug"));
  if (!space) return c.text("Space not found", 404);
  const testimonials = getApprovedTestimonials(space.id);
  return c.html(embedPage(space, testimonials));
});

// =================== MANAGEMENT DASHBOARD ===================

app.get("/manage/:slug", (c) => {
  const space = getSpaceBySlug(c.req.param("slug"));
  const key = c.req.query("key") || "";
  if (!authSpace(space, key)) {
    return c.html(notFoundPage(), 404);
  }

  const filter = c.req.query("filter") as string | undefined;
  const testimonials = filter ? getTestimonials(space.id, filter) : getTestimonials(space.id);
  const counts = getTestimonialCounts(space.id);

  return c.html(managePage(space, testimonials, counts, key, getBaseUrl(c), filter));
});

// Testimonial actions (approve, reject, star, delete)
app.post("/manage/:slug/action/:id", async (c) => {
  const space = getSpaceBySlug(c.req.param("slug"));
  const key = c.req.query("key") || "";
  if (!authSpace(space, key)) return c.html(notFoundPage(), 404);

  const id = parseInt(c.req.param("id"), 10);
  const action = c.req.query("action");
  const redirect = c.req.query("redirect") || `/manage/${space.slug}?key=${key}`;

  const testimonial = getTestimonialById(id);
  if (!testimonial || testimonial.space_id !== space.id) {
    return c.redirect(redirect);
  }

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
  return c.json({
    name: space.name,
    slug: space.slug,
    description: space.description,
    website_url: space.website_url,
    logo_url: space.logo_url,
    theme: space.theme,
    testimonials: testimonials.map(t => ({
      author_name: t.author_name,
      author_role: t.author_role,
      author_company: t.author_company,
      author_avatar_url: t.author_avatar_url,
      rating: t.rating,
      text: t.text,
      starred: !!t.starred,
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
    return c.json({ success: true, id: t.id, status: "pending" }, 201);
  } catch {
    return c.json({ error: "Invalid JSON" }, 400);
  }
});

app.get("/api/stats", (c) => c.json(getGlobalStats()));

// 404
app.notFound((c) => {
  if (c.req.path.startsWith("/api/")) return c.json({ error: "Not found" }, 404);
  return c.html(notFoundPage(), 404);
});

export default { port: PORT, fetch: app.fetch };
console.log(`TestiWall running on http://localhost:${PORT}`);
