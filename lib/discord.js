// Discord webhook notifications (Sad 2026-12-18): a Components V2
// message ("CV2 hoile to balo hoi") is sent to a PRIVATE Discord channel
// when a customer places an order or creates an account. The webhook URL
// lives only in the DISCORD_WEBHOOK_URL env var (set by Sad himself in
// Vercel) — never hard-code it here or in chat.
//
// Components V2 payload shape (Discord docs):
//   { flags: 32768 (IS_COMPONENTS_V2), components: [ Container ] }
//   Container  type 17, accent_color, components: [...]
//   TextDisplay type 10, content = markdown
//   Separator   type 14, divider + spacing
//   ActionRow   type 1, components: [ Button ]
//   Button      type 2, style 5 (Link), label + url
// With IS_COMPONENTS_V2, `content`/`embeds` must NOT be sent.
//
// Safety rules:
// - No env var set  -> silent no-op (site works exactly as before).
// - Never throws and never blocks/fails an order or registration:
//   every error is caught, and the request times out after 3 seconds.
// - Messages contain customer name/phone for Sad's own private channel;
//   keep that channel private (only Sad/staff).

const SITE = 'https://scenthabit-noir.vercel.app';
const ORDER_COLOR = 0x0c7a4d; // emerald
const ACCOUNT_COLOR = 0x38bdf8; // sky blue
const FOOTER = '-# ScentHabit — Smell Better. Live Better.';

const taka = (n) => `৳${Number(n || 0).toLocaleString('en-IN')}`;

// Keep customer-typed text from breaking Discord markdown.
const clean = (v, max = 200) => String(v ?? '')
  .replace(/([*_`~|\\>])/g, '\\$1')
  .slice(0, max)
  .trim();

const text = (content) => ({ type: 10, content: String(content).slice(0, 4000) });
const separator = () => ({ type: 14, divider: true, spacing: 1 });
const linkButton = (label, url, emoji) => ({
  type: 2, style: 5, label, url, ...(emoji ? { emoji: { name: emoji } } : {}),
});
const actionRow = (buttons) => ({ type: 1, components: buttons });
const container = (accentColor, components) => ({
  type: 17, accent_color: accentColor, components,
});

function orderComponents(order = {}) {
  const c = order.customer || {};
  const items = (order.items || []).map((i) => {
    const extras = [
      i.color ? `Colour: ${clean(i.color, 40)}` : '',
      i.premiumBottle ? `Premium Atomizer Bottle +${taka(i.upgradePrice ?? 149)}` : '',
    ].filter(Boolean).join(' · ');
    const brand = String(i.brand || '').trim();
    let name = String(i.name || '').trim();
    // Sad's format: "(Brand) Name" — strip the brand prefix from the
    // name first if present (e.g. "Nautica Voyage EDT" -> "Voyage EDT",
    // shown as "(Nautica) Voyage EDT").
    if (brand && name.toLowerCase().startsWith(brand.toLowerCase())) {
      name = name.slice(brand.length).trim();
    }
    const title = brand ? `(${brand}) ${name}`.trim() : name;
    return `• **${clean(title, 90)}** — ${i.ml}ml × ${i.qty || 1} — ${taka((i.price || 0) * (i.qty || 1))}${extras ? `\n  ${extras}` : ''}`;
  }).join('\n') || '—';

  const money = [`Subtotal: ${taka(order.subtotal)}`];
  if (Number(order.discount) > 0) {
    const label = order.couponCode
      ? `Discount (${clean(order.couponCode, 30)})`
      : order.bundleDiscount
        ? `Bundle discount (${order.bundlePercent || 0}%)`
        : 'Discount';
    money.push(`${label}: −${taka(order.discount)}`);
  }
  money.push(`Delivery: ${taka(order.delivery)}`);
  money.push(`**🧾 Total (COD): ${taka(order.total)}**`);

  const when = Math.floor((order.createdAt || Date.now()) / 1000);
  return container(ORDER_COLOR, [
    text(`## 🛒 New Order ${clean(order.code, 30)}\n-# <t:${when}:F>`),
    separator(),
    text(`**🧴 Items**\n${items}`),
    separator(),
    text([
      `**👤 Customer:** ${clean(c.name, 80) || '—'}${c.username ? ` (@${clean(c.username, 40)})` : ''}`,
      `**📞 Phone:** ${clean(c.phone, 20) || '—'}`,
      `**📍 District:** ${clean(c.district, 60) || '—'}`,
      ...(c.address ? [`**🏠 Address:** ${clean(c.address, 300)}`] : []),
      `**💵 Payment:** ${clean(order.payment, 40) || 'Cash on Delivery'}`,
    ].join('\n')),
    separator(),
    text(money.join('\n')),
    actionRow([
      linkButton('Open Admin', `${SITE}/admin`, '🛠️'),
      linkButton('Track Order', `${SITE}/track`, '📦'),
    ]),
    text(FOOTER),
  ]);
}

function accountComponents(user = {}) {
  const when = Math.floor((user.createdAt || Date.now()) / 1000);
  return container(ACCOUNT_COLOR, [
    text(`## 👤 New Account Created\n-# <t:${when}:F>`),
    separator(),
    text([
      `**👤 Name:** ${clean(user.name, 80) || '—'}`,
      `**Username:** ${user.username ? `@${clean(user.username, 40)}` : '—'}`,
      `**📞 Phone:** ${clean(user.phone, 20) || '—'}`,
      ...(user.email ? [`**✉️ Email:** ${clean(user.email, 120)}`] : []),
      ...(user.district ? [`**📍 District:** ${clean(user.district, 60)}`] : []),
    ].join('\n')),
    actionRow([
      linkButton('Open Admin', `${SITE}/admin`, '🛠️'),
      linkButton('View Shop', `${SITE}/shop`, '🧴'),
    ]),
    text(FOOTER),
  ]);
}

export function buildDiscordPayload(type, data) {
  return {
    username: 'ScentHabit',
    flags: 32768, // IS_COMPONENTS_V2
    components: [type === 'order' ? orderComponents(data) : accountComponents(data)],
  };
}

// Discord requires ?with_components=true on the execute-webhook URL for
// Components V2 payloads — without it the message is rejected (400).
export function webhookUrlWithComponents(rawUrl) {
  try {
    const u = new URL(rawUrl);
    u.searchParams.set('with_components', 'true');
    return u.toString();
  } catch {
    // Malformed env value: fall back to string append; fetch will fail
    // safely below and be logged (without the URL).
    return rawUrl.includes('?')
      ? `${rawUrl}&with_components=true`
      : `${rawUrl}?with_components=true`;
  }
}

// Fire-and-forget safe: resolves always, never rejects.
export async function sendDiscordEmbed(type, data) {
  const url = process.env.DISCORD_WEBHOOK_URL;
  if (!url) return { skipped: true };
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 3000);
    try {
      const res = await fetch(webhookUrlWithComponents(url), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(buildDiscordPayload(type, data)),
        signal: controller.signal,
      });
      if (!res.ok) {
        // Log status + Discord's error body for Vercel logs so failures
        // are diagnosable. NEVER log the webhook URL (it is a secret).
        const body = await res.text().catch(() => '');
        console.error(
          `[discord] webhook ${type} failed: HTTP ${res.status} ${body.slice(0, 300)}`,
        );
      }
      return { ok: res.ok, status: res.status };
    } finally {
      clearTimeout(timer);
    }
  } catch (e) {
    console.error(`[discord] webhook ${type} error: ${e?.name || 'Error'} ${String(e?.message || '').slice(0, 200)}`);
    return { ok: false };
  }
}
