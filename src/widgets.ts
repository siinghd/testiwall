import type { Space, Testimonial } from "./db";

function esc(s: string | null | undefined): string {
  if (!s) return "";
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}

function starsSvg(rating: number, size = 16): string {
  return Array.from({ length: 5 }, (_, i) =>
    `<svg width="${size}" height="${size}" viewBox="0 0 20 20" fill="${i < rating ? '#F59E0B' : '#D1D5DB'}"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/></svg>`
  ).join("");
}

function avatarHtml(name: string, url?: string | null, size = 44): string {
  if (url) return `<img src="${esc(url)}" alt="" style="width:${size}px;height:${size}px;border-radius:50%;object-fit:cover">`;
  const initials = name.split(" ").map(n => n[0]).join("").toUpperCase().slice(0, 2);
  const colors = ["#F87171","#FB923C","#FBBF24","#34D399","#60A5FA","#A78BFA","#F472B6","#38BDF8"];
  let h = 0; for (let i = 0; i < name.length; i++) h = name.charCodeAt(i) + ((h << 5) - h);
  const bg = colors[Math.abs(h) % colors.length];
  return `<div style="width:${size}px;height:${size}px;border-radius:50%;background:${bg};display:flex;align-items:center;justify-content:center;color:#fff;font-weight:700;font-size:${Math.round(size*.38)}px;flex-shrink:0">${initials}</div>`;
}

function timeAgo(d: string): string {
  const diff = Math.floor((Date.now() - new Date(d + "Z").getTime()) / 1000);
  if (diff < 60) return "just now";
  if (diff < 3600) return `${Math.floor(diff/60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff/3600)}h ago`;
  if (diff < 2592000) return `${Math.floor(diff/86400)}d ago`;
  return new Date(d + "Z").toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

function themeVars(theme: string): string {
  if (theme === "dark") return `--bg:#0F172A;--surface:#1E293B;--text:#F1F5F9;--text2:#CBD5E1;--text3:#94A3B8;--text4:#64748B;--border:#334155;`;
  return `--bg:#FAFAF9;--surface:#FFFFFF;--text:#111827;--text2:#4B5563;--text3:#6B7280;--text4:#9CA3AF;--border:#E5E7EB;`;
}

function head(theme: string): string {
  return `<!DOCTYPE html><html><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1.0">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet">
<style>*,*::before,*::after{box-sizing:border-box;margin:0;padding:0}body{font-family:'Inter',-apple-system,sans-serif;background:var(--bg);color:var(--text);-webkit-font-smoothing:antialiased;${themeVars(theme)}}</style>`;
}

// ======================== CAROUSEL ========================

export function carouselEmbed(space: Space, testimonials: Testimonial[]): string {
  if (!testimonials.length) return `${head(space.theme)}</head><body><p style="text-align:center;padding:2rem;color:var(--text3)">No testimonials yet</p></body></html>`;

  const cards = testimonials.map((t, i) => {
    const line = [t.author_role, t.author_company].filter(Boolean).join(" @ ");
    return `<div class="slide" data-i="${i}">
      <div class="quote-mark">\u201C</div>
      <div class="stars">${starsSvg(t.rating, 18)}</div>
      <p class="text">${esc(t.text)}</p>
      <div class="author">${avatarHtml(t.author_name, t.author_avatar_url, 48)}<div><div class="name">${esc(t.author_name)}</div>${line ? `<div class="role">${esc(line)}</div>` : ''}</div></div>
    </div>`;
  }).join("");

  return `${head(space.theme)}<style>
    body{padding:1rem;overflow:hidden}
    .carousel{position:relative;max-width:640px;margin:0 auto}
    .track{display:flex;transition:transform 0.5s cubic-bezier(.4,0,.2,1);will-change:transform}
    .slide{min-width:100%;padding:2rem;background:var(--surface);border:1px solid var(--border);border-radius:16px;position:relative;overflow:hidden}
    .quote-mark{position:absolute;top:8px;right:20px;font-size:5rem;font-family:Georgia,serif;color:var(--text);opacity:0.05;line-height:1}
    .stars{margin-bottom:1rem}
    .text{font-size:1.0625rem;line-height:1.8;color:var(--text2);margin-bottom:1.5rem;position:relative}
    .author{display:flex;align-items:center;gap:0.875rem;padding-top:1rem;border-top:1px solid var(--border)}
    .name{font-weight:700;font-size:0.9375rem} .role{font-size:0.8125rem;color:var(--text4)}
    .nav-btn{position:absolute;top:50%;transform:translateY(-50%);width:40px;height:40px;border-radius:50%;background:var(--surface);border:1px solid var(--border);cursor:pointer;display:flex;align-items:center;justify-content:center;z-index:2;transition:all .2s;box-shadow:0 2px 8px rgba(0,0,0,0.1)}
    .nav-btn:hover{background:var(--text);color:var(--bg);border-color:var(--text)}
    .nav-btn.prev{left:-8px} .nav-btn.next{right:-8px}
    .dots{display:flex;justify-content:center;gap:6px;margin-top:1rem}
    .dot{width:8px;height:8px;border-radius:50%;background:var(--border);cursor:pointer;transition:all .2s}
    .dot.active{background:#7C3AED;width:24px;border-radius:4px}
  </style></head><body>
  <div class="carousel">
    <div class="track">${cards}</div>
    ${testimonials.length > 1 ? `
    <button class="nav-btn prev" onclick="go(-1)"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M15 18l-6-6 6-6"/></svg></button>
    <button class="nav-btn next" onclick="go(1)"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 18l6-6-6-6"/></svg></button>
    <div class="dots">${testimonials.map((_, i) => `<div class="dot${i === 0 ? ' active' : ''}" onclick="goTo(${i})"></div>`).join('')}</div>
    ` : ''}
  </div>
  <script>
    var idx=0,total=${testimonials.length},track=document.querySelector('.track'),dots=document.querySelectorAll('.dot'),auto;
    function goTo(i){idx=((i%total)+total)%total;track.style.transform='translateX(-'+idx*100+'%)';dots.forEach(function(d,j){d.classList.toggle('active',j===idx)});clearInterval(auto);startAuto()}
    function go(d){goTo(idx+d)}
    function startAuto(){auto=setInterval(function(){go(1)},5000)}
    startAuto();
    var startX;
    track.addEventListener('touchstart',function(e){startX=e.touches[0].clientX});
    track.addEventListener('touchend',function(e){var d=startX-e.changedTouches[0].clientX;if(Math.abs(d)>50)go(d>0?1:-1)});
    document.querySelector('.carousel').addEventListener('mouseenter',function(){clearInterval(auto)});
    document.querySelector('.carousel').addEventListener('mouseleave',startAuto);
  </script></body></html>`;
}

// ======================== MARQUEE ========================

export function marqueeEmbed(space: Space, testimonials: Testimonial[]): string {
  if (!testimonials.length) return `${head(space.theme)}</head><body><p style="text-align:center;padding:2rem;color:var(--text3)">No testimonials yet</p></body></html>`;

  const card = (t: Testimonial) => {
    const line = [t.author_role, t.author_company].filter(Boolean).join(" @ ");
    return `<div class="m-card">
      <div class="m-top">${avatarHtml(t.author_name, t.author_avatar_url, 36)}<div><div class="m-name">${esc(t.author_name)}</div>${line ? `<div class="m-role">${esc(line)}</div>` : ''}</div><div class="m-stars">${starsSvg(t.rating, 14)}</div></div>
      <p class="m-text">&ldquo;${esc(t.text.length > 120 ? t.text.slice(0, 117) + '...' : t.text)}&rdquo;</p>
    </div>`;
  };

  const cards = testimonials.map(card).join("");

  return `${head(space.theme)}<style>
    body{padding:0.75rem 0;overflow:hidden}
    .marquee{overflow:hidden;position:relative}
    .marquee::before,.marquee::after{content:'';position:absolute;top:0;bottom:0;width:60px;z-index:2;pointer-events:none}
    .marquee::before{left:0;background:linear-gradient(90deg,var(--bg),transparent)} .marquee::after{right:0;background:linear-gradient(270deg,var(--bg),transparent)}
    .m-track{display:flex;gap:1rem;animation:scroll ${Math.max(20, testimonials.length * 6)}s linear infinite;width:max-content}
    .marquee:hover .m-track{animation-play-state:paused}
    @keyframes scroll{0%{transform:translateX(0)}100%{transform:translateX(-50%)}}
    .m-card{flex-shrink:0;width:320px;background:var(--surface);border:1px solid var(--border);border-radius:12px;padding:1rem 1.25rem;transition:border-color .2s}
    .m-card:hover{border-color:#7C3AED}
    .m-top{display:flex;align-items:center;gap:0.625rem;margin-bottom:0.625rem}
    .m-name{font-weight:600;font-size:0.8125rem} .m-role{font-size:0.75rem;color:var(--text4)}
    .m-stars{margin-left:auto;flex-shrink:0}
    .m-text{font-size:0.8125rem;color:var(--text2);line-height:1.6}
  </style></head><body>
  <div class="marquee"><div class="m-track">${cards}${cards}</div></div>
  </body></html>`;
}

// ======================== HERO QUOTE ========================

export function heroEmbed(space: Space, testimonials: Testimonial[]): string {
  const t = testimonials.find(t => t.starred) || testimonials[0];
  if (!t) return `${head(space.theme)}</head><body><p style="text-align:center;padding:2rem;color:var(--text3)">No testimonials yet</p></body></html>`;

  const line = [t.author_role, t.author_company].filter(Boolean).join(" @ ");
  const hasMultiple = testimonials.length > 1;

  return `${head(space.theme)}<style>
    body{padding:1.5rem;display:flex;align-items:center;justify-content:center;min-height:calc(100vh - 3rem)}
    .hero-card{max-width:600px;text-align:center;position:relative;animation:fadeIn 0.6s ease}
    @keyframes fadeIn{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:translateY(0)}}
    .hero-quote{font-size:4rem;font-family:Georgia,serif;color:#7C3AED;opacity:0.15;line-height:1;margin-bottom:0.5rem}
    .hero-text{font-size:1.25rem;line-height:1.8;color:var(--text2);margin-bottom:1.5rem;font-style:italic}
    .hero-avatar{margin:0 auto 0.75rem}
    .hero-name{font-weight:700;font-size:1rem;color:var(--text)} .hero-role{font-size:0.875rem;color:var(--text4);margin-top:0.125rem}
    .hero-stars{display:flex;justify-content:center;margin-top:0.75rem}
  </style></head><body>
  <div class="hero-card" id="heroCard">
    <div class="hero-quote">\u201C</div>
    <p class="hero-text" id="heroText">${esc(t.text)}</p>
    <div class="hero-avatar" id="heroAvatar">${avatarHtml(t.author_name, t.author_avatar_url, 64)}</div>
    <div class="hero-name" id="heroName">${esc(t.author_name)}</div>
    <div class="hero-role" id="heroRole">${esc(line)}</div>
    <div class="hero-stars" id="heroStars">${starsSvg(t.rating, 18)}</div>
  </div>
  ${hasMultiple ? `<script>
    var items=${JSON.stringify(testimonials.map(t => ({
      text: t.text, name: t.author_name, role: [t.author_role, t.author_company].filter(Boolean).join(" @ "),
      avatar: t.author_avatar_url, rating: t.rating
    })))};
    var ci=0;
    setInterval(function(){
      ci=(ci+1)%items.length;var t=items[ci],c=document.getElementById('heroCard');
      c.style.opacity='0';c.style.transform='translateY(12px)';
      setTimeout(function(){
        document.getElementById('heroText').textContent=t.text;
        document.getElementById('heroName').textContent=t.name;
        document.getElementById('heroRole').textContent=t.role;
        c.style.opacity='1';c.style.transform='translateY(0)';
      },300);
    },6000);
  </script>` : ''}
  </body></html>`;
}

// ======================== BADGE ========================

export function badgeEmbed(space: Space, _testimonials: Testimonial[], options?: { avg: number; count: number }): string {
  const avg = options?.avg || 0;
  const count = options?.count || 0;

  return `${head(space.theme)}<style>
    body{padding:0.75rem;display:flex;align-items:center;justify-content:center}
    .badge{background:var(--surface);border:1px solid var(--border);border-radius:12px;padding:0.875rem 1.25rem;display:flex;align-items:center;gap:1rem;text-decoration:none;color:inherit;transition:all .2s;min-width:220px}
    .badge:hover{border-color:#7C3AED;box-shadow:0 4px 12px rgba(124,58,237,0.1)}
    .badge-score{font-size:1.75rem;font-weight:800;color:var(--text);letter-spacing:-0.02em}
    .badge-label{font-size:0.75rem;color:var(--text4);margin-top:0.125rem}
    .badge-stars{margin-top:0.25rem}
  </style></head><body>
  <a href="/wall/${esc(space.slug)}" target="_blank" class="badge">
    <div class="badge-score">${avg.toFixed(1)}</div>
    <div>
      <div class="badge-stars">${starsSvg(Math.round(avg), 14)}</div>
      <div class="badge-label">Based on ${count} review${count !== 1 ? 's' : ''}</div>
    </div>
  </a>
  </body></html>`;
}

// ======================== FOMO POPUP SCRIPT ========================

export function fomoScript(space: Space, testimonials: Testimonial[]): string {
  if (!testimonials.length) return "// No testimonials to show";

  const items = testimonials.map(t => ({
    name: t.author_name,
    text: t.text.length > 80 ? t.text.slice(0, 77) + "..." : t.text,
    rating: t.rating,
    avatar: t.author_avatar_url,
    ago: timeAgo(t.created_at),
    initials: t.author_name.split(" ").map((n: string) => n[0]).join("").toUpperCase().slice(0, 2),
  }));

  const colors = JSON.stringify(["#F87171","#FB923C","#FBBF24","#34D399","#60A5FA","#A78BFA","#F472B6"]);

  return `(function(){
  var items=${JSON.stringify(items)};
  var colors=${colors};
  if(!items.length)return;
  var style=document.createElement('style');
  style.textContent=\`
    .tw-fomo{position:fixed;bottom:20px;left:20px;z-index:99999;background:#fff;border:1px solid #E5E7EB;border-radius:12px;padding:14px 16px;box-shadow:0 8px 30px rgba(0,0,0,0.12);max-width:340px;font-family:Inter,-apple-system,sans-serif;transform:translateY(120%);opacity:0;transition:all .4s cubic-bezier(.4,0,.2,1);display:flex;align-items:flex-start;gap:12px}
    .tw-fomo.show{transform:translateY(0);opacity:1}
    .tw-fomo-close{position:absolute;top:6px;right:8px;background:none;border:none;cursor:pointer;color:#9CA3AF;font-size:16px;padding:2px 4px;line-height:1}
    .tw-fomo-close:hover{color:#111827}
    .tw-fomo-avatar{width:40px;height:40px;border-radius:50%;flex-shrink:0;display:flex;align-items:center;justify-content:center;color:#fff;font-weight:700;font-size:15px}
    .tw-fomo-avatar img{width:40px;height:40px;border-radius:50%;object-fit:cover}
    .tw-fomo-name{font-weight:600;font-size:13px;color:#111827}
    .tw-fomo-stars{display:flex;gap:1px;margin:2px 0 4px}
    .tw-fomo-text{font-size:12.5px;color:#6B7280;line-height:1.5}
    .tw-fomo-ago{font-size:11px;color:#9CA3AF;margin-top:4px}
  \`;
  document.head.appendChild(style);
  var el=document.createElement('div');
  el.className='tw-fomo';
  document.body.appendChild(el);
  var idx=0,timer;
  function starSvg(n){var s='';for(var i=0;i<5;i++)s+='<svg width="12" height="12" viewBox="0 0 20 20" fill="'+(i<n?'#F59E0B':'#D1D5DB')+'"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/></svg>';return s}
  function show(){
    var t=items[idx%items.length];idx++;
    var h=0;for(var i=0;i<t.name.length;i++)h=t.name.charCodeAt(i)+((h<<5)-h);
    var bg=colors[Math.abs(h)%colors.length];
    var av=t.avatar?'<img src="'+t.avatar+'" alt="">':'<div style="background:'+bg+';width:40px;height:40px;border-radius:50%;display:flex;align-items:center;justify-content:center;color:#fff;font-weight:700;font-size:15px">'+t.initials+'</div>';
    el.innerHTML='<button class="tw-fomo-close" onclick="this.parentElement.classList.remove(\\'show\\')">&times;</button><div class="tw-fomo-avatar">'+av+'</div><div><div class="tw-fomo-name">'+t.name+'</div><div class="tw-fomo-stars">'+starSvg(t.rating)+'</div><div class="tw-fomo-text">"'+t.text+'"</div><div class="tw-fomo-ago">'+t.ago+'</div></div>';
    el.classList.add('show');
    setTimeout(function(){el.classList.remove('show')},6000);
  }
  setTimeout(show,3000);
  setInterval(show,18000);
})();`;
}
