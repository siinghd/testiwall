import type { Space, Testimonial } from "./db";

function esc(s: string | null | undefined): string {
  if (!s) return "";
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}

function stars(rating: number, size = 16): string {
  return Array.from({ length: 5 }, (_, i) =>
    `<svg width="${size}" height="${size}" viewBox="0 0 20 20" fill="${i < rating ? '#F59E0B' : '#D1D5DB'}"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/></svg>`
  ).join("");
}

function avatar(name: string, url?: string | null, size = 44): string {
  if (url) return `<img src="${esc(url)}" alt="${esc(name)}" style="width:${size}px;height:${size}px;border-radius:50%;object-fit:cover">`;
  const initials = name.split(" ").map(n => n[0]).join("").toUpperCase().slice(0, 2);
  const colors = ["#F87171","#FB923C","#FBBF24","#34D399","#60A5FA","#A78BFA","#F472B6","#38BDF8","#4ADE80"];
  let h = 0; for (let i = 0; i < name.length; i++) h = name.charCodeAt(i) + ((h << 5) - h);
  const bg = colors[Math.abs(h) % colors.length];
  return `<div style="width:${size}px;height:${size}px;border-radius:50%;background:${bg};display:flex;align-items:center;justify-content:center;color:#fff;font-weight:700;font-size:${Math.round(size*0.38)}px;flex-shrink:0">${initials}</div>`;
}

function timeAgo(dateStr: string): string {
  const d = new Date(dateStr + "Z");
  const now = Date.now();
  const diff = Math.floor((now - d.getTime()) / 1000);
  if (diff < 60) return "just now";
  if (diff < 3600) return `${Math.floor(diff/60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff/3600)}h ago`;
  if (diff < 2592000) return `${Math.floor(diff/86400)}d ago`;
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

// ======================== CSS ========================

const BASE_CSS = `
*, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
:root {
  --primary: #7C3AED; --primary-hover: #6D28D9; --primary-light: #F5F3FF;
  --primary-100: #EDE9FE; --primary-50: #FAF5FF;
  --accent-pink: #EC4899; --accent-orange: #F97316;
  --star: #F59E0B;
  --bg: #FEFCF9; --bg-alt: #F8F5F1; --surface: #FFFFFF; --surface-hover: #FDFBF8;
  --text: #1A0E2E; --text-2: #4A3D5C; --text-3: #706482; --text-4: #A79BB8;
  --border: #EAE4F0; --border-2: #D8CFE3;
  --success: #10B981; --success-bg: #D1FAE5;
  --warning: #F59E0B; --warning-bg: #FEF3C7;
  --danger: #EF4444; --danger-bg: #FEE2E2;
  --radius: 14px; --radius-sm: 10px; --radius-lg: 20px; --radius-xl: 28px;
  --shadow: 0 1px 2px rgba(26,14,46,0.04), 0 2px 8px rgba(26,14,46,0.03);
  --shadow-md: 0 4px 12px rgba(26,14,46,0.06), 0 2px 4px rgba(26,14,46,0.03), 0 0 0 1px rgba(26,14,46,0.02);
  --shadow-lg: 0 8px 24px rgba(26,14,46,0.08), 0 4px 8px rgba(26,14,46,0.04), 0 0 0 1px rgba(26,14,46,0.02);
  --shadow-xl: 0 16px 48px rgba(26,14,46,0.1), 0 8px 16px rgba(26,14,46,0.06);
  --font: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
  --glow: 0 0 20px rgba(124,58,237,0.15), 0 0 60px rgba(124,58,237,0.08);
}
html { scroll-behavior: smooth; }
body { font-family: var(--font); background: var(--bg); color: var(--text); line-height: 1.65; -webkit-font-smoothing: antialiased; -moz-osx-font-smoothing: grayscale; }
a { color: var(--primary); text-decoration: none; transition: color 0.15s; } a:hover { color: var(--primary-hover); }
.container { max-width: 1140px; margin: 0 auto; padding: 0 1.75rem; }

/* Nav */
nav { background: rgba(254,252,249,0.8); border-bottom: 1px solid var(--border); position: sticky; top: 0; z-index: 100; backdrop-filter: blur(20px) saturate(180%); -webkit-backdrop-filter: blur(20px) saturate(180%); }
.nav-inner { display: flex; align-items: center; justify-content: space-between; max-width: 1140px; margin: 0 auto; padding: 0 1.75rem; height: 64px; }
.nav-brand { display: flex; align-items: center; gap: 0.625rem; font-weight: 800; font-size: 1.25rem; color: var(--text); letter-spacing: -0.01em; }
.nav-brand svg { width: 32px; height: 32px; filter: drop-shadow(0 2px 4px rgba(124,58,237,0.2)); }
.nav-links { display: flex; align-items: center; gap: 0.375rem; }
.nav-links a { color: var(--text-3); font-size: 0.875rem; font-weight: 500; padding: 0.5rem 0.875rem; border-radius: var(--radius-sm); transition: all 0.2s; }
.nav-links a:hover { color: var(--text); background: rgba(124,58,237,0.06); }

/* Buttons */
.btn { display: inline-flex; align-items: center; justify-content: center; gap: 0.5rem; padding: 0.65rem 1.4rem; border-radius: var(--radius-sm); font-size: 0.875rem; font-weight: 600; font-family: var(--font); border: none; cursor: pointer; transition: all 0.25s cubic-bezier(.4,0,.2,1); text-decoration: none; letter-spacing: -0.01em; }
.btn-primary { background: linear-gradient(135deg, #7C3AED 0%, #9333EA 100%); color: #fff; box-shadow: 0 2px 8px rgba(124,58,237,0.3), 0 0 0 1px rgba(124,58,237,0.1) inset; }
.btn-primary:hover { color: #fff; transform: translateY(-2px); box-shadow: 0 6px 20px rgba(124,58,237,0.35), 0 0 0 1px rgba(255,255,255,0.1) inset; filter: brightness(1.08); }
.btn-secondary { background: var(--surface); color: var(--text); border: 1.5px solid var(--border); box-shadow: var(--shadow); }
.btn-secondary:hover { background: var(--surface-hover); border-color: var(--border-2); color: var(--text); transform: translateY(-1px); box-shadow: var(--shadow-md); }
.btn-sm { padding: 0.4rem 0.875rem; font-size: 0.8125rem; }
.btn-lg { padding: 0.875rem 2rem; font-size: 1rem; border-radius: var(--radius); letter-spacing: -0.01em; }
.btn-success { background: linear-gradient(135deg, #10B981, #059669); color: #fff; box-shadow: 0 2px 8px rgba(16,185,129,0.3); } .btn-success:hover { color: #fff; transform: translateY(-1px); }
.btn-danger { background: linear-gradient(135deg, #EF4444, #DC2626); color: #fff; box-shadow: 0 2px 8px rgba(239,68,68,0.3); } .btn-danger:hover { color: #fff; transform: translateY(-1px); }
.btn-ghost { background: none; color: var(--text-3); border: none; } .btn-ghost:hover { color: var(--text); background: rgba(124,58,237,0.06); }

/* Forms */
.form-group { margin-bottom: 1.375rem; }
.form-label { display: block; font-size: 0.875rem; font-weight: 600; color: var(--text); margin-bottom: 0.4rem; letter-spacing: -0.01em; }
.form-hint { font-size: 0.8125rem; color: var(--text-4); margin-top: 0.3rem; }
.form-input, .form-textarea, .form-select { width: 100%; padding: 0.7rem 0.95rem; background: var(--surface); border: 1.5px solid var(--border); border-radius: var(--radius-sm); color: var(--text); font-size: 0.9375rem; font-family: var(--font); transition: all 0.2s; box-shadow: var(--shadow); }
.form-input:focus, .form-textarea:focus, .form-select:focus { outline: none; border-color: var(--primary); box-shadow: 0 0 0 4px rgba(124,58,237,0.08), var(--shadow); }
.form-textarea { min-height: 120px; resize: vertical; }

/* Cards */
.card { background: var(--surface); border: 1.5px solid var(--border); border-radius: var(--radius-lg); padding: 1.75rem; box-shadow: var(--shadow); transition: all 0.25s; }
.card:hover { box-shadow: var(--shadow-md); }

/* Alerts */
.alert { padding: 1rem 1.125rem; border-radius: var(--radius-sm); font-size: 0.9375rem; margin-bottom: 1.25rem; font-weight: 500; }
.alert-success { background: var(--success-bg); color: #065F46; border: 1.5px solid #A7F3D0; }
.alert-error { background: var(--danger-bg); color: #991B1B; border: 1.5px solid #FECACA; }
.alert-warning { background: var(--warning-bg); color: #92400E; border: 1.5px solid #FDE68A; }

/* Badge */
.badge { display: inline-flex; align-items: center; gap: 0.25rem; padding: 0.25rem 0.6rem; border-radius: 100px; font-size: 0.75rem; font-weight: 600; letter-spacing: 0.01em; }
.badge-pending { background: var(--warning-bg); color: #92400E; }
.badge-approved { background: var(--success-bg); color: #065F46; }
.badge-rejected { background: var(--danger-bg); color: #991B1B; }

/* Footer */
footer { border-top: 1.5px solid var(--border); padding: 2.5rem 0; margin-top: 4rem; color: var(--text-4); font-size: 0.8125rem; text-align: center; }

/* Copy btn */
.copy-wrap { position: relative; display: flex; align-items: center; gap: 0.5rem; }
.copy-input { flex: 1; padding: 0.55rem 0.85rem; background: var(--bg-alt); border: 1.5px solid var(--border); border-radius: var(--radius-sm); font-family: 'JetBrains Mono', monospace; font-size: 0.8rem; color: var(--text-2); }
.copy-btn { padding: 0.55rem 0.85rem; background: var(--surface); border: 1.5px solid var(--border); border-radius: var(--radius-sm); cursor: pointer; font-size: 0.8125rem; font-weight: 600; font-family: var(--font); color: var(--text-3); transition: all 0.2s; white-space: nowrap; }
.copy-btn:hover { background: rgba(124,58,237,0.06); color: var(--primary); border-color: var(--primary); }

/* Animations */
@keyframes fadeUp { from { opacity:0; transform:translateY(24px); } to { opacity:1; transform:translateY(0); } }
@keyframes fadeIn { from { opacity:0; } to { opacity:1; } }
@keyframes float { 0%,100% { transform: translateY(0); } 50% { transform: translateY(-8px); } }

@media (max-width: 768px) {
  .nav-links .hide-mobile { display: none; }
  .hero h1 { font-size: 2.5rem !important; }
  .hero p { font-size: 1.0625rem !important; }
  .features-grid { grid-template-columns: 1fr !important; }
  .stats-grid { grid-template-columns: 1fr 1fr !important; }
  .wall-grid { columns: 1 !important; }
  .manage-header-row { flex-direction: column !important; align-items: flex-start !important; }
  .pricing-grid { grid-template-columns: 1fr !important; }
  .steps-row { flex-direction: column !important; align-items: center !important; }
}
`;

const COPY_SCRIPT = `<script>
document.addEventListener('click',function(e){
  var b=e.target.closest('.copy-btn');if(!b)return;
  var w=b.closest('.copy-wrap'),inp=w&&w.querySelector('.copy-input');
  var t=inp?(inp.value||inp.textContent):b.dataset.copy;
  if(!t)return;
  navigator.clipboard.writeText(t.trim()).then(function(){
    var o=b.textContent;b.textContent='Copied!';b.style.color='var(--success)';
    setTimeout(function(){b.textContent=o;b.style.color='';},1500);
  });
});
</script>`;

// ======================== LAYOUTS ========================

function landingNav(): string {
  return `<nav style="background:rgba(12,6,20,0.85);border-bottom:1px solid rgba(255,255,255,0.06);backdrop-filter:blur(20px) saturate(180%);-webkit-backdrop-filter:blur(20px) saturate(180%);">
    <div class="nav-inner">
      <a href="/" class="nav-brand" style="color:#F5F0FF">
        <svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
          <defs><linearGradient id="fg" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#7C3AED"/><stop offset="100%" stop-color="#EC4899"/></linearGradient></defs>
          <rect width="64" height="64" rx="16" fill="url(#fg)"/>
          <text x="32" y="32" text-anchor="middle" font-size="30" font-family="Georgia,serif" fill="white" opacity=".95">&ldquo;</text>
          <text x="32" y="52" text-anchor="middle" font-size="12" font-weight="bold" font-family="system-ui" fill="white" opacity=".9">wall</text>
        </svg>
        TestiWall
      </a>
      <div class="nav-links">
        <a href="/#features" class="hide-mobile" style="color:#A599B5">Features</a>
        <a href="/#pricing" class="hide-mobile" style="color:#A599B5">Pricing</a>
        <a href="/gallery" class="hide-mobile" style="color:#A599B5">Gallery</a>
        <a href="https://github.com/hsingh/testiwall" target="_blank" class="hide-mobile" style="color:#A599B5">GitHub</a>
        <a href="/new" class="btn btn-primary btn-sm">Create Wall</a>
      </div>
    </div>
  </nav>`;
}

function appNav(): string {
  return `<nav>
    <div class="nav-inner">
      <a href="/" class="nav-brand">
        <svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
          <defs><linearGradient id="fg2" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#7C3AED"/><stop offset="100%" stop-color="#EC4899"/></linearGradient></defs>
          <rect width="64" height="64" rx="16" fill="url(#fg2)"/>
          <text x="32" y="32" text-anchor="middle" font-size="30" font-family="Georgia,serif" fill="white" opacity=".95">&ldquo;</text>
          <text x="32" y="52" text-anchor="middle" font-size="12" font-weight="bold" font-family="system-ui" fill="white" opacity=".9">wall</text>
        </svg>
        TestiWall
      </a>
      <div class="nav-links">
        <a href="/#features" class="hide-mobile">Features</a>
        <a href="/#pricing" class="hide-mobile">Pricing</a>
        <a href="https://github.com/hsingh/testiwall" target="_blank" class="hide-mobile">GitHub</a>
        <a href="/new" class="btn btn-primary btn-sm">Create Wall</a>
      </div>
    </div>
  </nav>`;
}

export function landingLayout(title: string, content: string, desc?: string): string {
  return `<!DOCTYPE html>
<html lang="en"><head>
<meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1.0">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc || 'Collect, curate, and showcase customer testimonials with a beautiful Wall of Love. Open source.')}">
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc || 'Collect and showcase customer testimonials')}">
<link rel="icon" type="image/svg+xml" href="/favicon.svg">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet">
<style>${BASE_CSS}</style>
</head><body>
${landingNav()}
${content}
<footer style="background:var(--bg)"><div class="container">TestiWall &mdash; Open-source testimonial platform. <a href="https://github.com/hsingh/testiwall">GitHub</a> &middot; <a href="/gallery">Gallery</a></div></footer>
${COPY_SCRIPT}
</body></html>`;
}

export function appLayout(title: string, content: string, space?: Space): string {
  return `<!DOCTYPE html>
<html lang="en"><head>
<meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1.0">
<title>${esc(title)}</title>
<link rel="icon" type="image/svg+xml" href="/favicon.svg">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet">
<style>${BASE_CSS}</style>
</head><body>
${appNav()}
${content}
<footer><div class="container">Powered by <a href="/">TestiWall</a> &mdash; Open-source testimonials</div></footer>
${COPY_SCRIPT}
</body></html>`;
}

// ======================== PAGES ========================

const DEMO_TESTIMONIALS = [
  { name: "Sarah Chen", role: "VP of Engineering", company: "TechCorp", rating: 5, text: "This product saved our team at least 10 hours a week. The integration was seamless and the support team was incredibly responsive." },
  { name: "Marcus Johnson", role: "CEO", company: "StartupXYZ", rating: 5, text: "Best investment we made this year. ROI was positive within the first month. Absolutely recommended." },
  { name: "Emily Watson", role: "Product Manager", company: "DesignCo", rating: 5, text: "I've tried every alternative out there. Nothing comes close to the quality and reliability. The UX is just chef's kiss." },
  { name: "David Park", role: "CTO", company: "CloudBase", rating: 4, text: "Solid product with great documentation. The API is well-designed and easy to integrate with our existing stack." },
  { name: "Lisa Rodriguez", role: "Director of Ops", company: "MediaGroup", rating: 5, text: "Game-changer for our workflow. Our team collaboration improved dramatically. Can't imagine going back." },
  { name: "James Kim", role: "Lead Developer", company: "DevStack", rating: 5, text: "The developer experience is outstanding. Clean API, great docs, and the team ships features fast." },
];

function demoCard(t: typeof DEMO_TESTIMONIALS[0], i: number): string {
  return `<div class="wall-card" style="animation-delay:${i * 0.1}s">
    <span class="qm">\u201C</span>
    <div style="margin-bottom:1rem">${stars(t.rating, 18)}</div>
    <p style="color:var(--text-2);font-size:0.9375rem;line-height:1.75;margin-bottom:1.25rem">${esc(t.text)}</p>
    <div style="display:flex;align-items:center;gap:0.875rem;padding-top:1rem;border-top:1.5px solid var(--border)">
      ${avatar(t.name, null, 44)}
      <div>
        <div style="font-weight:700;font-size:0.9rem;color:var(--text);letter-spacing:-0.01em">${esc(t.name)}</div>
        <div style="font-size:0.8125rem;color:var(--text-4)">${esc(t.role)} @ ${esc(t.company)}</div>
      </div>
    </div>
  </div>`;
}

export function landingPage(): string {
  return landingLayout("TestiWall - Beautiful Testimonials & Social Proof", `
  <style>
    /* === HERO === */
    .hero { position: relative; padding: 7rem 0 5rem; text-align: center; overflow: hidden; background: #0C0614; color: #F5F0FF; }
    .hero::before { content:''; position:absolute; top:-40%; left:-20%; width:140%; height:180%;
      background: radial-gradient(ellipse at 25% 50%, rgba(124,58,237,0.25) 0%, transparent 50%),
                  radial-gradient(ellipse at 75% 30%, rgba(236,72,153,0.18) 0%, transparent 50%),
                  radial-gradient(ellipse at 50% 100%, rgba(249,115,22,0.1) 0%, transparent 40%);
      animation: heroShift 20s ease-in-out infinite; pointer-events:none; }
    @keyframes heroShift { 0%,100%{transform:translate(0,0)} 33%{transform:translate(-2%,1%)} 66%{transform:translate(1%,-2%)} }
    .hero .container { position:relative; z-index:1; }
    .hero-pill { display:inline-flex; align-items:center; gap:0.5rem; padding:0.4rem 1rem; border-radius:100px;
      background:rgba(124,58,237,0.15); border:1px solid rgba(124,58,237,0.25);
      font-size:0.8125rem; font-weight:500; color:#C4B5FD; margin-bottom:2rem; }
    .hero-pill-dot { width:7px; height:7px; border-radius:50%; background:#10B981; animation:pulse 2s infinite; }
    @keyframes pulse { 0%,100%{opacity:1;box-shadow:0 0 0 0 rgba(16,185,129,0.4)} 50%{opacity:.7;box-shadow:0 0 0 6px rgba(16,185,129,0)} }
    .hero h1 { font-size: clamp(2.75rem, 6.5vw, 4.5rem); font-weight: 900; letter-spacing: -0.04em; line-height: 1.08; margin-bottom: 1.25rem; }
    .hero h1 .grad { background: linear-gradient(135deg, #A78BFA 0%, #EC4899 50%, #F97316 100%); -webkit-background-clip:text; -webkit-text-fill-color:transparent; background-clip:text; }
    .hero p { font-size: 1.25rem; color: #A599B5; max-width: 540px; margin: 0 auto 2.5rem; line-height: 1.75; }
    .hero-btns { display:flex; gap:0.875rem; justify-content:center; flex-wrap:wrap; margin-bottom:3rem; }
    .hero .btn-primary { background: linear-gradient(135deg, #7C3AED, #9333EA); box-shadow: 0 4px 20px rgba(124,58,237,0.4), 0 0 0 1px rgba(255,255,255,0.08) inset; padding:0.9rem 2.25rem; font-size:1.0625rem; border-radius:var(--radius); }
    .hero .btn-primary:hover { box-shadow: 0 8px 32px rgba(124,58,237,0.5), 0 0 0 1px rgba(255,255,255,0.1) inset; }
    .hero .btn-secondary { background:rgba(255,255,255,0.06); border:1.5px solid rgba(255,255,255,0.12); color:#E0D4F5; padding:0.9rem 2.25rem; font-size:1.0625rem; border-radius:var(--radius); }
    .hero .btn-secondary:hover { background:rgba(255,255,255,0.1); border-color:rgba(255,255,255,0.2); color:#fff; }
    .hero-stats { display:flex; justify-content:center; gap:3.5rem; }
    .hero-stat-val { font-size:1.5rem; font-weight:800; color:#E8E0F0; }
    .hero-stat-lbl { font-size:0.8125rem; color:#7C6F92; margin-top:0.125rem; }

    /* === DEMO === */
    .demo-section { padding: 5rem 0; background: var(--bg-alt); }
    .section-label { display:inline-block; font-size:0.75rem; font-weight:700; text-transform:uppercase; letter-spacing:0.08em; color:var(--primary); background:var(--primary-light); padding:0.3rem 0.875rem; border-radius:100px; margin-bottom:1rem; }
    .section-title { font-size: clamp(1.5rem,3vw,2rem); font-weight:800; letter-spacing:-0.03em; margin-bottom:0.5rem; }
    .section-desc { color:var(--text-3); font-size:1.0625rem; margin-bottom:2.5rem; }
    .wall-grid { columns: 3; column-gap: 1.5rem; }
    .wall-card { break-inside:avoid; background:var(--surface); border:1.5px solid var(--border); border-radius:var(--radius-lg); padding:1.75rem; margin-bottom:1.5rem; transition:all 0.3s cubic-bezier(.4,0,.2,1); animation:fadeUp 0.6s ease both; position:relative; overflow:hidden; }
    .wall-card:hover { transform:translateY(-4px); box-shadow:var(--shadow-xl); border-color:var(--border-2); }
    .wall-card .qm { position:absolute; top:4px; right:14px; font-size:4.5rem; font-family:Georgia,serif; color:var(--primary); opacity:0.06; line-height:1; pointer-events:none; }
    @media (max-width:900px) { .wall-grid { columns: 2; } }
    @media (max-width:600px) { .wall-grid { columns: 1; } }

    /* === FEATURES === */
    .features-section { padding: 5rem 0; }
    .features-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 1.5rem; }
    .feature-card { background: var(--surface); border: 1.5px solid var(--border); border-radius: var(--radius-lg); padding: 2.25rem; transition: all 0.3s; position:relative; overflow:hidden; }
    .feature-card::before { content:''; position:absolute; top:0; left:0; right:0; height:3px; background:linear-gradient(90deg, var(--primary), var(--accent-pink)); opacity:0; transition:opacity 0.3s; }
    .feature-card:hover { border-color:var(--primary); box-shadow:var(--shadow-lg); transform:translateY(-3px); }
    .feature-card:hover::before { opacity:1; }
    .feature-icon { width:52px; height:52px; border-radius:var(--radius); background:linear-gradient(135deg, var(--primary-100), var(--primary-light)); display:flex; align-items:center; justify-content:center; font-size:1.5rem; margin-bottom:1.25rem; }
    .feature-card h3 { font-size:1.0625rem; font-weight:700; margin-bottom:0.5rem; letter-spacing:-0.01em; }
    .feature-card p { font-size:0.9375rem; color:var(--text-3); line-height:1.65; }

    /* === HOW IT WORKS === */
    .how-section { padding:5rem 0; background: var(--bg-alt); }
    .steps-row { display:flex; gap:2.5rem; justify-content:center; flex-wrap:wrap; }
    .step { text-align:center; flex:1; min-width:220px; max-width:320px; }
    .step-num { width:48px; height:48px; border-radius:50%; background:linear-gradient(135deg, #7C3AED, #9333EA); color:#fff; font-weight:800; font-size:1.125rem; display:flex; align-items:center; justify-content:center; margin:0 auto 1.25rem; box-shadow:0 4px 16px rgba(124,58,237,0.3); }
    .step h3 { font-size:1.0625rem; font-weight:700; margin-bottom:0.375rem; }
    .step p { font-size:0.9375rem; color:var(--text-3); line-height:1.6; }
    .step-arrow { display:flex; align-items:center; padding-top:1.5rem; color:var(--border-2); }

    /* === PRICING === */
    .pricing-section { padding:5rem 0; }
    .pricing-grid { display:grid; grid-template-columns:1fr 1fr; gap:1.75rem; max-width:740px; margin:0 auto; }
    .pricing-card { background:var(--surface); border:1.5px solid var(--border); border-radius:var(--radius-xl); padding:2.5rem; transition:all 0.3s; }
    .pricing-card:hover { box-shadow:var(--shadow-lg); }
    .pricing-card.featured { border-color:var(--primary); box-shadow:0 0 0 1px var(--primary), var(--shadow-xl), var(--glow); position:relative; background:linear-gradient(180deg, #FAF5FF 0%, #FFFFFF 40%); }
    .pricing-badge { position:absolute; top:-13px; left:50%; transform:translateX(-50%); background:linear-gradient(135deg, #7C3AED, #9333EA); color:#fff; font-size:0.75rem; font-weight:700; padding:0.3rem 1rem; border-radius:100px; box-shadow:0 4px 12px rgba(124,58,237,0.3); }
    .pricing-tier { font-size:0.9375rem; font-weight:700; color:var(--text-3); }
    .pricing-price { font-size:3rem; font-weight:900; margin:0.5rem 0 0.25rem; letter-spacing:-0.04em; }
    .pricing-price span { font-size:1rem; font-weight:500; color:var(--text-4); }
    .pricing-desc { font-size:0.875rem; color:var(--text-4); margin-bottom:1.5rem; }
    .pricing-list { list-style:none; margin:0 0 2rem; }
    .pricing-list li { padding:0.5rem 0; font-size:0.9375rem; color:var(--text-2); display:flex; align-items:center; gap:0.625rem; }
    .pricing-check { width:18px; height:18px; border-radius:50%; background:var(--success-bg); color:var(--success); display:flex; align-items:center; justify-content:center; flex-shrink:0; }
    .pricing-check svg { width:12px; height:12px; }

    /* === CTA === */
    .cta-section { text-align:center; padding:6rem 0; position:relative; overflow:hidden; background:#0C0614; color:#F5F0FF; }
    .cta-section::before { content:''; position:absolute; top:-50%; left:-30%; width:160%; height:200%;
      background:radial-gradient(ellipse at 40% 60%, rgba(124,58,237,0.2) 0%, transparent 50%),
                 radial-gradient(ellipse at 70% 40%, rgba(236,72,153,0.12) 0%, transparent 50%);
      pointer-events:none; }
    .cta-section .container { position:relative; z-index:1; }
    .cta-section h2 { font-size:clamp(1.75rem,4vw,2.75rem); font-weight:900; letter-spacing:-0.03em; margin-bottom:1rem; }
    .cta-section p { color:#A599B5; font-size:1.125rem; margin-bottom:2rem; max-width:480px; margin-left:auto; margin-right:auto; }
  </style>

  <section class="hero">
    <div class="container">
      <div class="hero-pill"><span class="hero-pill-dot"></span> Open source &middot; Free forever</div>
      <h1>Collect testimonials.<br>Build <span class="grad">social proof.</span></h1>
      <p>The open-source platform to collect, manage, and showcase customer testimonials with a stunning Wall of Love.</p>
      <div class="hero-btns">
        <a href="/new" class="btn btn-primary btn-lg">Create Your Wall &rarr;</a>
        <a href="#demo" class="btn btn-secondary btn-lg">See Demo</a>
      </div>
      <div class="hero-stats">
        <div><div class="hero-stat-val">6</div><div class="hero-stat-lbl">Widget types</div></div>
        <div><div class="hero-stat-val">100%</div><div class="hero-stat-lbl">Open source</div></div>
        <div><div class="hero-stat-val">$0</div><div class="hero-stat-lbl">Self-hosted</div></div>
      </div>
    </div>
  </section>

  <section class="demo-section" id="demo">
    <div class="container" style="text-align:center">
      <span class="section-label">Wall of Love</span>
      <h2 class="section-title">See it in action</h2>
      <p class="section-desc">This is how your customer testimonials will look. Beautiful, responsive, and fully customizable.</p>
      <div class="wall-grid" style="text-align:left">
        ${DEMO_TESTIMONIALS.map(demoCard).join("")}
      </div>
    </div>
  </section>

  <section class="features-section" id="features">
    <div class="container" style="text-align:center">
      <span class="section-label">Features</span>
      <h2 class="section-title">Everything you need to collect & showcase love</h2>
      <p class="section-desc">From collection to embedding, TestiWall handles the entire testimonial workflow.</p>
      <div class="features-grid" style="text-align:left">
        <div class="feature-card">
          <div class="feature-icon">\u{1F4DD}</div>
          <h3>Collection Forms</h3>
          <p>Share a branded link. Customers submit testimonials with star ratings, photos, and video.</p>
        </div>
        <div class="feature-card">
          <div class="feature-icon">\u{1F49C}</div>
          <h3>Wall of Love</h3>
          <p>Beautiful masonry grid. Light and dark themes. Customizable colors, fonts, and CSS.</p>
        </div>
        <div class="feature-card">
          <div class="feature-icon">\u{1F3AF}</div>
          <h3>6 Widget Types</h3>
          <p>Masonry wall, carousel slider, marquee ticker, hero quote, rating badge, and FOMO popup.</p>
        </div>
        <div class="feature-card">
          <div class="feature-icon">\u{1F4F1}</div>
          <h3>Social Import</h3>
          <p>Import testimonials from Twitter/X with one click. Paste a URL, we extract everything.</p>
        </div>
        <div class="feature-card">
          <div class="feature-icon">\u{1F4CA}</div>
          <h3>Dashboard & Analytics</h3>
          <p>Moderate, bulk-approve, export CSV, and track wall views. Full control from one dashboard.</p>
        </div>
        <div class="feature-card">
          <div class="feature-icon">\u{1F513}</div>
          <h3>100% Open Source</h3>
          <p>Self-host for free. MIT licensed. REST API included. Your data, your rules.</p>
        </div>
      </div>
    </div>
  </section>

  <section class="how-section">
    <div class="container" style="text-align:center">
      <span class="section-label">How it works</span>
      <h2 class="section-title">Live in 30 seconds</h2>
      <p class="section-desc">Three steps to your own Wall of Love.</p>
      <div class="steps-row">
        <div class="step">
          <div class="step-num">1</div>
          <h3>Create a Space</h3>
          <p>Name your product and get your collection link, wall URL, and embed codes instantly.</p>
        </div>
        <div class="step-arrow"><svg width="40" height="2" fill="none"><line x1="0" y1="1" x2="40" y2="1" stroke="currentColor" stroke-width="2" stroke-dasharray="4 4"/></svg></div>
        <div class="step">
          <div class="step-num">2</div>
          <h3>Collect Testimonials</h3>
          <p>Share the link or import from Twitter. Watch star ratings and reviews roll in.</p>
        </div>
        <div class="step-arrow"><svg width="40" height="2" fill="none"><line x1="0" y1="1" x2="40" y2="1" stroke="currentColor" stroke-width="2" stroke-dasharray="4 4"/></svg></div>
        <div class="step">
          <div class="step-num">3</div>
          <h3>Embed Anywhere</h3>
          <p>Drop a carousel, wall, or badge on your site with one line of code. Done.</p>
        </div>
      </div>
    </div>
  </section>

  <section class="pricing-section" id="pricing">
    <div class="container" style="text-align:center">
      <span class="section-label">Pricing</span>
      <h2 class="section-title">Simple, honest pricing</h2>
      <p class="section-desc">Start free. Upgrade when you need more.</p>
      <div class="pricing-grid" style="text-align:left">
        <div class="pricing-card">
          <div class="pricing-tier">Free</div>
          <div class="pricing-price">$0<span> /mo</span></div>
          <p class="pricing-desc">Perfect for getting started</p>
          <ul class="pricing-list">
            <li><span class="pricing-check"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><path d="M20 6L9 17l-5-5"/></svg></span>1 space</li>
            <li><span class="pricing-check"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><path d="M20 6L9 17l-5-5"/></svg></span>50 testimonials</li>
            <li><span class="pricing-check"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><path d="M20 6L9 17l-5-5"/></svg></span>All 6 widget types</li>
            <li><span class="pricing-check"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><path d="M20 6L9 17l-5-5"/></svg></span>REST API access</li>
            <li><span class="pricing-check"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><path d="M20 6L9 17l-5-5"/></svg></span>Social import</li>
          </ul>
          <a href="/new" class="btn btn-secondary" style="width:100%">Get Started Free</a>
        </div>
        <div class="pricing-card featured">
          <div class="pricing-badge">Most Popular</div>
          <div class="pricing-tier" style="color:var(--primary)">Pro</div>
          <div class="pricing-price">$19<span> /mo</span></div>
          <p class="pricing-desc">For growing businesses</p>
          <ul class="pricing-list">
            <li><span class="pricing-check"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><path d="M20 6L9 17l-5-5"/></svg></span>Unlimited spaces</li>
            <li><span class="pricing-check"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><path d="M20 6L9 17l-5-5"/></svg></span>Unlimited testimonials</li>
            <li><span class="pricing-check"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><path d="M20 6L9 17l-5-5"/></svg></span>Custom branding & CSS</li>
            <li><span class="pricing-check"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><path d="M20 6L9 17l-5-5"/></svg></span>Remove TestiWall badge</li>
            <li><span class="pricing-check"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><path d="M20 6L9 17l-5-5"/></svg></span>Webhook + email alerts</li>
            <li><span class="pricing-check"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><path d="M20 6L9 17l-5-5"/></svg></span>Priority support</li>
          </ul>
          <a href="/new" class="btn btn-primary" style="width:100%">Start Free Trial &rarr;</a>
        </div>
      </div>
    </div>
  </section>

  <section class="cta-section">
    <div class="container">
      <h2>Ready to showcase<br>customer love?</h2>
      <p>Create your Wall of Love in 30 seconds. No credit card required.</p>
      <a href="/new" class="btn btn-primary btn-lg" style="background:linear-gradient(135deg,#7C3AED,#9333EA);box-shadow:0 4px 20px rgba(124,58,237,0.4),0 0 0 1px rgba(255,255,255,0.08) inset;padding:0.9rem 2.25rem;font-size:1.0625rem;border-radius:var(--radius);">Create Your Wall &rarr;</a>
    </div>
  </section>
  `);
}

// ======================== CREATE SPACE ========================

export function createPage(error?: string): string {
  return appLayout("Create Your Wall - TestiWall", `
  <div class="container" style="max-width:560px;padding-top:3rem;padding-bottom:4rem">
    <h1 style="font-size:1.75rem;font-weight:800;margin-bottom:0.5rem;text-align:center;letter-spacing:-0.02em">Create Your Wall of Love</h1>
    <p style="text-align:center;color:var(--text-3);margin-bottom:2rem">Set up your testimonial space in seconds</p>
    ${error ? `<div class="alert alert-error">${esc(error)}</div>` : ""}
    <form method="POST" action="/new" class="card">
      <div class="form-group">
        <label class="form-label">Product / Company Name *</label>
        <input type="text" name="name" class="form-input" required placeholder="e.g. Acme Inc" autofocus>
      </div>
      <div class="form-group">
        <label class="form-label">Description</label>
        <input type="text" name="description" class="form-input" placeholder="Short description for your collection form">
      </div>
      <div class="form-group">
        <label class="form-label">Website URL</label>
        <input type="url" name="website_url" class="form-input" placeholder="https://yoursite.com">
      </div>
      <div class="form-group">
        <label class="form-label">Logo URL</label>
        <input type="url" name="logo_url" class="form-input" placeholder="https://yoursite.com/logo.png">
        <p class="form-hint">Optional. Displayed on your collection form and wall.</p>
      </div>
      <div class="form-group">
        <label class="form-label">Your Email</label>
        <input type="email" name="owner_email" class="form-input" placeholder="you@example.com">
        <p class="form-hint">Optional. We'll send your management link here.</p>
      </div>
      <button type="submit" class="btn btn-primary btn-lg" style="width:100%;margin-top:0.5rem">Create Space &rarr;</button>
    </form>
  </div>
  `);
}

export function createSuccessPage(space: Space, manageKey: string, baseUrl: string): string {
  const manageUrl = `${baseUrl}/manage/${space.slug}?key=${manageKey}`;
  const collectUrl = `${baseUrl}/collect/${space.slug}`;
  const wallUrl = `${baseUrl}/wall/${space.slug}`;
  const embedCode = `<iframe src="${baseUrl}/embed/${space.slug}" style="border:none;width:100%;min-height:600px" loading="lazy"></iframe>`;

  return appLayout("Space Created! - TestiWall", `
  <div class="container" style="max-width:640px;padding-top:3rem;padding-bottom:4rem">
    <div style="text-align:center;margin-bottom:2rem">
      <div style="font-size:3rem;margin-bottom:0.5rem">\u{1F389}</div>
      <h1 style="font-size:1.75rem;font-weight:800;letter-spacing:-0.02em">Your Wall is Ready!</h1>
      <p style="color:var(--text-3);margin-top:0.5rem"><strong>${esc(space.name)}</strong> space has been created</p>
    </div>

    <div class="alert alert-warning" style="margin-bottom:1.5rem">
      <strong>Save your management link!</strong> You'll need it to manage testimonials. Bookmark it now.
    </div>

    <div class="card" style="margin-bottom:1rem">
      <h3 style="font-size:0.875rem;font-weight:700;color:var(--text-3);text-transform:uppercase;letter-spacing:0.05em;margin-bottom:1rem">\u{1F512} Management Dashboard</h3>
      <div class="copy-wrap">
        <input class="copy-input" value="${esc(manageUrl)}" readonly>
        <button class="copy-btn" type="button">Copy</button>
      </div>
    </div>

    <div class="card" style="margin-bottom:1rem">
      <h3 style="font-size:0.875rem;font-weight:700;color:var(--text-3);text-transform:uppercase;letter-spacing:0.05em;margin-bottom:1rem">\u{1F4DD} Collection Form</h3>
      <p style="font-size:0.875rem;color:var(--text-3);margin-bottom:0.75rem">Share this link with customers to collect testimonials</p>
      <div class="copy-wrap">
        <input class="copy-input" value="${esc(collectUrl)}" readonly>
        <button class="copy-btn" type="button">Copy</button>
      </div>
    </div>

    <div class="card" style="margin-bottom:1rem">
      <h3 style="font-size:0.875rem;font-weight:700;color:var(--text-3);text-transform:uppercase;letter-spacing:0.05em;margin-bottom:1rem">\u{1F49C} Wall of Love</h3>
      <div class="copy-wrap">
        <input class="copy-input" value="${esc(wallUrl)}" readonly>
        <button class="copy-btn" type="button">Copy</button>
      </div>
    </div>

    <div class="card" style="margin-bottom:2rem">
      <h3 style="font-size:0.875rem;font-weight:700;color:var(--text-3);text-transform:uppercase;letter-spacing:0.05em;margin-bottom:1rem">\u{1F4E6} Embed Code</h3>
      <p style="font-size:0.875rem;color:var(--text-3);margin-bottom:0.75rem">Paste this on any website to show your Wall of Love</p>
      <div class="copy-wrap">
        <input class="copy-input" value="${esc(embedCode)}" readonly>
        <button class="copy-btn" type="button">Copy</button>
      </div>
    </div>

    <div style="display:flex;gap:0.75rem">
      <a href="${esc(manageUrl)}" class="btn btn-primary" style="flex:1;justify-content:center">Open Dashboard &rarr;</a>
      <a href="${esc(collectUrl)}" class="btn btn-secondary" style="flex:1;justify-content:center">View Collection Form</a>
    </div>
  </div>
  `);
}

// ======================== COLLECTION FORM ========================

export function collectPage(space: Space, success?: string, error?: string): string {
  return `<!DOCTYPE html>
<html lang="en"><head>
<meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1.0">
<title>Share your experience - ${esc(space.name)}</title>
<link rel="icon" type="image/svg+xml" href="/favicon.svg">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet">
<style>${BASE_CSS}
  body { background: linear-gradient(180deg, var(--primary-50) 0%, var(--bg) 40%); min-height: 100vh; }
  .collect-card { max-width: 520px; margin: 3rem auto; }
  .star-select { display: flex; gap: 0.25rem; cursor: pointer; margin-bottom: 0.25rem; }
  .star-select svg { transition: transform 0.15s; }
  .star-select svg:hover { transform: scale(1.2); }
  .star-select .active { color: #F59E0B; }
  .star-select .inactive { color: #D1D5DB; }
</style>
</head><body>
<div class="container">
  <div class="collect-card">
    <div style="text-align:center;margin-bottom:2rem">
      ${space.logo_url ? `<img src="${esc(space.logo_url)}" alt="${esc(space.name)}" style="height:48px;margin-bottom:0.75rem;border-radius:8px">` : ""}
      <h1 style="font-size:1.5rem;font-weight:800;letter-spacing:-0.02em">${esc(space.name)}</h1>
      ${space.description ? `<p style="color:var(--text-3);margin-top:0.375rem">${esc(space.description)}</p>` : `<p style="color:var(--text-3);margin-top:0.375rem">We'd love to hear about your experience!</p>`}
    </div>

    ${success ? `<div class="alert alert-success">${esc(success)}</div>` : ""}
    ${error ? `<div class="alert alert-error">${esc(error)}</div>` : ""}

    ${success ? `
    <div style="text-align:center;padding:2rem 0">
      <div style="font-size:3rem;margin-bottom:0.75rem">\u{1F64F}</div>
      <h2 style="font-size:1.25rem;font-weight:700">Thank you!</h2>
      <p style="color:var(--text-3);margin-top:0.5rem">Your testimonial has been submitted and is awaiting review.</p>
    </div>
    ` : `
    <form method="POST" action="/collect/${esc(space.slug)}" class="card">
      <div class="form-group">
        <label class="form-label">Rating *</label>
        <div class="star-select" id="starSelect">
          <input type="hidden" name="rating" value="5" id="ratingInput">
          ${Array.from({length:5},(_,i)=>`<svg width="32" height="32" viewBox="0 0 20 20" fill="${'#F59E0B'}" data-r="${i+1}" class="active"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/></svg>`).join("")}
        </div>
      </div>
      <div class="form-group">
        <label class="form-label">Your Testimonial *</label>
        <textarea name="text" class="form-textarea" required placeholder="What do you love about ${esc(space.name)}?" style="min-height:100px"></textarea>
      </div>
      <div class="form-group">
        <label class="form-label">Your Name *</label>
        <input type="text" name="author_name" class="form-input" required placeholder="Jane Smith">
      </div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:0.75rem">
        <div class="form-group">
          <label class="form-label">Role / Title</label>
          <input type="text" name="author_role" class="form-input" placeholder="CEO">
        </div>
        <div class="form-group">
          <label class="form-label">Company</label>
          <input type="text" name="author_company" class="form-input" placeholder="Acme Inc">
        </div>
      </div>
      <div class="form-group">
        <label class="form-label">Photo URL</label>
        <input type="url" name="author_avatar_url" class="form-input" placeholder="https://...">
        <p class="form-hint">Optional. Link to your profile photo.</p>
      </div>
      <div class="form-group">
        <label class="form-label">Video URL (optional)</label>
        <input type="url" name="video_url" class="form-input" placeholder="YouTube, Loom, or Vimeo link">
        <p class="form-hint">Share a video testimonial by pasting a link</p>
      </div>
      <div style="position:absolute;left:-9999px"><input type="text" name="website_hp" tabindex="-1" autocomplete="off"></div>
      <button type="submit" class="btn btn-primary btn-lg" style="width:100%;margin-top:0.5rem">Submit Testimonial</button>
    </form>
    `}

    <p style="text-align:center;margin-top:1.5rem;font-size:0.8125rem;color:var(--text-4)">Powered by <a href="/" style="color:var(--text-3)">TestiWall</a></p>
  </div>
</div>
<script>
document.getElementById('starSelect')?.addEventListener('click',function(e){
  var s=e.target.closest('svg');if(!s)return;
  var r=parseInt(s.dataset.r);
  document.getElementById('ratingInput').value=r;
  this.querySelectorAll('svg').forEach(function(svg){
    var v=parseInt(svg.dataset.r);
    svg.setAttribute('fill',v<=r?'#F59E0B':'#D1D5DB');
  });
});
</script>
</body></html>`;
}

// ======================== WALL OF LOVE ========================

function wallCard(t: Testimonial): string {
  const authorLine = [t.author_role, t.author_company].filter(Boolean).join(" @ ");
  return `<div class="wall-card${t.starred ? " starred" : ""}">
    <div class="wall-card-quote">\u201C</div>
    <div style="margin-bottom:0.75rem">${stars(t.rating)}</div>
    <p class="wall-text">${esc(t.text)}</p>
    <div class="wall-author">
      ${avatar(t.author_name, t.author_avatar_url, 44)}
      <div>
        <div class="wall-author-name">${esc(t.author_name)}</div>
        ${authorLine ? `<div class="wall-author-role">${esc(authorLine)}</div>` : ""}
      </div>
    </div>
  </div>`;
}

const WALL_CSS = `
  .wall-grid { columns: 3; column-gap: 1.25rem; }
  .wall-card { position: relative; break-inside: avoid; background: var(--surface); border: 1px solid var(--border); border-radius: var(--radius-lg); padding: 1.75rem; margin-bottom: 1.25rem; transition: all 0.3s cubic-bezier(.4,0,.2,1); animation: fadeUp 0.5s ease both; overflow: hidden; }
  .wall-card:hover { transform: translateY(-4px); box-shadow: var(--shadow-lg); border-color: var(--border-2, var(--border)); }
  .wall-card.starred { border-color: rgba(245,158,11,0.4); background: linear-gradient(135deg, rgba(245,158,11,0.03) 0%, transparent 60%); }
  .wall-card.starred::after { content:''; position:absolute; top:0; right:0; width:0; height:0; border-top:24px solid rgba(245,158,11,0.6); border-left:24px solid transparent; }
  .wall-card-quote { position: absolute; top: 8px; right: 16px; font-size: 4rem; font-family: Georgia, serif; color: var(--primary, #7C3AED); opacity: 0.07; line-height: 1; pointer-events: none; }
  .wall-text { color: var(--text-2); font-size: 0.9375rem; line-height: 1.75; margin-bottom: 1.25rem; position: relative; }
  .wall-author { display: flex; align-items: center; gap: 0.75rem; padding-top: 1rem; border-top: 1px solid var(--border); }
  .wall-author-name { font-weight: 600; font-size: 0.875rem; color: var(--text); }
  .wall-author-role { font-size: 0.8125rem; color: var(--text-4); }
  @keyframes fadeUp { from { opacity:0; transform:translateY(20px); } to { opacity:1; transform:translateY(0); } }
  @media (max-width:900px) { .wall-grid { columns: 2; } }
  @media (max-width:600px) { .wall-grid { columns: 1; } }

  .wall-dark { --bg: #0F172A; --surface: #1E293B; --text: #F1F5F9; --text-2: #CBD5E1; --text-3: #94A3B8; --text-4: #64748B; --border: #334155; --border-2: #475569; }
  .wall-dark .wall-card { background: var(--surface); border-color: var(--border); }
  .wall-dark .wall-card:hover { box-shadow: 0 12px 40px rgba(0,0,0,0.4); border-color: var(--border-2); }
  .wall-dark .wall-card.starred { border-color: rgba(245,158,11,0.4); background: linear-gradient(135deg, rgba(245,158,11,0.05) 0%, transparent 60%); }
  .wall-dark .wall-card-quote { opacity: 0.1; }
`;

export function wallPage(space: Space, testimonials: Testimonial[]): string {
  const isDark = space.theme === "dark";
  return `<!DOCTYPE html>
<html lang="en"><head>
<meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1.0">
<title>${esc(space.name)} - Wall of Love</title>
<meta name="description" content="See what people are saying about ${esc(space.name)}">
<link rel="icon" type="image/svg+xml" href="/favicon.svg">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet">
<style>${BASE_CSS} ${WALL_CSS}
  body { background: var(--bg); }
  .wall-header { text-align: center; padding: 3rem 0 2rem; }
</style>
</head><body class="${isDark ? 'wall-dark' : ''}">
<div class="container">
  <div class="wall-header">
    ${space.logo_url ? `<img src="${esc(space.logo_url)}" alt="${esc(space.name)}" style="height:48px;margin-bottom:0.75rem;border-radius:8px">` : ""}
    <h1 style="font-size:1.75rem;font-weight:800;letter-spacing:-0.02em">${esc(space.name)}</h1>
    <p style="color:var(--text-3);margin-top:0.375rem">Wall of Love &middot; ${testimonials.length} testimonial${testimonials.length !== 1 ? 's' : ''}</p>
  </div>
  ${testimonials.length > 0
    ? `<div class="wall-grid">${testimonials.map((t, i) => {
        const card = wallCard(t);
        return card.replace('class="wall-card', `class="wall-card" style="animation-delay:${i * 0.06}s`).replace('" style', ';animation-delay:' + (i*0.06) + 's" style');
      }).join("")}</div>`
    : `<div style="text-align:center;padding:4rem 2rem;color:var(--text-4)"><p style="font-size:1.25rem">No testimonials yet</p><p style="margin-top:0.5rem">Be the first to <a href="/collect/${esc(space.slug)}">leave a testimonial</a>!</p></div>`
  }
  ${space.show_branding ? `<p style="text-align:center;margin:2rem 0;font-size:0.8125rem;color:var(--text-4)">Powered by <a href="/" style="color:var(--text-3)">TestiWall</a></p>` : ""}
</div>
</body></html>`;
}

export function embedPage(space: Space, testimonials: Testimonial[]): string {
  const isDark = space.theme === "dark";
  return `<!DOCTYPE html>
<html lang="en"><head>
<meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1.0">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet">
<style>${BASE_CSS} ${WALL_CSS}
  body { background: ${isDark ? '#0F172A' : 'transparent'}; padding: 1rem; }
</style>
</head><body class="${isDark ? 'wall-dark' : ''}">
${testimonials.length > 0
  ? `<div class="wall-grid">${testimonials.map(wallCard).join("")}</div>`
  : `<p style="text-align:center;color:var(--text-4);padding:2rem">No testimonials yet</p>`
}
${space.show_branding ? `<p style="text-align:center;margin-top:1rem;font-size:0.75rem;color:var(--text-4)">Powered by <a href="/" target="_blank" style="color:var(--text-3)">TestiWall</a></p>` : ""}
</body></html>`;
}

// ======================== MANAGEMENT DASHBOARD ========================

export function managePage(
  space: Space,
  testimonials: Testimonial[],
  counts: { total: number; pending: number; approved: number; rejected: number },
  key: string,
  baseUrl: string,
  filter?: string
): string {
  const collectUrl = `${baseUrl}/collect/${space.slug}`;
  const wallUrl = `${baseUrl}/wall/${space.slug}`;
  const embedCode = `<iframe src="${baseUrl}/embed/${space.slug}" style="border:none;width:100%;min-height:600px" loading="lazy"></iframe>`;

  return appLayout(`Manage ${space.name} - TestiWall`, `
  <style>
    .stats-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 0.75rem; margin-bottom: 2rem; }
    .stat-card { background: var(--surface); border: 1px solid var(--border); border-radius: var(--radius); padding: 1rem 1.25rem; }
    .stat-card .stat-num { font-size: 1.75rem; font-weight: 800; letter-spacing: -0.02em; }
    .stat-card .stat-label { font-size: 0.8125rem; color: var(--text-4); }
    .links-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 0.75rem; margin-bottom: 2rem; }
    @media (max-width:768px) { .links-grid { grid-template-columns: 1fr; } .stats-grid { grid-template-columns: 1fr 1fr; } }
    .t-item { background: var(--surface); border: 1px solid var(--border); border-radius: var(--radius); padding: 1.25rem; margin-bottom: 0.75rem; }
    .t-item:hover { border-color: var(--border-2); }
    .t-header { display: flex; align-items: center; justify-content: space-between; gap: 1rem; margin-bottom: 0.75rem; flex-wrap: wrap; }
    .t-actions { display: flex; gap: 0.375rem; flex-wrap: wrap; }
    .t-actions form { display: inline; }
    .filter-tabs { display: flex; gap: 0.375rem; margin-bottom: 1.5rem; flex-wrap: wrap; }
    .filter-tab { padding: 0.4rem 0.875rem; border-radius: 100px; font-size: 0.8125rem; font-weight: 600; color: var(--text-3); background: var(--surface); border: 1px solid var(--border); transition: all 0.15s; }
    .filter-tab:hover { border-color: var(--primary); color: var(--primary); }
    .filter-tab.active { background: var(--primary); color: #fff; border-color: var(--primary); }
  </style>
  <div class="container" style="max-width:900px;padding-top:2rem;padding-bottom:4rem">
    <div class="manage-header-row" style="display:flex;align-items:center;justify-content:space-between;margin-bottom:1.5rem;flex-wrap:wrap;gap:1rem">
      <div>
        <h1 style="font-size:1.5rem;font-weight:800;letter-spacing:-0.02em">${esc(space.name)}</h1>
        <p style="color:var(--text-3);font-size:0.875rem">Manage your testimonials</p>
      </div>
      <div style="display:flex;gap:0.5rem">
        <a href="${esc(wallUrl)}" target="_blank" class="btn btn-secondary btn-sm">View Wall</a>
        <a href="/manage/${esc(space.slug)}/settings?key=${esc(key)}" class="btn btn-secondary btn-sm">Settings</a>
      </div>
    </div>

    <div class="stats-grid">
      <div class="stat-card"><div class="stat-num">${counts.total}</div><div class="stat-label">Total</div></div>
      <div class="stat-card"><div class="stat-num" style="color:var(--warning)">${counts.pending}</div><div class="stat-label">Pending</div></div>
      <div class="stat-card"><div class="stat-num" style="color:var(--success)">${counts.approved}</div><div class="stat-label">Approved</div></div>
      <div class="stat-card"><div class="stat-num" style="color:var(--danger)">${counts.rejected}</div><div class="stat-label">Rejected</div></div>
    </div>

    <div class="links-grid">
      <div class="card" style="padding:1rem">
        <div style="font-size:0.75rem;font-weight:600;color:var(--text-4);text-transform:uppercase;margin-bottom:0.5rem">\u{1F4DD} Collection Form</div>
        <div class="copy-wrap"><input class="copy-input" value="${esc(collectUrl)}" readonly><button class="copy-btn" type="button">Copy</button></div>
      </div>
      <div class="card" style="padding:1rem">
        <div style="font-size:0.75rem;font-weight:600;color:var(--text-4);text-transform:uppercase;margin-bottom:0.5rem">\u{1F49C} Wall of Love</div>
        <div class="copy-wrap"><input class="copy-input" value="${esc(wallUrl)}" readonly><button class="copy-btn" type="button">Copy</button></div>
      </div>
    </div>

    <details class="card" style="padding:1rem;margin-bottom:2rem;cursor:pointer">
      <summary style="font-weight:700;font-size:0.9375rem;margin-bottom:0.75rem;list-style:none;display:flex;align-items:center;gap:0.5rem">
        <span>\u{1F4E6}</span> Embed Widgets <span style="font-size:0.75rem;color:var(--text-4);font-weight:500">(5 types)</span>
      </summary>
      <div style="display:grid;gap:0.75rem;margin-top:0.75rem">
        <div>
          <div style="font-size:0.75rem;font-weight:600;color:var(--primary);margin-bottom:0.375rem">Masonry Wall (default)</div>
          <div class="copy-wrap"><input class="copy-input" value="${esc(embedCode)}" readonly><button class="copy-btn" type="button">Copy</button></div>
        </div>
        <div>
          <div style="font-size:0.75rem;font-weight:600;color:var(--primary);margin-bottom:0.375rem">Carousel Slider</div>
          <div class="copy-wrap"><input class="copy-input" value="${esc(`<iframe src="${baseUrl}/embed/${space.slug}?type=carousel" style="border:none;width:100%;height:400px" loading="lazy"></iframe>`)}" readonly><button class="copy-btn" type="button">Copy</button></div>
        </div>
        <div>
          <div style="font-size:0.75rem;font-weight:600;color:var(--primary);margin-bottom:0.375rem">Marquee Ticker</div>
          <div class="copy-wrap"><input class="copy-input" value="${esc(`<iframe src="${baseUrl}/embed/${space.slug}?type=marquee" style="border:none;width:100%;height:200px" loading="lazy"></iframe>`)}" readonly><button class="copy-btn" type="button">Copy</button></div>
        </div>
        <div>
          <div style="font-size:0.75rem;font-weight:600;color:var(--primary);margin-bottom:0.375rem">Hero Quote</div>
          <div class="copy-wrap"><input class="copy-input" value="${esc(`<iframe src="${baseUrl}/embed/${space.slug}?type=hero" style="border:none;width:100%;height:350px" loading="lazy"></iframe>`)}" readonly><button class="copy-btn" type="button">Copy</button></div>
        </div>
        <div>
          <div style="font-size:0.75rem;font-weight:600;color:var(--primary);margin-bottom:0.375rem">Rating Badge</div>
          <div class="copy-wrap"><input class="copy-input" value="${esc(`<iframe src="${baseUrl}/embed/${space.slug}?type=badge" style="border:none;width:250px;height:120px" loading="lazy"></iframe>`)}" readonly><button class="copy-btn" type="button">Copy</button></div>
        </div>
        <div>
          <div style="font-size:0.75rem;font-weight:600;color:var(--primary);margin-bottom:0.375rem">FOMO Popup (JavaScript)</div>
          <div class="copy-wrap"><input class="copy-input" value="${esc(`<script src="${baseUrl}/widget.js?slug=${space.slug}" defer></script>`)}" readonly><button class="copy-btn" type="button">Copy</button></div>
        </div>
      </div>
      <p style="font-size:0.8125rem;color:var(--text-4);margin-top:0.75rem">Add <code style="background:#F3F4F6;padding:0.1rem 0.3rem;border-radius:3px;font-size:0.75rem">&amp;theme=dark</code> to any URL for dark mode.</p>
    </details>

    <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:0.75rem;margin-bottom:1.5rem">
      <div class="filter-tabs" style="margin-bottom:0">
        <a href="/manage/${esc(space.slug)}?key=${esc(key)}" class="filter-tab${!filter ? ' active' : ''}">All (${counts.total})</a>
        <a href="/manage/${esc(space.slug)}?key=${esc(key)}&filter=pending" class="filter-tab${filter === 'pending' ? ' active' : ''}">Pending (${counts.pending})</a>
        <a href="/manage/${esc(space.slug)}?key=${esc(key)}&filter=approved" class="filter-tab${filter === 'approved' ? ' active' : ''}">Approved (${counts.approved})</a>
        <a href="/manage/${esc(space.slug)}?key=${esc(key)}&filter=rejected" class="filter-tab${filter === 'rejected' ? ' active' : ''}">Rejected (${counts.rejected})</a>
      </div>
      <div style="display:flex;gap:0.375rem;flex-wrap:wrap">
        ${counts.pending > 0 ? `<form method="POST" action="/manage/${esc(space.slug)}/bulk?key=${esc(key)}&action=approve_all" style="display:inline"><button class="btn btn-success btn-sm" type="submit" onclick="return confirm('Approve all ${counts.pending} pending?')">Approve All</button></form>` : ''}
        <a href="/manage/${esc(space.slug)}/export?key=${esc(key)}&format=csv" class="btn btn-secondary btn-sm">Export CSV</a>
        <a href="/manage/${esc(space.slug)}/import?key=${esc(key)}" class="btn btn-secondary btn-sm">Import</a>
      </div>
    </div>

    ${testimonials.length === 0
      ? `<div style="text-align:center;padding:3rem;color:var(--text-4)">
          <p style="font-size:1.125rem;margin-bottom:0.5rem">No testimonials${filter ? ` with status "${filter}"` : " yet"}</p>
          <p>Share your <a href="${esc(collectUrl)}" target="_blank">collection link</a> to start gathering testimonials</p>
        </div>`
      : testimonials.map(t => {
        const authorLine = [t.author_role, t.author_company].filter(Boolean).join(" @ ");
        const actionBase = `/manage/${esc(space.slug)}/action/${t.id}?key=${esc(key)}&redirect=${encodeURIComponent(`/manage/${space.slug}?key=${key}${filter ? '&filter=' + filter : ''}`)}`;
        return `<div class="t-item">
          <div class="t-header">
            <div style="display:flex;align-items:center;gap:0.75rem">
              ${avatar(t.author_name, t.author_avatar_url, 36)}
              <div>
                <div style="font-weight:600;font-size:0.875rem">${esc(t.author_name)}</div>
                ${authorLine ? `<div style="font-size:0.8125rem;color:var(--text-4)">${esc(authorLine)}</div>` : ""}
              </div>
            </div>
            <div style="display:flex;align-items:center;gap:0.75rem">
              <span class="badge badge-${t.status}">${t.status}</span>
              ${t.starred ? '<span style="color:#F59E0B;font-size:1rem" title="Starred">\u2605</span>' : ""}
              <span style="font-size:0.75rem;color:var(--text-4)">${timeAgo(t.created_at)}</span>
            </div>
          </div>
          <div style="margin-bottom:0.75rem">${stars(t.rating, 14)}</div>
          <p style="color:var(--text-2);font-size:0.9375rem;line-height:1.7;margin-bottom:0.75rem">&ldquo;${esc(t.text)}&rdquo;</p>
          <div class="t-actions">
            ${t.status !== 'approved' ? `<form method="POST" action="${actionBase}&action=approve"><button class="btn btn-success btn-sm" type="submit">Approve</button></form>` : ''}
            ${t.status !== 'rejected' ? `<form method="POST" action="${actionBase}&action=reject"><button class="btn btn-secondary btn-sm" type="submit">Reject</button></form>` : ''}
            <form method="POST" action="${actionBase}&action=star"><button class="btn btn-ghost btn-sm" type="submit">${t.starred ? 'Unstar' : '\u2606 Star'}</button></form>
            <form method="POST" action="${actionBase}&action=delete" onsubmit="return confirm('Delete this testimonial?')"><button class="btn btn-ghost btn-sm" style="color:var(--danger)" type="submit">Delete</button></form>
          </div>
        </div>`;
      }).join("")
    }
  </div>
  `);
}

// ======================== SETTINGS ========================

export function settingsPage(space: Space, key: string, success?: string, error?: string): string {
  const fonts = ["Inter", "DM Sans", "Plus Jakarta Sans", "Outfit", "Poppins", "Nunito", "Lato", "Open Sans", "Roboto"];
  return appLayout(`Settings - ${space.name}`, `
  <div class="container" style="max-width:620px;padding-top:2rem;padding-bottom:4rem">
    <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:1.5rem">
      <h1 style="font-size:1.5rem;font-weight:800;letter-spacing:-0.02em">Settings</h1>
      <a href="/manage/${esc(space.slug)}?key=${esc(key)}" class="btn btn-secondary btn-sm">&larr; Back</a>
    </div>

    ${success ? `<div class="alert alert-success">${esc(success)}</div>` : ""}
    ${error ? `<div class="alert alert-error">${esc(error)}</div>` : ""}

    <form method="POST" action="/manage/${esc(space.slug)}/settings?key=${esc(key)}">
      <div class="card" style="margin-bottom:1.25rem">
        <h3 style="font-size:0.9375rem;font-weight:700;margin-bottom:1rem">General</h3>
        <div class="form-group">
          <label class="form-label">Space Name</label>
          <input type="text" name="name" class="form-input" value="${esc(space.name)}" required>
        </div>
        <div class="form-group">
          <label class="form-label">Description</label>
          <input type="text" name="description" class="form-input" value="${esc(space.description || "")}">
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:0.75rem">
          <div class="form-group">
            <label class="form-label">Website URL</label>
            <input type="url" name="website_url" class="form-input" value="${esc(space.website_url || "")}">
          </div>
          <div class="form-group">
            <label class="form-label">Logo URL</label>
            <input type="url" name="logo_url" class="form-input" value="${esc(space.logo_url || "")}">
          </div>
        </div>
      </div>

      <div class="card" style="margin-bottom:1.25rem">
        <h3 style="font-size:0.9375rem;font-weight:700;margin-bottom:1rem">Branding</h3>
        <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:0.75rem">
          <div class="form-group">
            <label class="form-label">Theme</label>
            <select name="theme" class="form-input" style="appearance:auto;cursor:pointer">
              <option value="light"${space.theme === 'light' ? ' selected' : ''}>Light</option>
              <option value="dark"${space.theme === 'dark' ? ' selected' : ''}>Dark</option>
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">Accent Color</label>
            <input type="color" name="accent_color" value="${esc(space.accent_color || '#7C3AED')}" style="width:100%;height:38px;border:1.5px solid var(--border);border-radius:var(--radius-sm);padding:4px;cursor:pointer;background:var(--surface)">
          </div>
          <div class="form-group">
            <label class="form-label">Font</label>
            <select name="font" class="form-input" style="appearance:auto;cursor:pointer">
              ${fonts.map(f => `<option value="${f}"${space.font === f ? ' selected' : ''}>${f}</option>`).join('')}
            </select>
          </div>
        </div>
        <div class="form-group">
          <label class="form-label">Custom CSS</label>
          <textarea name="custom_css" class="form-textarea" style="font-family:monospace;font-size:0.8125rem;min-height:80px" placeholder=".wall-card { border-radius: 20px; }">${esc(space.custom_css || "")}</textarea>
          <p class="form-hint">Advanced: inject custom CSS into your wall and embeds</p>
        </div>
        <div class="form-group" style="margin-bottom:0">
          <label style="display:flex;align-items:center;gap:0.5rem;cursor:pointer;font-size:0.875rem">
            <input type="checkbox" name="show_branding" value="1"${space.show_branding ? ' checked' : ''} style="width:16px;height:16px;accent-color:var(--primary)">
            Show "Powered by TestiWall" branding
          </label>
        </div>
      </div>

      <div class="card" style="margin-bottom:1.25rem">
        <h3 style="font-size:0.9375rem;font-weight:700;margin-bottom:1rem">Notifications</h3>
        <div class="form-group">
          <label class="form-label">Webhook URL</label>
          <input type="url" name="webhook_url" class="form-input" value="${esc(space.webhook_url || "")}" placeholder="https://hooks.slack.com/...">
          <p class="form-hint">Receive a POST request when new testimonials are submitted</p>
        </div>
        <div class="form-group" style="margin-bottom:0">
          <label style="display:flex;align-items:center;gap:0.5rem;cursor:pointer;font-size:0.875rem">
            <input type="checkbox" name="notify_email" value="1"${space.notify_email ? ' checked' : ''} style="width:16px;height:16px;accent-color:var(--primary)">
            Send email notifications for new testimonials
          </label>
        </div>
      </div>

      <div class="card" style="margin-bottom:1.25rem">
        <h3 style="font-size:0.9375rem;font-weight:700;margin-bottom:1rem">Collection Form</h3>
        <div class="form-group" style="margin-bottom:0">
          <label class="form-label">Custom Questions (one per line)</label>
          <textarea name="custom_questions" class="form-textarea" style="min-height:80px" placeholder="How did you hear about us?\nWhat problem does our product solve for you?">${esc((function() { try { return JSON.parse(space.custom_questions || '[]').join('\\n'); } catch { return ''; } })())}</textarea>
          <p class="form-hint">These will appear as optional text fields on your collection form</p>
        </div>
      </div>

      <div class="card" style="margin-bottom:1.25rem">
        <h3 style="font-size:0.9375rem;font-weight:700;margin-bottom:1rem">Gallery</h3>
        <div class="form-group" style="margin-bottom:0">
          <label style="display:flex;align-items:center;gap:0.5rem;cursor:pointer;font-size:0.875rem">
            <input type="checkbox" name="gallery_listed" value="1"${space.gallery_listed ? ' checked' : ''} style="width:16px;height:16px;accent-color:var(--primary)">
            List my wall in the public TestiWall gallery
          </label>
          <p class="form-hint" style="margin-left:24px">Your wall will appear on our <a href="/gallery">gallery page</a> for discovery</p>
        </div>
      </div>

      <button type="submit" class="btn btn-primary btn-lg" style="width:100%">Save All Settings</button>
    </form>
  </div>
  `);
}

// ======================== GALLERY ========================

export function galleryPage(spaces: any[]): string {
  return landingLayout("Gallery - TestiWall", `
  <div class="container" style="padding-top:3rem;padding-bottom:4rem">
    <h1 style="font-size:1.75rem;font-weight:800;text-align:center;margin-bottom:0.5rem;letter-spacing:-0.02em">Wall of Love Gallery</h1>
    <p style="text-align:center;color:var(--text-3);margin-bottom:2.5rem">Discover how companies showcase customer testimonials</p>
    ${spaces.length > 0 ? `
    <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:1.25rem">
      ${spaces.map((s: any) => `
        <a href="/wall/${esc(s.slug)}" class="card" style="text-decoration:none;color:inherit;transition:all .2s;display:block" onmouseover="this.style.borderColor='var(--primary)';this.style.transform='translateY(-3px)'" onmouseout="this.style.borderColor='';this.style.transform=''">
          <div style="display:flex;align-items:center;gap:0.75rem;margin-bottom:0.75rem">
            ${s.logo_url ? `<img src="${esc(s.logo_url)}" style="height:32px;border-radius:6px">` : `<div style="width:32px;height:32px;border-radius:6px;background:var(--primary);display:flex;align-items:center;justify-content:center;color:#fff;font-weight:700;font-size:14px">${esc(s.name[0])}</div>`}
            <div>
              <div style="font-weight:700;font-size:0.9375rem">${esc(s.name)}</div>
              ${s.description ? `<div style="font-size:0.8125rem;color:var(--text-4)">${esc(s.description)}</div>` : ''}
            </div>
          </div>
          <div style="font-size:0.8125rem;color:var(--text-3)">${s.testimonial_count} testimonial${s.testimonial_count !== 1 ? 's' : ''}</div>
        </a>
      `).join('')}
    </div>
    ` : `<div style="text-align:center;padding:4rem;color:var(--text-4)"><p>No public walls yet. <a href="/new">Create yours</a> and list it in the gallery!</p></div>`}
  </div>
  `, "Browse beautiful testimonial walls built with TestiWall");
}

// ======================== SOCIAL IMPORT ========================

export function importPage(space: Space, key: string, result?: { success?: string; error?: string; prefill?: any }): string {
  return appLayout(`Import - ${space.name}`, `
  <div class="container" style="max-width:560px;padding-top:2rem;padding-bottom:4rem">
    <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:1.5rem">
      <h1 style="font-size:1.5rem;font-weight:800;letter-spacing:-0.02em">Import Testimonial</h1>
      <a href="/manage/${esc(space.slug)}?key=${esc(key)}" class="btn btn-secondary btn-sm">&larr; Back</a>
    </div>

    ${result?.success ? `<div class="alert alert-success">${esc(result.success)}</div>` : ''}
    ${result?.error ? `<div class="alert alert-error">${esc(result.error)}</div>` : ''}

    <div class="card" style="margin-bottom:1.5rem">
      <h3 style="font-size:0.9375rem;font-weight:700;margin-bottom:0.75rem">Import from URL</h3>
      <p style="font-size:0.875rem;color:var(--text-3);margin-bottom:1rem">Paste a Twitter/X post URL to auto-extract the testimonial</p>
      <form method="POST" action="/manage/${esc(space.slug)}/import?key=${esc(key)}&step=extract" style="display:flex;gap:0.5rem">
        <input type="url" name="url" class="form-input" placeholder="https://x.com/user/status/..." required style="flex:1">
        <button type="submit" class="btn btn-primary">Extract</button>
      </form>
    </div>

    ${result?.prefill ? `
    <form method="POST" action="/manage/${esc(space.slug)}/import?key=${esc(key)}&step=save" class="card">
      <h3 style="font-size:0.9375rem;font-weight:700;margin-bottom:1rem">Review & Save</h3>
      <input type="hidden" name="source" value="${esc(result.prefill.source || 'web')}">
      <input type="hidden" name="source_url" value="${esc(result.prefill.source_url || '')}">
      <div class="form-group">
        <label class="form-label">Author Name</label>
        <input type="text" name="author_name" class="form-input" value="${esc(result.prefill.author_name || '')}" required>
      </div>
      <div class="form-group">
        <label class="form-label">Testimonial Text</label>
        <textarea name="text" class="form-textarea" required>${esc(result.prefill.text || '')}</textarea>
      </div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:0.75rem">
        <div class="form-group">
          <label class="form-label">Role</label>
          <input type="text" name="author_role" class="form-input" value="${esc(result.prefill.author_role || '')}">
        </div>
        <div class="form-group">
          <label class="form-label">Rating</label>
          <select name="rating" class="form-input" style="appearance:auto">${[5,4,3,2,1].map(r => `<option value="${r}">${r} star${r>1?'s':''}</option>`).join('')}</select>
        </div>
      </div>
      <div class="form-group">
        <label class="form-label">Avatar URL</label>
        <input type="url" name="author_avatar_url" class="form-input" value="${esc(result.prefill.author_avatar_url || '')}">
      </div>
      <button type="submit" class="btn btn-primary" style="width:100%">Save & Approve</button>
    </form>
    ` : ''}

    <div class="card" style="margin-top:1.5rem">
      <h3 style="font-size:0.9375rem;font-weight:700;margin-bottom:0.75rem">Manual Import</h3>
      <p style="font-size:0.875rem;color:var(--text-3);margin-bottom:1rem">Add a testimonial manually on behalf of a customer</p>
      <form method="POST" action="/manage/${esc(space.slug)}/import?key=${esc(key)}&step=manual">
        <div class="form-group">
          <label class="form-label">Author Name *</label>
          <input type="text" name="author_name" class="form-input" required>
        </div>
        <div class="form-group">
          <label class="form-label">Testimonial Text *</label>
          <textarea name="text" class="form-textarea" required></textarea>
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:0.75rem">
          <div class="form-group"><label class="form-label">Role</label><input type="text" name="author_role" class="form-input"></div>
          <div class="form-group"><label class="form-label">Company</label><input type="text" name="author_company" class="form-input"></div>
          <div class="form-group"><label class="form-label">Rating</label><select name="rating" class="form-input" style="appearance:auto">${[5,4,3,2,1].map(r => `<option value="${r}">${r}</option>`).join('')}</select></div>
        </div>
        <div class="form-group">
          <label class="form-label">Video URL (YouTube, Loom, Vimeo)</label>
          <input type="url" name="video_url" class="form-input" placeholder="https://youtube.com/watch?v=...">
        </div>
        <button type="submit" class="btn btn-primary" style="width:100%">Import & Approve</button>
      </form>
    </div>
  </div>
  `);
}

// ======================== 404 ========================

export function notFoundPage(): string {
  return landingLayout("Not Found - TestiWall", `
  <div style="text-align:center;padding:6rem 2rem">
    <div style="font-size:4rem;opacity:0.2;font-weight:900;margin-bottom:0.5rem">404</div>
    <h2 style="font-size:1.25rem;font-weight:700;margin-bottom:0.5rem">Page not found</h2>
    <p style="color:var(--text-3);margin-bottom:1.5rem">The page you're looking for doesn't exist.</p>
    <a href="/" class="btn btn-primary">Back to Home</a>
  </div>
  `);
}
