// Discord webhook notifications (Sad 2026-12-18): Components V2
// messages ("CV2 hoile to balo hoi") are sent to PRIVATE Discord
// channels. Sad asked for a DIFFERENT webhook per event type, so each
// event has its own env var (see WEBHOOK_ENV below); any event whose
// specific var is unset falls back to the original DISCORD_WEBHOOK_URL,
// so existing setups keep working unchanged. Webhook URLs live only in
// env vars (set by Sad himself in Vercel) — never hard-code them here
// or paste them in chat.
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
const STATUS_COLOR = 0x8b5cf6; // violet
const STOCK_COLOR = 0xef4444; // red (urgent)
const REVIEW_COLOR = 0xf59e0b; // amber (stars)
const CART_COLOR = 0xf97316; // orange

// One webhook per event type (Sad 2026-12-18). Unset specific vars fall
// back to DISCORD_WEBHOOK_URL in sendDiscordEmbed.
export const WEBHOOK_ENV = {
  order: 'DISCORD_WEBHOOK_ORDERS',
  account: 'DISCORD_WEBHOOK_ACCOUNTS',
  status: 'DISCORD_WEBHOOK_STATUS',
  stock: 'DISCORD_WEBHOOK_STOCK',
  review: 'DISCORD_WEBHOOK_REVIEWS',
  cart: 'DISCORD_WEBHOOK_CARTS',
};
export const FALLBACK_WEBHOOK_ENV = 'DISCORD_WEBHOOK_URL';

export function webhookUrlForType(type, env = process.env) {
  const specific = WEBHOOK_ENV[type] ? env[WEBHOOK_ENV[type]] : '';
  return String(specific || env[FALLBACK_WEBHOOK_ENV] || '').trim();
}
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

// Sad's format: "(Brand) Name" — strip the brand prefix from the name
// first if present (e.g. "Nautica Voyage EDT" -> "(Nautica) Voyage EDT").
function brandTitle(brand, name) {
  const b = String(brand || '').trim();
  let n = String(name || '').trim();
  if (b && n.toLowerCase().startsWith(b.toLowerCase())) n = n.slice(b.length).trim();
  return b ? `(${b}) ${n}`.trim() : n;
}

function itemLines(items = []) {
  return (items || []).map((i) => {
    const extras = [
      i.color ? `Colour: ${clean(i.color, 40)}` : '',
      i.premiumBottle ? `Premium Atomizer Bottle +${taka(i.upgradePrice ?? 149)}` : '',
    ].filter(Boolean).join(' · ');
    const price = i.price ? ` — ${taka(i.price * (i.qty || 1))}` : '';
    if (i.comboChoices?.length) {
      const picks = i.comboChoices.map((c) => clean(brandTitle(c.brand, c.name), 60)).join(', ');
      return `• **Discovery Set — 5 × ${i.ml}ml** × ${i.qty || 1}${price}\n  ${picks}`;
    }
    return `• **${clean(brandTitle(i.brand, i.name), 90)}** — ${i.ml}ml × ${i.qty || 1}${price}${extras ? `\n  ${extras}` : ''}`;
  }).join('\n') || '—';
}

function orderComponents(order = {}) {
  const c = order.customer || {};
  const items = itemLines(order.items);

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


const STATUS_LABEL = {
  placed: 'Placed', confirmed: 'Confirmed', dispatched: 'Dispatched',
  delivered: 'Delivered', cancelled: 'Cancelled',
};
const statusLabel = (v) => STATUS_LABEL[v] || clean(v, 40) || '—';

function statusComponents(data = {}) {
  const order = data.order || data;
  const c = order.customer || {};
  const when = Math.floor((data.statusAt || order.statusAt || Date.now()) / 1000);
  return container(STATUS_COLOR, [
    text(`## 🔄 Order Status Changed ${clean(order.code, 30)}\n-# <t:${when}:F>`),
    separator(),
    text(`**Status:** ${statusLabel(data.oldStatus)} → **${statusLabel(data.newStatus || order.status)}**`),
    separator(),
    text([
      `**👤 Customer:** ${clean(c.name, 80) || '—'}${c.username ? ` (@${clean(c.username, 40)})` : ''}`,
      `**📞 Phone:** ${clean(c.phone, 20) || '—'}`,
      `**🧾 Total (COD):** ${taka(order.total)}`,
    ].join('\n')),
    actionRow([
      linkButton('Open Admin', `${SITE}/admin`, '🛠️'),
      linkButton('Track Order', `${SITE}/track`, '📦'),
    ]),
    text(FOOTER),
  ]);
}

function stockComponents(data = {}) {
  const remaining = Math.max(0, Number(data.stockMl ?? data.remainingMl ?? 0));
  const title = brandTitle(data.brand, data.name || data.productName);
  return container(STOCK_COLOR, [
    text(`## ⚠️ Low Stock Alert\n-# <t:${Math.floor(Date.now() / 1000)}:F>`),
    separator(),
    text([
      `**🧴 Product:** ${clean(title, 90) || '—'}`,
      `**📦 Remaining:** **${remaining}ml**${remaining === 0 ? ' — OUT OF STOCK' : ''}`,
      ...(data.orderCode ? [`**🛒 After order:** ${clean(data.orderCode, 30)}`] : []),
    ].join('\n')),
    actionRow([linkButton('Open Admin', `${SITE}/admin`, '🛠️')]),
    text(FOOTER),
  ]);
}

function reviewComponents(data = {}) {
  const rating = Math.max(0, Math.min(5, Number(data.rating) || 0));
  const stars = '★'.repeat(rating) + '☆'.repeat(5 - rating);
  const title = brandTitle(data.brand, data.productName || data.name);
  return container(REVIEW_COLOR, [
    text(`## ⭐ New Review\n-# <t:${Math.floor((data.createdAt || Date.now()) / 1000)}:F>`),
    separator(),
    text([
      `**🧴 Product:** ${clean(title, 90) || '—'}`,
      `**Rating:** ${stars} (${rating}/5)`,
      `**👤 Customer:** ${clean(data.customerName || data.name, 80) || '—'}${data.username ? ` (@${clean(data.username, 40)})` : ''}`,
      ...(data.orderCode ? [`**🛒 Order:** ${clean(data.orderCode, 30)}`] : []),
    ].join('\n')),
    separator(),
    text(`> ${clean(data.text, 500) || '—'}`),
    actionRow([
      linkButton('Open Admin', `${SITE}/admin`, '🛠️'),
      ...(data.slug ? [linkButton('View Product', `${SITE}/product/${encodeURIComponent(data.slug)}`, '🧴')] : []),
    ]),
    text(FOOTER),
  ]);
}

function cartComponents(data = {}) {
  const when = Math.floor((data.updatedAt || Date.now()) / 1000);
  return container(CART_COLOR, [
    text(`## 🛍️ Abandoned Cart\n-# <t:${when}:F>`),
    separator(),
    text(`**🧴 Items**\n${itemLines(data.items)}`),
    separator(),
    text([
      `**👤 Customer:** ${clean(data.name, 80) || '—'}${data.username ? ` (@${clean(data.username, 40)})` : ''}`,
      `**📞 Phone:** ${clean(data.phone, 20) || '—'}`,
      `**🧾 Cart total:** ${taka(data.total)}`,
    ].join('\n')),
    actionRow([linkButton('Open Admin', `${SITE}/admin`, '🛠️')]),
    text(FOOTER),
  ]);
}

export function buildDiscordPayload(type, data) {
  return {
    username: 'ScentHabit',
    flags: 32768, // IS_COMPONENTS_V2
    components: [({
      order: orderComponents,
      account: accountComponents,
      status: statusComponents,
      stock: stockComponents,
      review: reviewComponents,
      cart: cartComponents,
    }[type] || accountComponents)(data)],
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
  const url = webhookUrlForType(type);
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
