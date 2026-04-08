import { Database } from "bun:sqlite";
import { mkdirSync, existsSync } from "fs";
import { join } from "path";
import { randomBytes } from "crypto";

const DATA_DIR = join(import.meta.dir, "..", "data");
if (!existsSync(DATA_DIR)) mkdirSync(DATA_DIR, { recursive: true });

const db = new Database(join(DATA_DIR, "testiwall.db"));
db.exec("PRAGMA journal_mode = WAL");
db.exec("PRAGMA foreign_keys = ON");

db.exec(`
  CREATE TABLE IF NOT EXISTS spaces (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    slug TEXT NOT NULL UNIQUE,
    name TEXT NOT NULL,
    description TEXT,
    website_url TEXT,
    logo_url TEXT,
    owner_email TEXT,
    manage_key TEXT NOT NULL,
    theme TEXT DEFAULT 'light',
    accent_color TEXT DEFAULT '#7C3AED',
    max_testimonials INTEGER DEFAULT 50,
    show_branding INTEGER DEFAULT 1,
    created_at TEXT DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS testimonials (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    space_id INTEGER NOT NULL REFERENCES spaces(id) ON DELETE CASCADE,
    author_name TEXT NOT NULL,
    author_role TEXT,
    author_company TEXT,
    author_avatar_url TEXT,
    rating INTEGER DEFAULT 5 CHECK(rating >= 1 AND rating <= 5),
    text TEXT NOT NULL,
    source TEXT DEFAULT 'form',
    status TEXT DEFAULT 'pending' CHECK(status IN ('pending','approved','rejected')),
    starred INTEGER DEFAULT 0,
    created_at TEXT DEFAULT (datetime('now'))
  );

  CREATE INDEX IF NOT EXISTS idx_testimonials_space ON testimonials(space_id);
  CREATE INDEX IF NOT EXISTS idx_testimonials_status ON testimonials(status);
  CREATE INDEX IF NOT EXISTS idx_spaces_slug ON spaces(slug);
`);

// Schema migrations for new features
const migrations = [
  "ALTER TABLE testimonials ADD COLUMN tags TEXT DEFAULT '[]'",
  "ALTER TABLE testimonials ADD COLUMN video_url TEXT",
  "ALTER TABLE testimonials ADD COLUMN source_url TEXT",
  "ALTER TABLE spaces ADD COLUMN view_count INTEGER DEFAULT 0",
  "ALTER TABLE spaces ADD COLUMN webhook_url TEXT",
  "ALTER TABLE spaces ADD COLUMN custom_questions TEXT DEFAULT '[]'",
  "ALTER TABLE spaces ADD COLUMN font TEXT DEFAULT 'Inter'",
  "ALTER TABLE spaces ADD COLUMN custom_css TEXT",
  "ALTER TABLE spaces ADD COLUMN gallery_listed INTEGER DEFAULT 0",
  "ALTER TABLE spaces ADD COLUMN plan TEXT DEFAULT 'free'",
  "ALTER TABLE spaces ADD COLUMN notify_email INTEGER DEFAULT 1",
  "ALTER TABLE spaces ADD COLUMN user_id INTEGER",
];
for (const m of migrations) { try { db.exec(m); } catch {} }

export interface Space {
  id: number;
  slug: string;
  name: string;
  description: string | null;
  website_url: string | null;
  logo_url: string | null;
  owner_email: string | null;
  manage_key: string;
  theme: string;
  accent_color: string;
  max_testimonials: number;
  show_branding: number;
  view_count: number;
  webhook_url: string | null;
  custom_questions: string;
  font: string;
  custom_css: string | null;
  gallery_listed: number;
  plan: string;
  notify_email: number;
  user_id: number | null;
  created_at: string;
}

export interface Testimonial {
  id: number;
  space_id: number;
  author_name: string;
  author_role: string | null;
  author_company: string | null;
  author_avatar_url: string | null;
  rating: number;
  text: string;
  source: string;
  status: string;
  starred: number;
  tags: string;
  video_url: string | null;
  created_at: string;
}

function generateSlug(name: string): string {
  let slug = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
  const existing = db.query("SELECT id FROM spaces WHERE slug = ?").get(slug);
  if (existing) slug += "-" + randomBytes(3).toString("hex");
  return slug;
}

function generateKey(): string {
  return "tw_" + randomBytes(24).toString("hex");
}

// ========== Space operations ==========

export function createSpace(data: {
  name: string;
  description?: string;
  website_url?: string;
  logo_url?: string;
  owner_email?: string;
}): { space: Space; manage_key: string } {
  const slug = generateSlug(data.name);
  const manage_key = generateKey();

  db.query(`
    INSERT INTO spaces (slug, name, description, website_url, logo_url, owner_email, manage_key)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `).run(slug, data.name, data.description || null, data.website_url || null, data.logo_url || null, data.owner_email || null, manage_key);

  const space = db.query("SELECT * FROM spaces WHERE slug = ?").get(slug) as Space;
  return { space, manage_key };
}

export function getSpaceBySlug(slug: string): Space | null {
  return db.query("SELECT * FROM spaces WHERE slug = ?").get(slug) as Space | null;
}

export function updateSpaceSettings(id: number, data: Record<string, any>): void {
  const allowedFields = [
    "name", "description", "website_url", "logo_url", "theme", "accent_color",
    "font", "custom_css", "webhook_url", "custom_questions", "gallery_listed",
    "notify_email", "show_branding",
  ];
  const fields: string[] = [];
  const values: any[] = [];
  for (const key of allowedFields) {
    if (data[key] !== undefined) {
      fields.push(`${key} = ?`);
      values.push(data[key]);
    }
  }
  if (fields.length === 0) return;
  values.push(id);
  db.query(`UPDATE spaces SET ${fields.join(", ")} WHERE id = ?`).run(...values);
}

export function deleteSpace(id: number): void {
  db.query("DELETE FROM spaces WHERE id = ?").run(id);
}

// ========== Testimonial operations ==========

export function addTestimonial(spaceId: number, data: {
  author_name: string;
  author_role?: string;
  author_company?: string;
  author_avatar_url?: string;
  rating: number;
  text: string;
  video_url?: string;
  source?: string;
  source_url?: string;
  tags?: string;
}): Testimonial {
  db.query(`
    INSERT INTO testimonials (space_id, author_name, author_role, author_company, author_avatar_url, rating, text, video_url, source, source_url, tags)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    spaceId, data.author_name, data.author_role || null,
    data.author_company || null, data.author_avatar_url || null,
    Math.min(5, Math.max(1, data.rating)), data.text,
    data.video_url || null, data.source || "form", data.source_url || null,
    data.tags || "[]"
  );

  return db.query("SELECT * FROM testimonials WHERE space_id = ? ORDER BY id DESC LIMIT 1").get(spaceId) as Testimonial;
}

export function getTestimonials(spaceId: number, status?: string): Testimonial[] {
  if (status) {
    return db.query("SELECT * FROM testimonials WHERE space_id = ? AND status = ? ORDER BY starred DESC, created_at DESC").all(spaceId, status) as Testimonial[];
  }
  return db.query("SELECT * FROM testimonials WHERE space_id = ? ORDER BY starred DESC, created_at DESC").all(spaceId) as Testimonial[];
}

export function getApprovedTestimonials(spaceId: number, limit?: number): Testimonial[] {
  const sql = limit
    ? "SELECT * FROM testimonials WHERE space_id = ? AND status = 'approved' ORDER BY starred DESC, created_at DESC LIMIT ?"
    : "SELECT * FROM testimonials WHERE space_id = ? AND status = 'approved' ORDER BY starred DESC, created_at DESC";
  return limit ? (db.query(sql).all(spaceId, limit) as Testimonial[]) : (db.query(sql).all(spaceId) as Testimonial[]);
}

export function getTestimonialCounts(spaceId: number): { total: number; pending: number; approved: number; rejected: number } {
  const total = (db.query("SELECT COUNT(*) as c FROM testimonials WHERE space_id = ?").get(spaceId) as any).c;
  const pending = (db.query("SELECT COUNT(*) as c FROM testimonials WHERE space_id = ? AND status = 'pending'").get(spaceId) as any).c;
  const approved = (db.query("SELECT COUNT(*) as c FROM testimonials WHERE space_id = ? AND status = 'approved'").get(spaceId) as any).c;
  const rejected = (db.query("SELECT COUNT(*) as c FROM testimonials WHERE space_id = ? AND status = 'rejected'").get(spaceId) as any).c;
  return { total, pending, approved, rejected };
}

export function setTestimonialStatus(id: number, status: "approved" | "rejected"): void {
  db.query("UPDATE testimonials SET status = ? WHERE id = ?").run(status, id);
}

export function toggleTestimonialStar(id: number): void {
  db.query("UPDATE testimonials SET starred = CASE WHEN starred = 1 THEN 0 ELSE 1 END WHERE id = ?").run(id);
}

export function deleteTestimonial(id: number): void {
  db.query("DELETE FROM testimonials WHERE id = ?").run(id);
}

export function getTestimonialById(id: number): Testimonial | null {
  return db.query("SELECT * FROM testimonials WHERE id = ?").get(id) as Testimonial | null;
}

// ========== Bulk operations ==========

export function bulkApproveAll(spaceId: number): number {
  const result = db.query("UPDATE testimonials SET status = 'approved' WHERE space_id = ? AND status = 'pending'").run(spaceId);
  return result.changes;
}

export function bulkRejectAll(spaceId: number): number {
  const result = db.query("UPDATE testimonials SET status = 'rejected' WHERE space_id = ? AND status = 'pending'").run(spaceId);
  return result.changes;
}

export function getAllTestimonialsForExport(spaceId: number): Testimonial[] {
  return db.query("SELECT * FROM testimonials WHERE space_id = ? ORDER BY created_at DESC").all(spaceId) as Testimonial[];
}

// ========== Gallery ==========

export function getGallerySpaces(): (Space & { testimonial_count: number })[] {
  return db.query(`
    SELECT s.*, COUNT(t.id) as testimonial_count
    FROM spaces s
    LEFT JOIN testimonials t ON t.space_id = s.id AND t.status = 'approved'
    WHERE s.gallery_listed = 1
    GROUP BY s.id
    HAVING testimonial_count > 0
    ORDER BY testimonial_count DESC
    LIMIT 50
  `).all() as any[];
}

// ========== Analytics ==========

export function incrementViewCount(spaceId: number): void {
  db.query("UPDATE spaces SET view_count = view_count + 1 WHERE id = ?").run(spaceId);
}

export function getAverageRating(spaceId: number): { avg: number; count: number } {
  const row = db.query(
    "SELECT ROUND(AVG(rating), 1) as avg, COUNT(*) as count FROM testimonials WHERE space_id = ? AND status = 'approved'"
  ).get(spaceId) as any;
  return { avg: row.avg || 0, count: row.count || 0 };
}

export function getLatestApprovedTestimonials(spaceId: number, limit = 5): Testimonial[] {
  return db.query(
    "SELECT * FROM testimonials WHERE space_id = ? AND status = 'approved' ORDER BY created_at DESC LIMIT ?"
  ).all(spaceId, limit) as Testimonial[];
}

// ========== Webhook ==========

export async function fireWebhook(space: Space, testimonial: Testimonial): Promise<void> {
  if (!space.webhook_url) return;
  try {
    await fetch(space.webhook_url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        event: "testimonial.new",
        space: { name: space.name, slug: space.slug },
        testimonial: {
          author_name: testimonial.author_name,
          author_company: testimonial.author_company,
          rating: testimonial.rating,
          text: testimonial.text,
          created_at: testimonial.created_at,
        },
      }),
    });
  } catch {}
}

// ========== Stats ==========
export function getGlobalStats() {
  const spaces = (db.query("SELECT COUNT(*) as c FROM spaces").get() as any).c;
  const testimonials = (db.query("SELECT COUNT(*) as c FROM testimonials").get() as any).c;
  return { spaces, testimonials };
}

export { db };
