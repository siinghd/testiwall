import type { Space, Testimonial } from "./db";

// ======================== HELPER UTILITIES ========================

function esc(s: string | null | undefined): string {
  if (!s) return "";
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function starSvg(filled: boolean, size = 16): string {
  const color = filled ? "#F59E0B" : "#D1D5DB";
  return `<svg width="${size}" height="${size}" viewBox="0 0 20 20" fill="${color}" xmlns="http://www.w3.org/2000/svg"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/></svg>`;
}

function starsHtml(rating: number, size = 16): string {
  return Array.from({ length: 5 }, (_, i) => starSvg(i < rating, size)).join("");
}

function avatarHtml(name: string, url?: string | null, size = 44): string {
  if (url) {
    return `<img src="${esc(url)}" alt="${esc(name)}" style="width:${size}px;height:${size}px;border-radius:50%;object-fit:cover;flex-shrink:0" loading="lazy">`;
  }
  const initials = name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
  const colors = [
    "#F87171", "#FB923C", "#FBBF24", "#34D399", "#60A5FA",
    "#A78BFA", "#F472B6", "#38BDF8", "#4ADE80",
  ];
  let h = 0;
  for (let i = 0; i < name.length; i++) h = name.charCodeAt(i) + ((h << 5) - h);
  const bg = colors[Math.abs(h) % colors.length];
  return `<div style="width:${size}px;height:${size}px;border-radius:50%;background:${bg};display:flex;align-items:center;justify-content:center;color:#fff;font-weight:700;font-size:${Math.round(size * 0.38)}px;flex-shrink:0;letter-spacing:-0.01em">${initials}</div>`;
}

function timeAgo(dateStr: string): string {
  const d = new Date(dateStr + "Z");
  const now = Date.now();
  const diff = Math.floor((now - d.getTime()) / 1000);
  if (diff < 60) return "just now";
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  if (diff < 2592000) return `${Math.floor(diff / 86400)}d ago`;
  if (diff < 31536000) return `${Math.floor(diff / 2592000)}mo ago`;
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

function resolveTheme(space: Space, options?: any): string {
  if (options?.theme) return options.theme;
  return space.theme || "light";
}

function accentColor(space: Space, options?: any): string {
  return options?.accent_color || space.accent_color || "#7C3AED";
}

function brandingHtml(space: Space, theme: string): string {
  if (!space.show_branding) return "";
  const color = theme === "dark" ? "#64748B" : "#9CA3AF";
  const hoverColor = theme === "dark" ? "#94A3B8" : "#6B7280";
  return `<div style="text-align:center;padding:14px 0 4px;font-size:11px;color:${color};font-family:'Inter',sans-serif;letter-spacing:0.01em">Powered by <a href="/" target="_blank" rel="noopener" style="color:${hoverColor};font-weight:500;text-decoration:none;transition:opacity 0.2s" onmouseover="this.style.opacity='0.7'" onmouseout="this.style.opacity='1'">TestiWall</a></div>`;
}

// ======================== SHARED CSS FOUNDATION ========================

function fontLink(): string {
  return `<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet">`;
}

function themeVars(theme: string, accent: string): string {
  if (theme === "dark") {
    return `
      --tw-bg: #0F172A;
      --tw-surface: #1E293B;
      --tw-surface-hover: #283548;
      --tw-border: #334155;
      --tw-border-hover: #475569;
      --tw-text: #F1F5F9;
      --tw-text-2: #CBD5E1;
      --tw-text-3: #94A3B8;
      --tw-text-4: #64748B;
      --tw-quote-deco: rgba(241,245,249,0.05);
      --tw-shadow: 0 1px 3px rgba(0,0,0,0.3), 0 1px 2px rgba(0,0,0,0.2);
      --tw-shadow-md: 0 4px 6px -1px rgba(0,0,0,0.3), 0 2px 4px -2px rgba(0,0,0,0.2);
      --tw-shadow-lg: 0 10px 25px -3px rgba(0,0,0,0.4), 0 4px 6px -4px rgba(0,0,0,0.3);
      --tw-accent: ${accent};
      --tw-accent-muted: ${accent}33;
      --tw-star: #F59E0B;
      --tw-star-empty: #475569;
    `;
  }
  return `
    --tw-bg: #FAFAF9;
    --tw-surface: #FFFFFF;
    --tw-surface-hover: #F9FAFB;
    --tw-border: #E5E7EB;
    --tw-border-hover: #D1D5DB;
    --tw-text: #111827;
    --tw-text-2: #4B5563;
    --tw-text-3: #6B7280;
    --tw-text-4: #9CA3AF;
    --tw-quote-deco: rgba(0,0,0,0.04);
    --tw-shadow: 0 1px 3px rgba(0,0,0,0.06), 0 1px 2px rgba(0,0,0,0.04);
    --tw-shadow-md: 0 4px 6px -1px rgba(0,0,0,0.07), 0 2px 4px -2px rgba(0,0,0,0.05);
    --tw-shadow-lg: 0 10px 25px -3px rgba(0,0,0,0.08), 0 4px 6px -4px rgba(0,0,0,0.05);
    --tw-accent: ${accent};
    --tw-accent-muted: ${accent}15;
    --tw-star: #F59E0B;
    --tw-star-empty: #D1D5DB;
  `;
}

function baseReset(): string {
  return `*, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
    html, body { font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; -webkit-font-smoothing: antialiased; -moz-osx-font-smoothing: grayscale; line-height: 1.6; }`;
}

function emptyState(space: Space, theme: string, accent: string, message: string): string {
  return `<!DOCTYPE html>
<html lang="en"><head>
<meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1.0">
${fontLink()}
<style>
  ${baseReset()}
  :root { ${themeVars(theme, accent)} }
  body { background: transparent; }
  .tw-empty {
    display: flex; align-items: center; justify-content: center;
    min-height: 120px; padding: 32px;
    font-size: 0.9375rem; color: var(--tw-text-4); text-align: center;
  }
</style>
</head><body><div class="tw-empty">${esc(message)}</div></body></html>`;
}

// ======================== 1. CAROUSEL EMBED ========================

export function carouselEmbed(space: Space, testimonials: Testimonial[], options?: any): string {
  const theme = resolveTheme(space, options);
  const accent = accentColor(space, options);

  if (testimonials.length === 0) {
    return emptyState(space, theme, accent, "No testimonials yet");
  }

  const cards = testimonials
    .map(
      (t, i) => `
      <div class="tw-slide" data-index="${i}">
        <div class="tw-card">
          <div class="tw-quote-mark">\u201C</div>
          <div class="tw-stars">${starsHtml(t.rating, 18)}</div>
          <p class="tw-text">${esc(t.text)}</p>
          <div class="tw-divider"></div>
          <div class="tw-author">
            ${avatarHtml(t.author_name, t.author_avatar_url, 44)}
            <div class="tw-author-info">
              <div class="tw-author-name">${esc(t.author_name)}</div>
              ${t.author_role || t.author_company ? `<div class="tw-author-role">${esc(t.author_role || "")}${t.author_role && t.author_company ? ", " : ""}${esc(t.author_company || "")}</div>` : ""}
            </div>
          </div>
        </div>
      </div>`
    )
    .join("");

  const dots = testimonials
    .map(
      (_, i) =>
        `<button class="tw-dot${i === 0 ? " active" : ""}" data-index="${i}" aria-label="Go to slide ${i + 1}"></button>`
    )
    .join("");

  return `<!DOCTYPE html>
<html lang="en"><head>
<meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1.0">
${fontLink()}
<style>
  ${baseReset()}
  :root { ${themeVars(theme, accent)} }
  body { background: transparent; padding: 0; overflow: hidden; }

  .tw-carousel {
    position: relative;
    width: 100%;
    max-width: 680px;
    margin: 0 auto;
    padding: 16px 0 44px;
  }

  .tw-track-wrapper {
    overflow: hidden;
    border-radius: 16px;
    padding: 4px;
  }

  .tw-track {
    display: flex;
    transition: transform 0.5s cubic-bezier(0.25, 0.46, 0.45, 0.94);
    will-change: transform;
  }

  .tw-slide {
    flex: 0 0 100%;
    min-width: 0;
  }

  .tw-card {
    background: var(--tw-surface);
    border: 1px solid var(--tw-border);
    border-radius: 16px;
    padding: 32px 28px 28px;
    box-shadow: var(--tw-shadow);
    position: relative;
    overflow: hidden;
    transition: box-shadow 0.3s ease, border-color 0.3s ease;
  }

  .tw-card:hover {
    box-shadow: var(--tw-shadow-md);
    border-color: var(--tw-border-hover);
  }

  .tw-quote-mark {
    position: absolute;
    top: -4px;
    right: 24px;
    font-size: 6rem;
    line-height: 1;
    color: var(--tw-quote-deco);
    font-family: Georgia, 'Times New Roman', serif;
    pointer-events: none;
    user-select: none;
    z-index: 0;
  }

  .tw-stars {
    display: flex;
    align-items: center;
    gap: 2px;
    margin-bottom: 16px;
    position: relative;
    z-index: 1;
  }

  .tw-text {
    font-size: 1.0625rem;
    line-height: 1.75;
    color: var(--tw-text-2);
    margin-bottom: 20px;
    position: relative;
    z-index: 1;
    word-wrap: break-word;
  }

  .tw-divider {
    height: 1px;
    background: var(--tw-border);
    margin-bottom: 20px;
    opacity: 0.7;
  }

  .tw-author {
    display: flex;
    align-items: center;
    gap: 12px;
    position: relative;
    z-index: 1;
  }

  .tw-author-name {
    font-weight: 700;
    font-size: 0.9375rem;
    color: var(--tw-text);
    letter-spacing: -0.01em;
  }

  .tw-author-role {
    font-size: 0.8125rem;
    color: var(--tw-text-4);
    margin-top: 1px;
  }

  /* Navigation arrows */
  .tw-arrow {
    position: absolute;
    top: 50%;
    transform: translateY(calc(-50% - 20px));
    width: 40px;
    height: 40px;
    border-radius: 50%;
    border: 1px solid var(--tw-border);
    background: var(--tw-surface);
    box-shadow: var(--tw-shadow-md);
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 10;
    transition: all 0.25s ease;
    color: var(--tw-text-3);
    opacity: 0;
    pointer-events: none;
  }

  .tw-carousel:hover .tw-arrow,
  .tw-carousel:focus-within .tw-arrow {
    opacity: 1;
    pointer-events: auto;
  }

  .tw-arrow:hover {
    background: var(--tw-text);
    color: var(--tw-surface);
    border-color: var(--tw-text);
    box-shadow: var(--tw-shadow-lg);
    transform: translateY(calc(-50% - 20px)) scale(1.08);
  }

  .tw-arrow:active {
    transform: translateY(calc(-50% - 20px)) scale(0.95);
  }

  .tw-arrow-left { left: -8px; }
  .tw-arrow-right { right: -8px; }

  .tw-arrow svg {
    width: 18px;
    height: 18px;
    fill: none;
    stroke: currentColor;
    stroke-width: 2.5;
    stroke-linecap: round;
    stroke-linejoin: round;
  }

  /* Dots */
  .tw-dots {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    margin-top: 20px;
  }

  .tw-dot {
    width: 8px;
    height: 8px;
    border-radius: 50%;
    border: none;
    background: var(--tw-border);
    cursor: pointer;
    transition: all 0.3s ease;
    padding: 0;
  }

  .tw-dot:hover {
    background: var(--tw-text-4);
    transform: scale(1.2);
  }

  .tw-dot.active {
    background: var(--tw-accent);
    width: 24px;
    border-radius: 4px;
  }

  .tw-track-wrapper { touch-action: pan-y; }

  @media (max-width: 480px) {
    .tw-card { padding: 24px 20px 22px; }
    .tw-text { font-size: 0.9375rem; }
    .tw-arrow { width: 34px; height: 34px; }
    .tw-arrow-left { left: -4px; }
    .tw-arrow-right { right: -4px; }
    .tw-quote-mark { font-size: 4.5rem; right: 16px; }
  }
</style>
</head>
<body>
<div class="tw-carousel" id="twCarousel">
  <div class="tw-track-wrapper">
    <div class="tw-track" id="twTrack">
      ${cards}
    </div>
  </div>

  ${
    testimonials.length > 1
      ? `
  <button class="tw-arrow tw-arrow-left" id="twPrev" aria-label="Previous testimonial">
    <svg viewBox="0 0 24 24"><polyline points="15 18 9 12 15 6"/></svg>
  </button>
  <button class="tw-arrow tw-arrow-right" id="twNext" aria-label="Next testimonial">
    <svg viewBox="0 0 24 24"><polyline points="9 6 15 12 9 18"/></svg>
  </button>
  <div class="tw-dots" id="twDots">${dots}</div>
  `
      : ""
  }
</div>
${brandingHtml(space, theme)}

<script>
(function() {
  var total = ${testimonials.length};
  if (total <= 1) return;

  var current = 0;
  var track = document.getElementById('twTrack');
  var dots = document.querySelectorAll('.tw-dot');
  var carousel = document.getElementById('twCarousel');
  var autoTimer = null;
  var touchStartX = 0;
  var touchDelta = 0;
  var isDragging = false;

  function goTo(index) {
    current = ((index % total) + total) % total;
    track.style.transform = 'translateX(-' + (current * 100) + '%)';
    for (var i = 0; i < dots.length; i++) {
      if (i === current) dots[i].classList.add('active');
      else dots[i].classList.remove('active');
    }
  }

  function next() { goTo(current + 1); }
  function prev() { goTo(current - 1); }

  document.getElementById('twNext').addEventListener('click', next);
  document.getElementById('twPrev').addEventListener('click', prev);

  for (var d = 0; d < dots.length; d++) {
    dots[d].addEventListener('click', (function(idx) {
      return function() { goTo(idx); };
    })(d));
  }

  function startAuto() {
    stopAuto();
    autoTimer = setInterval(next, 5000);
  }

  function stopAuto() {
    if (autoTimer) { clearInterval(autoTimer); autoTimer = null; }
  }

  carousel.addEventListener('mouseenter', stopAuto);
  carousel.addEventListener('mouseleave', startAuto);

  /* Touch swipe */
  var wrapper = track.parentElement;

  wrapper.addEventListener('touchstart', function(e) {
    touchStartX = e.touches[0].clientX;
    touchDelta = 0;
    isDragging = true;
    stopAuto();
    track.style.transition = 'none';
  }, { passive: true });

  wrapper.addEventListener('touchmove', function(e) {
    if (!isDragging) return;
    touchDelta = e.touches[0].clientX - touchStartX;
    var pct = -(current * 100) + (touchDelta / wrapper.offsetWidth * 100);
    track.style.transform = 'translateX(' + pct + '%)';
  }, { passive: true });

  wrapper.addEventListener('touchend', function() {
    if (!isDragging) return;
    isDragging = false;
    track.style.transition = '';
    var threshold = wrapper.offsetWidth * 0.2;
    if (touchDelta < -threshold) next();
    else if (touchDelta > threshold) prev();
    else goTo(current);
    startAuto();
  });

  /* Keyboard navigation */
  document.addEventListener('keydown', function(e) {
    if (e.key === 'ArrowLeft') prev();
    if (e.key === 'ArrowRight') next();
  });

  startAuto();
})();
</script>
</body></html>`;
}

// ======================== 2. MARQUEE EMBED ========================

export function marqueeEmbed(space: Space, testimonials: Testimonial[], options?: any): string {
  const theme = resolveTheme(space, options);
  const accent = accentColor(space, options);
  const speed = options?.speed || Math.max(25, testimonials.length * 6);

  if (testimonials.length === 0) {
    return emptyState(space, theme, accent, "No testimonials yet");
  }

  function marqueeCard(t: Testimonial): string {
    const shortText = t.text.length > 140 ? t.text.substring(0, 137) + "\u2026" : t.text;
    const roleLine = [t.author_role, t.author_company].filter(Boolean).join(", ");
    return `
    <div class="tw-mq-card">
      <div class="tw-mq-header">
        ${avatarHtml(t.author_name, t.author_avatar_url, 36)}
        <div class="tw-mq-author">
          <div class="tw-mq-name">${esc(t.author_name)}</div>
          ${roleLine ? `<div class="tw-mq-role">${esc(roleLine)}</div>` : ""}
        </div>
        <div class="tw-mq-stars">${starsHtml(t.rating, 13)}</div>
      </div>
      <p class="tw-mq-text">\u201C${esc(shortText)}\u201D</p>
    </div>`;
  }

  const cardsHtml = testimonials.map(marqueeCard).join("");

  return `<!DOCTYPE html>
<html lang="en"><head>
<meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1.0">
${fontLink()}
<style>
  ${baseReset()}
  :root { ${themeVars(theme, accent)} }
  body { background: transparent; padding: 0; overflow: hidden; }

  .tw-marquee-outer {
    position: relative;
    width: 100%;
    overflow: hidden;
    padding: 8px 0;
  }

  /* Fade edges */
  .tw-marquee-outer::before,
  .tw-marquee-outer::after {
    content: '';
    position: absolute;
    top: 0;
    bottom: 0;
    width: 64px;
    z-index: 2;
    pointer-events: none;
  }
  .tw-marquee-outer::before {
    left: 0;
    background: linear-gradient(90deg, var(--tw-bg), transparent);
  }
  .tw-marquee-outer::after {
    right: 0;
    background: linear-gradient(270deg, var(--tw-bg), transparent);
  }

  .tw-marquee-track {
    display: flex;
    gap: 16px;
    width: max-content;
    animation: tw-mq-scroll ${speed}s linear infinite;
  }

  .tw-marquee-outer:hover .tw-marquee-track {
    animation-play-state: paused;
  }

  @keyframes tw-mq-scroll {
    0% { transform: translateX(0); }
    100% { transform: translateX(-50%); }
  }

  .tw-mq-card {
    flex-shrink: 0;
    width: 300px;
    background: var(--tw-surface);
    border: 1px solid var(--tw-border);
    border-radius: 14px;
    padding: 18px 20px;
    box-shadow: var(--tw-shadow);
    transition: box-shadow 0.3s ease, border-color 0.3s ease, transform 0.3s ease;
    cursor: default;
  }

  .tw-mq-card:hover {
    box-shadow: var(--tw-shadow-md);
    border-color: var(--tw-accent);
    transform: translateY(-2px);
  }

  .tw-mq-header {
    display: flex;
    align-items: center;
    gap: 10px;
    margin-bottom: 12px;
  }

  .tw-mq-author {
    flex: 1;
    min-width: 0;
  }

  .tw-mq-name {
    font-weight: 700;
    font-size: 0.8125rem;
    color: var(--tw-text);
    letter-spacing: -0.01em;
    line-height: 1.3;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .tw-mq-role {
    font-size: 0.6875rem;
    color: var(--tw-text-4);
    line-height: 1.3;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .tw-mq-stars {
    display: flex;
    align-items: center;
    gap: 1px;
    flex-shrink: 0;
  }

  .tw-mq-text {
    font-size: 0.8125rem;
    line-height: 1.65;
    color: var(--tw-text-2);
  }

  @media (max-width: 480px) {
    .tw-mq-card { width: 260px; padding: 14px 16px; }
    .tw-marquee-outer::before,
    .tw-marquee-outer::after { width: 40px; }
  }
</style>
</head>
<body>
<div class="tw-marquee-outer">
  <div class="tw-marquee-track">
    ${cardsHtml}${cardsHtml}
  </div>
</div>
${brandingHtml(space, theme)}
</body></html>`;
}

// ======================== 3. HERO EMBED ========================

export function heroEmbed(space: Space, testimonials: Testimonial[], options?: any): string {
  const theme = resolveTheme(space, options);
  const accent = accentColor(space, options);
  const autoRotate = options?.autoRotate !== false && testimonials.length > 1;
  const interval = options?.interval || 8000;

  if (testimonials.length === 0) {
    return emptyState(space, theme, accent, "No testimonials yet");
  }

  const starredIdx = testimonials.findIndex((t) => t.starred);
  const primaryIdx = starredIdx >= 0 ? starredIdx : 0;
  const primary = testimonials[primaryIdx];

  function roleLine(t: Testimonial): string {
    const parts = [t.author_role, t.author_company].filter(Boolean);
    return parts.join(", ");
  }

  const dataForJs = testimonials.map((t) => ({
    text: t.text,
    name: t.author_name,
    role: roleLine(t),
    avatar_url: t.author_avatar_url || "",
    rating: t.rating,
  }));

  return `<!DOCTYPE html>
<html lang="en"><head>
<meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1.0">
${fontLink()}
<style>
  ${baseReset()}
  :root { ${themeVars(theme, accent)} }
  body { background: transparent; padding: 0; overflow: hidden; }

  .tw-hero {
    max-width: 620px;
    margin: 0 auto;
    padding: 40px 24px 28px;
    text-align: center;
  }

  .tw-hero-quote-deco {
    font-size: 5rem;
    line-height: 1;
    color: var(--tw-accent);
    opacity: 0.15;
    font-family: Georgia, 'Times New Roman', serif;
    user-select: none;
    margin-bottom: -12px;
  }

  .tw-hero-stars {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 3px;
    margin-bottom: 20px;
  }

  .tw-hero-text {
    font-size: 1.3125rem;
    line-height: 1.8;
    color: var(--tw-text);
    font-weight: 500;
    letter-spacing: -0.01em;
    margin-bottom: 28px;
    transition: opacity 0.4s ease, transform 0.4s ease;
    word-wrap: break-word;
  }

  .tw-hero-avatar {
    display: flex;
    justify-content: center;
    margin-bottom: 12px;
    transition: opacity 0.4s ease, transform 0.4s ease;
  }

  .tw-hero-avatar img,
  .tw-hero-avatar > div {
    border: 3px solid var(--tw-surface);
    box-shadow: var(--tw-shadow-md);
  }

  .tw-hero-name {
    font-weight: 700;
    font-size: 1rem;
    color: var(--tw-text);
    letter-spacing: -0.01em;
    transition: opacity 0.4s ease;
  }

  .tw-hero-role {
    font-size: 0.875rem;
    color: var(--tw-text-3);
    margin-top: 2px;
    transition: opacity 0.4s ease;
  }

  /* Fade animation class */
  .tw-hero.is-fading .tw-hero-text,
  .tw-hero.is-fading .tw-hero-avatar,
  .tw-hero.is-fading .tw-hero-name,
  .tw-hero.is-fading .tw-hero-role {
    opacity: 0;
    transform: translateY(6px);
  }

  /* Navigation dots */
  .tw-hero-dots {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 7px;
    margin-top: 28px;
  }

  .tw-hero-dot {
    width: 7px;
    height: 7px;
    border-radius: 50%;
    background: var(--tw-border);
    border: none;
    padding: 0;
    cursor: pointer;
    transition: all 0.3s ease;
  }

  .tw-hero-dot:hover { background: var(--tw-text-4); }

  .tw-hero-dot.active {
    background: var(--tw-accent);
    width: 22px;
    border-radius: 4px;
  }

  @media (max-width: 480px) {
    .tw-hero { padding: 28px 16px 20px; }
    .tw-hero-text { font-size: 1.0625rem; line-height: 1.75; }
    .tw-hero-quote-deco { font-size: 3.5rem; }
  }
</style>
</head>
<body>
<div class="tw-hero" id="twHero">
  <div class="tw-hero-quote-deco">\u275D</div>
  <div class="tw-hero-stars" id="twHeroStars">${starsHtml(primary.rating, 22)}</div>
  <p class="tw-hero-text" id="twHeroText">${esc(primary.text)}</p>
  <div class="tw-hero-avatar" id="twHeroAvatar">${avatarHtml(primary.author_name, primary.author_avatar_url, 64)}</div>
  <div class="tw-hero-name" id="twHeroName">${esc(primary.author_name)}</div>
  <div class="tw-hero-role" id="twHeroRole">${esc(roleLine(primary))}</div>
  ${autoRotate ? `<div class="tw-hero-dots" id="twHeroDots">${testimonials.map((_, i) => `<button class="tw-hero-dot${i === primaryIdx ? " active" : ""}" data-i="${i}" aria-label="Testimonial ${i + 1}"></button>`).join("")}</div>` : ""}
</div>
${brandingHtml(space, theme)}

${
  autoRotate
    ? `<script>
(function() {
  var data = ${JSON.stringify(dataForJs)};
  var current = ${primaryIdx};
  var total = data.length;
  var hero = document.getElementById('twHero');
  var textEl = document.getElementById('twHeroText');
  var nameEl = document.getElementById('twHeroName');
  var roleEl = document.getElementById('twHeroRole');
  var starsEl = document.getElementById('twHeroStars');
  var avatarEl = document.getElementById('twHeroAvatar');
  var dots = document.querySelectorAll('.tw-hero-dot');
  var timer = null;

  function makeStar(filled) {
    var c = filled ? '#F59E0B' : 'var(--tw-star-empty)';
    return '<svg width="22" height="22" viewBox="0 0 20 20" fill="' + c + '"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/></svg>';
  }

  function makeAvatar(d) {
    if (d.avatar_url) {
      return '<img src="' + d.avatar_url.replace(/"/g, '&quot;') + '" alt="" style="width:64px;height:64px;border-radius:50%;object-fit:cover;flex-shrink:0;border:3px solid var(--tw-surface);box-shadow:var(--tw-shadow-md)" loading="lazy">';
    }
    var name = d.name;
    var initials = name.split(' ').map(function(n){return n[0]}).join('').toUpperCase().slice(0,2);
    var colors = ['#F87171','#FB923C','#FBBF24','#34D399','#60A5FA','#A78BFA','#F472B6','#38BDF8','#4ADE80'];
    var h = 0;
    for (var i=0;i<name.length;i++) h = name.charCodeAt(i)+((h<<5)-h);
    var bg = colors[Math.abs(h)%colors.length];
    return '<div style="width:64px;height:64px;border-radius:50%;background:'+bg+';display:flex;align-items:center;justify-content:center;color:#fff;font-weight:700;font-size:24px;flex-shrink:0;border:3px solid var(--tw-surface);box-shadow:var(--tw-shadow-md);letter-spacing:-0.01em">'+initials+'</div>';
  }

  function goTo(idx) {
    current = ((idx % total) + total) % total;
    hero.classList.add('is-fading');
    setTimeout(function() {
      var d = data[current];
      textEl.textContent = d.text;
      var s = '';
      for (var i = 0; i < 5; i++) s += makeStar(i < d.rating);
      starsEl.innerHTML = s;
      avatarEl.innerHTML = makeAvatar(d);
      nameEl.textContent = d.name;
      roleEl.textContent = d.role;
      for (var j = 0; j < dots.length; j++) {
        if (j === current) dots[j].classList.add('active');
        else dots[j].classList.remove('active');
      }
      hero.classList.remove('is-fading');
    }, 400);
  }

  function startAuto() { stopAuto(); timer = setInterval(function() { goTo(current + 1); }, ${interval}); }
  function stopAuto() { if (timer) { clearInterval(timer); timer = null; } }

  hero.addEventListener('mouseenter', stopAuto);
  hero.addEventListener('mouseleave', startAuto);

  for (var d = 0; d < dots.length; d++) {
    dots[d].addEventListener('click', (function(idx) {
      return function() { goTo(idx); };
    })(d));
  }

  startAuto();
})();
</script>`
    : ""
}
</body></html>`;
}

// ======================== 4. BADGE EMBED ========================

export function badgeEmbed(space: Space, testimonials: Testimonial[], options?: any): string {
  const theme = resolveTheme(space, options);
  const accent = accentColor(space, options);
  const wallUrl = options?.wallUrl || `/wall/${space.slug}`;

  const count = testimonials.length;
  const avg = count > 0 ? testimonials.reduce((sum, t) => sum + t.rating, 0) / count : 0;
  const avgDisplay = avg > 0 ? avg.toFixed(1) : "0.0";
  const fullStars = Math.round(avg);

  return `<!DOCTYPE html>
<html lang="en"><head>
<meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1.0">
${fontLink()}
<style>
  ${baseReset()}
  :root { ${themeVars(theme, accent)} }
  body { background: transparent; padding: 0; overflow: hidden; display: flex; align-items: center; justify-content: center; min-height: 100px; }

  .tw-badge {
    display: inline-flex;
    flex-direction: column;
    align-items: center;
    gap: 6px;
    background: var(--tw-surface);
    border: 1px solid var(--tw-border);
    border-radius: 14px;
    padding: 16px 28px;
    box-shadow: var(--tw-shadow);
    text-decoration: none;
    color: inherit;
    transition: all 0.25s ease;
    cursor: pointer;
    min-width: 180px;
    max-width: 240px;
    text-align: center;
  }

  .tw-badge:hover {
    box-shadow: var(--tw-shadow-md);
    border-color: var(--tw-accent);
    transform: translateY(-2px);
  }

  .tw-badge:active {
    transform: translateY(0);
  }

  .tw-badge-score {
    font-size: 2rem;
    font-weight: 800;
    color: var(--tw-text);
    letter-spacing: -0.04em;
    line-height: 1.15;
  }

  .tw-badge-stars {
    display: flex;
    align-items: center;
    gap: 2px;
  }

  .tw-badge-label {
    font-size: 0.6875rem;
    font-weight: 500;
    color: var(--tw-text-4);
    letter-spacing: 0.01em;
    line-height: 1.4;
    margin-top: 2px;
  }

  .tw-badge-label strong {
    font-weight: 700;
    color: var(--tw-text-3);
  }
</style>
</head>
<body>
<a class="tw-badge" href="${esc(wallUrl)}" target="_blank" rel="noopener">
  <div class="tw-badge-score">${avgDisplay}</div>
  <div class="tw-badge-stars">${starsHtml(fullStars, 18)}</div>
  <div class="tw-badge-label">Rated <strong>${avgDisplay}/5</strong> from <strong>${count}</strong> review${count !== 1 ? "s" : ""}</div>
</a>
${brandingHtml(space, theme)}
</body></html>`;
}

// ======================== 5. FOMO SCRIPT ========================

export function fomoScript(space: Space, testimonials: Testimonial[], options?: any): string {
  const theme = resolveTheme(space, options);
  const showInterval = options?.interval || 15000;
  const dismissAfter = options?.dismissAfter || 6000;

  if (testimonials.length === 0) return "/* TestiWall FOMO: no testimonials */";

  const isDark = theme === "dark";
  const bg = isDark ? "#1E293B" : "#FFFFFF";
  const borderColor = isDark ? "#334155" : "#E5E7EB";
  const text1 = isDark ? "#F1F5F9" : "#111827";
  const text2 = isDark ? "#CBD5E1" : "#4B5563";
  const text4 = isDark ? "#64748B" : "#9CA3AF";
  const closeBg = isDark ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.04)";
  const shadow = isDark
    ? "0 10px 40px -5px rgba(0,0,0,0.5), 0 4px 10px -4px rgba(0,0,0,0.35)"
    : "0 10px 40px -5px rgba(0,0,0,0.12), 0 4px 10px -4px rgba(0,0,0,0.06)";

  const fomoData = testimonials.map((t) => {
    const shortText = t.text.length > 90 ? t.text.substring(0, 87) + "\u2026" : t.text;
    const starsText = Array.from({ length: t.rating }, () => "\u2605").join("");
    return {
      name: t.author_name,
      avatar_url: t.author_avatar_url || "",
      initials: t.author_name.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2),
      starsText,
      text: shortText,
      ago: timeAgo(t.created_at),
    };
  });

  const fomoColors = testimonials.map((t) => {
    const colors = ["#F87171", "#FB923C", "#FBBF24", "#34D399", "#60A5FA", "#A78BFA", "#F472B6", "#38BDF8", "#4ADE80"];
    let h = 0;
    for (let i = 0; i < t.author_name.length; i++) h = t.author_name.charCodeAt(i) + ((h << 5) - h);
    return colors[Math.abs(h) % colors.length];
  });

  return `(function(){
  if(typeof window==='undefined')return;
  var data=${JSON.stringify(fomoData)};
  var colors=${JSON.stringify(fomoColors)};
  var total=data.length;
  if(!total)return;
  var current=Math.floor(Math.random()*total);
  var popup=null;
  var hideTimer=null;

  /* Load Inter font if not present */
  if(!document.querySelector('link[href*="fonts.googleapis.com/css2?family=Inter"]')){
    var lnk=document.createElement('link');
    lnk.rel='stylesheet';
    lnk.href='https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap';
    document.head.appendChild(lnk);
  }

  /* Inject scoped styles */
  var css=document.createElement('style');
  css.textContent=[
    '#tw-fomo-popup{',
    '  position:fixed;bottom:20px;left:20px;z-index:999999;',
    '  background:${bg};border:1px solid ${borderColor};',
    '  border-radius:14px;padding:16px 42px 16px 16px;',
    '  box-shadow:${shadow};',
    '  max-width:360px;width:calc(100vw - 40px);',
    '  font-family:"Inter",-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;',
    '  -webkit-font-smoothing:antialiased;',
    '  transform:translateY(130%);opacity:0;',
    '  transition:transform 0.5s cubic-bezier(0.22,1,0.36,1),opacity 0.5s cubic-bezier(0.22,1,0.36,1);',
    '}',
    '#tw-fomo-popup.tw-fomo-show{transform:translateY(0);opacity:1}',
    '#tw-fomo-popup .tw-fi{display:flex;align-items:flex-start;gap:12px}',
    '#tw-fomo-popup .tw-fa-img{width:40px;height:40px;border-radius:50%;object-fit:cover;flex-shrink:0}',
    '#tw-fomo-popup .tw-fa-init{width:40px;height:40px;border-radius:50%;display:flex;align-items:center;justify-content:center;color:#fff;font-weight:700;font-size:15px;flex-shrink:0;letter-spacing:-0.01em}',
    '#tw-fomo-popup .tw-fb{flex:1;min-width:0}',
    '#tw-fomo-popup .tw-fh{font-size:13px;font-weight:600;color:${text1};line-height:1.35}',
    '#tw-fomo-popup .tw-fs{color:#F59E0B;font-size:12px;letter-spacing:1px}',
    '#tw-fomo-popup .tw-ft{font-size:12.5px;color:${text2};line-height:1.55;margin-top:5px}',
    '#tw-fomo-popup .tw-fago{font-size:11px;color:${text4};margin-top:5px}',
    '#tw-fomo-popup .tw-fx{',
    '  position:absolute;top:8px;right:8px;width:28px;height:28px;',
    '  border-radius:50%;border:none;background:transparent;',
    '  color:${text4};cursor:pointer;display:flex;align-items:center;',
    '  justify-content:center;font-size:18px;line-height:1;',
    '  transition:background 0.15s,color 0.15s;',
    '}',
    '#tw-fomo-popup .tw-fx:hover{background:${closeBg};color:${text1}}',
    '@media(max-width:480px){',
    '  #tw-fomo-popup{bottom:12px;left:12px;max-width:calc(100vw-24px);border-radius:12px;padding:14px 38px 14px 14px}',
    '}'
  ].join('\\n');
  document.head.appendChild(css);

  function esc(s){
    var d=document.createElement('div');
    d.textContent=s;
    return d.innerHTML;
  }

  function avatar(item,idx){
    if(item.avatar_url){
      return '<img class="tw-fa-img" src="'+esc(item.avatar_url)+'" alt="">';
    }
    return '<div class="tw-fa-init" style="background:'+colors[idx%colors.length]+'">'+esc(item.initials)+'</div>';
  }

  function show(){
    var item=data[current];
    var idx=current;
    current=(current+1)%total;

    if(!popup){
      popup=document.createElement('div');
      popup.id='tw-fomo-popup';
      popup.setAttribute('role','status');
      popup.setAttribute('aria-live','polite');
      document.body.appendChild(popup);
    }

    popup.innerHTML=
      '<div class="tw-fi">'+
        avatar(item,idx)+
        '<div class="tw-fb">'+
          '<div class="tw-fh">'+esc(item.name)+' left a <span class="tw-fs">'+esc(item.starsText)+'</span> review</div>'+
          '<div class="tw-ft">\\u201C'+esc(item.text)+'\\u201D</div>'+
          '<div class="tw-fago">'+esc(item.ago)+'</div>'+
        '</div>'+
      '</div>'+
      '<button class="tw-fx" aria-label="Close">\\u00D7</button>';

    popup.querySelector('.tw-fx').addEventListener('click',hide);

    popup.classList.remove('tw-fomo-show');
    void popup.offsetWidth;
    popup.classList.add('tw-fomo-show');

    if(hideTimer)clearTimeout(hideTimer);
    hideTimer=setTimeout(hide,${dismissAfter});
  }

  function hide(){
    if(hideTimer){clearTimeout(hideTimer);hideTimer=null;}
    if(popup)popup.classList.remove('tw-fomo-show');
  }

  /* Initial delay, then recurring cycle */
  setTimeout(function(){
    show();
    setInterval(show,${showInterval});
  },3000);
})();`;
}
