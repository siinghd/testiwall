// Email notifications via local Postfix sendmail

const FROM = "TestiWall <noreply@hsingh.app>";

function buildMime(to: string, subject: string, textBody: string, htmlBody: string): string {
  const boundary = `----=_Part_${Date.now().toString(36)}`;
  return [
    `From: ${FROM}`,
    `To: ${to}`,
    `Subject: ${subject}`,
    `MIME-Version: 1.0`,
    `Content-Type: multipart/alternative; boundary="${boundary}"`,
    ``,
    `--${boundary}`,
    `Content-Type: text/plain; charset=UTF-8`,
    `Content-Transfer-Encoding: 8bit`,
    ``,
    textBody,
    ``,
    `--${boundary}`,
    `Content-Type: text/html; charset=UTF-8`,
    `Content-Transfer-Encoding: 8bit`,
    ``,
    htmlBody,
    ``,
    `--${boundary}--`,
  ].join("\r\n");
}

async function sendMail(to: string, subject: string, text: string, html: string): Promise<void> {
  const message = buildMime(to, subject, text, html);
  const proc = Bun.spawn(["sendmail", "-t", "-oi"], {
    stdin: "pipe",
  });
  proc.stdin.write(message);
  proc.stdin.end();
  await proc.exited;
}

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function wrapHtml(inner: string): string {
  return `<!DOCTYPE html>
<html><head><meta charset="UTF-8"></head>
<body style="margin:0;padding:0;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;background:#f9fafb;">
<table width="100%" cellpadding="0" cellspacing="0" style="padding:40px 20px;">
<tr><td align="center">
<table width="560" cellpadding="0" cellspacing="0" style="background:#fff;border-radius:8px;border:1px solid #e5e7eb;padding:32px;">
${inner}
</table>
<p style="margin-top:24px;font-size:12px;color:#9ca3af;">Sent by TestiWall</p>
</td></tr></table>
</body></html>`;
}

// ── Public API ──────────────────────────────────────────────────────────────

export async function sendNewTestimonialNotification(
  to: string,
  spaceName: string,
  authorName: string,
  text: string,
  manageUrl: string,
): Promise<void> {
  const preview = text.length > 200 ? text.slice(0, 200) + "..." : text;
  const subject = `New testimonial for ${spaceName}`;

  const plainText = [
    `New testimonial for ${spaceName}`,
    ``,
    `From: ${authorName}`,
    `"${preview}"`,
    ``,
    `View in dashboard: ${manageUrl}`,
  ].join("\n");

  const html = wrapHtml(`
<tr><td>
  <h2 style="margin:0 0 8px;font-size:20px;color:#111827;">New testimonial received</h2>
  <p style="margin:0 0 24px;font-size:14px;color:#6b7280;">Someone left feedback for <strong>${escapeHtml(spaceName)}</strong></p>
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#f9fafb;border-radius:6px;padding:16px;margin-bottom:24px;">
  <tr><td>
    <p style="margin:0 0 4px;font-size:13px;font-weight:600;color:#374151;">${escapeHtml(authorName)}</p>
    <p style="margin:0;font-size:14px;color:#4b5563;line-height:1.5;">"${escapeHtml(preview)}"</p>
  </td></tr></table>
  <a href="${escapeHtml(manageUrl)}" style="display:inline-block;background:#7C3AED;color:#fff;text-decoration:none;padding:10px 24px;border-radius:6px;font-size:14px;font-weight:500;">View in Dashboard</a>
</td></tr>`);

  try {
    await sendMail(to, subject, plainText, html);
  } catch {
    // Fail silently — email is non-critical
  }
}

export async function sendMagicLink(to: string, loginUrl: string): Promise<void> {
  const subject = "Sign in to TestiWall";

  const plainText = [
    `Sign in to TestiWall`,
    ``,
    `Click the link below to sign in:`,
    loginUrl,
    ``,
    `If you didn't request this, you can safely ignore this email.`,
  ].join("\n");

  const html = wrapHtml(`
<tr><td style="text-align:center;">
  <h2 style="margin:0 0 8px;font-size:20px;color:#111827;">Sign in to TestiWall</h2>
  <p style="margin:0 0 24px;font-size:14px;color:#6b7280;">Click the button below to sign in. This link expires in 15 minutes.</p>
  <a href="${escapeHtml(loginUrl)}" style="display:inline-block;background:#7C3AED;color:#fff;text-decoration:none;padding:12px 32px;border-radius:6px;font-size:14px;font-weight:500;">Sign in to TestiWall</a>
  <p style="margin:24px 0 0;font-size:12px;color:#9ca3af;">If you didn't request this email, you can safely ignore it.</p>
</td></tr>`);

  try {
    await sendMail(to, subject, plainText, html);
  } catch {
    // Fail silently
  }
}
