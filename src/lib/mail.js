import nodemailer from "nodemailer";

/* ------------------------------------------------------------------ *
 *  Crypto payment settings
 *  Override with env vars; defaults are the wallets from the invoice.
 * ------------------------------------------------------------------ */
const CRYPTO_WALLETS = [
  {
    coin: "USDT",
    network: "TRON network (TRC-20)",
    address: process.env.NEXT_PUBLIC_CRYPTO_USDT_ADDRESS || "",
    cid: "usdt-icon@herbaria",
    icon: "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",
  },
  {
    coin: "BTC",
    network: "Bitcoin network",
    address: process.env.NEXT_PUBLIC_CRYPTO_BTC_ADDRESS || "",
    cid: "btc-icon@herbaria",
    icon: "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",
  },
];

const FONT_TITLE = "'Outfit', 'Avenir Next', 'Segoe UI', Helvetica, Arial, sans-serif";
const FONT_BODY = "'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif";
const FONTS_URL =
  "https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600&family=Plus+Jakarta+Sans:wght@300;400;500;600&display=swap";

const esc = (v) =>
  String(v ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

const formatPrice = (amount) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(Number(amount) || 0);

const formatDate = (date) =>
  new Intl.DateTimeFormat("en-US", { year: "numeric", month: "short", day: "numeric" }).format(new Date(date));

export function getMailTransporter() {
  const host = process.env.SMTP_HOST;
  const port = Number(process.env.SMTP_PORT) || 587;
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;

  if (host && user && pass) {
    return nodemailer.createTransport({
      host,
      port,
      secure: port === 465,
      auth: { user, pass },
    });
  }
  return null;
}

function needsCryptoPayment(order) {
  const method = String(order.payment || order.paymentMethod || "").toLowerCase();
  const paid = Boolean(order.paid);
  return !paid && (method.includes("crypto") || method.includes("usdt") || method.includes("btc") || method.includes("web3"));
}

function cryptoBlockHtml() {
  const rows = CRYPTO_WALLETS.map(
    (w) => `
      <tr>
        <td style="padding: 6px 0;">
          <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #FAF7F2; border: 1px solid #D8CEBC; border-radius: 10px;">
            <tr>
              <td width="64" valign="middle" style="padding: 14px 0 14px 14px;">
                <img src="cid:${w.cid}" width="40" height="40" alt="${w.coin}" style="display: block; border: 0; border-radius: 20px;">
              </td>
              <td valign="middle" style="padding: 14px 14px 14px 4px;">
                <div style="font-family: ${FONT_TITLE}; font-size: 16px; font-weight: 600; color: #181C18;">${w.coin}</div>
                <div style="font-size: 12px; color: #525A50; margin-bottom: 4px;">${w.network}</div>
                <div style="font-family: Menlo, Consolas, 'Courier New', monospace; font-size: 13px; color: #9E6700; word-break: break-all;">${esc(w.address)}</div>
              </td>
            </tr>
          </table>
        </td>
      </tr>`
  ).join("");

  return `
          <!-- Crypto payment -->
          <tr>
            <td style="padding: 0 30px 25px;">
              <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #F4EFE6; border: 1px solid #B87A04; border-radius: 10px;">
                <tr>
                  <td style="padding: 20px;">
                    <div style="font-family: ${FONT_TITLE}; font-size: 18px; font-weight: 600; color: #181C18; margin-bottom: 4px;">Cryptocurrency Settlement</div>
                    <div style="font-size: 13px; line-height: 1.5; color: #525A50; margin-bottom: 10px;">
                      Please send the exact amount in USD equivalent or complete via Web3 wallet. Include order ID in transaction note if sending from an exchange.
                    </div>
                    <table width="100%" cellpadding="0" cellspacing="0">${rows}</table>
                    <div style="margin-top: 12px; font-size: 12px; line-height: 1.5; color: #727B70;">
                      ⚠ Ensure the correct network before dispatching funds.
                    </div>
                  </td>
                </tr>
              </table>
            </td>
          </tr>`;
}

function needsAltPayment(order) {
  const method = String(order.payment || order.paymentMethod || "")
    .toLowerCase()
    .replace(/[\s_-]/g, ""); // "Apple Pay", "Cash App" -> "applepay", "cashapp"
  return !order.paid && ["zelle", "chime", "applepay", "venmo", "cashapp"].some((m) => method.includes(m));
}

function altPaymentBlockHtml(order) {
  const invoiceNo = order?.orderNumber || order?.id || "";
  const totalFormatted = formatPrice(order?.total || 0);
  const telegramHandle = "@lifepacksca";
  const telegramUrl = "https://t.me/lifepacksca";

  return `
          <!-- Telegram Manual Payment Redirect (Zelle, Chime, Venmo, Apple Pay, Cash App) -->
          <tr>
            <td style="padding: 0 30px 25px;">
              <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #F4EFE6; border: 1px solid #B87A04; border-radius: 10px;">
                <tr>
                  <td style="padding: 22px;">
                    <div style="font-family: ${FONT_TITLE}; font-size: 18px; font-weight: 600; color: #181C18; margin-bottom: 6px;">
                      Complete Your Payment via Telegram
                    </div>
                    <div style="font-size: 13px; line-height: 1.6; color: #525A50; margin-bottom: 16px;">
                      You selected <strong style="color: #181C18;">${esc(order?.payment || "Zelle, Chime, Venmo, Apple Pay, Cash App")}</strong>. Because these payment methods are processed manually by our team, please open a Telegram chat with <strong style="color: #B87A04;">${telegramHandle}</strong> to receive the active payment details and finalize your order.
                    </div>

                    <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #FAF7F2; border: 1px solid #D8CEBC; border-radius: 8px; margin-bottom: 16px;">
                      <tr>
                        <td style="padding: 14px 16px; font-size: 13px; color: #525A50; line-height: 1.7;">
                          Telegram Handle: <strong style="color: #181C18; font-family: Menlo, Consolas, monospace;">${telegramHandle}</strong><br>
                          Order Reference: <strong style="color: #181C18;">${esc(invoiceNo)}</strong><br>
                          Amount Due: <strong style="color: #B87A04;">${totalFormatted}</strong>
                        </td>
                      </tr>
                    </table>

                    <table cellpadding="0" cellspacing="0">
                      <tr>
                        <td align="center" style="border-radius: 8px; background-color: #229ED9;">
                          <a href="${telegramUrl}" target="_blank" rel="noopener noreferrer" style="display: inline-block; padding: 13px 24px; font-family: ${FONT_BODY}; font-size: 14px; font-weight: 600; color: #FFFFFF; text-decoration: none; border-radius: 8px;">
                            Chat on Telegram (${telegramHandle})
                          </a>
                        </td>
                      </tr>
                    </table>

                    <div style="margin-top: 14px; font-size: 12px; line-height: 1.5; color: #727B70;">
                      Tip: Mention your Order ID (<strong>${esc(invoiceNo)}</strong>) and preferred payment app (Zelle, Chime, Venmo, Apple Pay, or Cash App) when messaging <strong>${telegramHandle}</strong>.
                    </div>
                  </td>
                </tr>
              </table>
            </td>
          </tr>`;
}

/**
 * Builds the Lifepack order confirmation / initial invoice email.
 */
export function generateOrderEmailHtml({ order, user, items, clientPassword }) {
  const recipientEmail = user?.email || order.customerEmail || order.email;
  const showPayment = needsCryptoPayment(order);
  const showAltPayment = needsAltPayment(order);
  const invoiceNo = order.orderNumber || order.id;
  const issued = order.createdAt ? new Date(order.createdAt) : new Date();
  const firstName = user?.name ? user.name.split(" ")[0] : "valued member";
  const isOvernight =
    typeof order.shippingMethod === "string" &&
    order.shippingMethod.toLowerCase().includes("overnight");

  const linesHtml = (items || order.items || [])
    .map((item) => {
      const name = item.product?.name || item.name || "Craft cannabis selection";
      const qty = item.qty || item.quantity || 1;
      const price = item.price || item.product?.price || 0;
      return `
        <tr>
          <td style="padding: 12px 0; border-bottom: 1px solid #D8CEBC; color: #181C18; font-size: 14px;">
            <strong style="font-weight: 600;">${esc(name)}</strong>
            <div style="font-size: 12px; color: #525A50;">Qty: ${esc(qty)} × ${formatPrice(price)}</div>
          </td>
          <td align="right" style="padding: 12px 0; border-bottom: 1px solid #D8CEBC; color: #B87A04; font-weight: 600; font-size: 14px;">
            ${formatPrice(price * qty)}
          </td>
        </tr>`;
    })
    .join("");

  return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Invoice ${esc(invoiceNo)} — Life Pack</title>
  <link href="${FONTS_URL}" rel="stylesheet">
  <style>@import url('${FONTS_URL}');</style>
</head>
<body style="margin: 0; padding: 0; background-color: #F4EFE6; font-family: ${FONT_BODY}; color: #181C18;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #F4EFE6; padding: 40px 15px;">
    <tr>
      <td align="center">
        <table width="600" cellpadding="0" cellspacing="0" style="max-width: 600px; width: 100%; background-color: #FAF7F2; border: 1px solid #D8CEBC; border-radius: 12px; overflow: hidden; box-shadow: 0 10px 30px rgba(0,0,0,0.06);">

          <!-- Header -->
          <tr>
            <td align="center" style="background-color: #EAE3D5; padding: 35px 30px; border-bottom: 2px solid #B87A04;">
              <img
                src="https://www.lifepack.site/assets/logo.png"
                alt="Logo"
                style="display: block; width: 40px; max-width: 120px; height: 40px; margin: 0 auto 8px; object-fit: contain;"
              />
              <h1 style="margin: 0; font-family: ${FONT_TITLE}; font-size: 24px; letter-spacing: 0.15em; text-transform: uppercase; color: #181C18; font-weight: 600;">
                L I F E P A C K
              </h1>
              <p style="margin: 6px 0 0; font-size: 12px; color: #B87A04; letter-spacing: 0.1em; text-transform: uppercase; font-weight: 600;">
                Craft Cannabis Dispensary
              </p>
            </td>
          </tr>

          <!-- Intro -->
          <tr>
            <td style="padding: 30px 30px 20px;">
              <h2 style="margin: 0 0 12px; font-family: ${FONT_TITLE}; font-size: 20px; color: #181C18; font-weight: 500;">
                Thank you for your order, ${esc(firstName)}.
              </h2>
              <p style="margin: 0; font-size: 14px; line-height: 1.6; color: #525A50;">
                Your craft cannabis selection has been reserved. All shipments are 100% smell-proof, heat-sealed, and vacuum-sealed for complete discretion.
              </p>
            </td>
          </tr>

          <!-- Invoice card -->
          <tr>
            <td style="padding: 10px 30px 25px;">
              <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #F4EFE6; border: 1px solid #D8CEBC; border-radius: 8px;">
                <tr>
                  <td style="padding: 20px;">

                    <!-- Invoice meta -->
                    <table width="100%" cellpadding="0" cellspacing="0" style="border-bottom: 1px dashed #D8CEBC;">
                      <tr>
                        <td valign="top" style="padding-bottom: 14px;">
                          <div style="font-family: ${FONT_TITLE}; font-size: 22px; font-weight: 300; letter-spacing: 0.2em; color: #B87A04;">ORDER INVOICE</div>
                          <div style="font-size: 13px; color: #525A50; margin-top: 2px;">No. <strong style="color: #181C18; letter-spacing: 0.05em;">${esc(invoiceNo)}</strong></div>
                        </td>
                        <td align="right" valign="top" style="padding-bottom: 14px; font-size: 12px; line-height: 1.7; color: #525A50;">
                          Date: <span style="color: #181C18; font-weight: 500;">${formatDate(issued)}</span><br>
                          Method: <span style="color: #B87A04; font-weight: 600;">${esc(order.payment || "Web3 / Crypto")}</span>
                        </td>
                      </tr>
                    </table>

                    <!-- Lines -->
                    <table width="100%" cellpadding="0" cellspacing="0" style="margin-top: 6px;">
                      ${linesHtml}
                    </table>

                    <!-- Totals with explicit shipping breakdown -->
                    <table width="100%" cellpadding="0" cellspacing="0" style="margin-top: 15px; font-size: 13px;">
                      <tr>
                        <td style="padding: 4px 0; color: #525A50;">Subtotal</td>
                        <td align="right" style="padding: 4px 0; color: #181C18;">${formatPrice(order.subtotal)}</td>
                      </tr>
                      ${
                        order.discount > 0
                          ? `
                      <tr>
                        <td style="padding: 4px 0; color: #525A50;">Exclusive discount ${order.promoCode ? `(${esc(order.promoCode)})` : ""}</td>
                        <td align="right" style="padding: 4px 0; color: #047857;">− ${formatPrice(order.discount)}</td>
                      </tr>`
                          : ""
                      }
                      <tr>
                        <td style="padding: 4px 0; color: #525A50;">
                          Shipping: <span style="color: #B87A04; font-weight: 600;">${esc(order.shippingMethod || (isOvernight ? "Overnight Priority (+$55)" : "Regular Delivery ($25)"))}</span>
                        </td>
                        <td align="right" style="padding: 4px 0; color: #181C18; font-weight: 600;">
                          ${order.shipping > 0 ? formatPrice(order.shipping) : "Free"}
                        </td>
                      </tr>
                      <tr>
                        <td style="padding: 12px 0 0; border-top: 1px solid #B87A04; font-family: ${FONT_TITLE}; font-size: 16px; font-weight: 600; color: #181C18;">Total Amount</td>
                        <td align="right" style="padding: 12px 0 0; border-top: 1px solid #B87A04; font-family: ${FONT_TITLE}; font-size: 20px; font-weight: 700; color: #B87A04;">${formatPrice(order.total)}</td>
                      </tr>
                    </table>

                  </td>
                </tr>
              </table>
            </td>
          </tr>

          ${showPayment ? cryptoBlockHtml() : ""}
          ${showAltPayment ? altPaymentBlockHtml(order) : ""}

          <!-- Delivery timeframe notice -->
          <tr>
            <td style="padding: 0 30px 25px;">
              <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #F4EFE6; border: 1px solid #D8CEBC; border-radius: 8px;">
                <tr>
                  <td style="padding: 18px;">
                    <div style="font-size: 12px; text-transform: uppercase; color: #B87A04; letter-spacing: 0.08em; margin-bottom: 6px; font-weight: 700;">
                      Delivery Details & Shipping Timeframe
                    </div>
                    <div style="font-size: 14px; color: #181C18; line-height: 1.5;">
                      Recipient: <strong>${esc(user?.name || order.name || "Client")}</strong><br>
                      ${esc(order.address)}, ${esc(order.city)}<br>
                      ${user?.phone || order.phone ? `<span style="font-size: 12px; color: #525A50;">Tel: ${esc(user?.phone || order.phone)}</span>` : ""}
                    </div>
                    <div style="margin-top: 12px; padding-top: 10px; border-top: 1px dashed #D8CEBC; font-size: 13px; color: #525A50; line-height: 1.6;">
                      ${
                        isOvernight
                          ? `🚀 <strong style="color: #181C18;">Overnight Priority Delivery:</strong> Guaranteed arrival within <strong style="color: #B87A04;">24 hours (Next Day)</strong> via USPS Priority Mail Express / UPS Next Day Air.`
                          : `📦 <strong style="color: #181C18;">Regular Delivery:</strong> Estimated transit of <strong style="color: #B87A04;">2 to 3 business days</strong> via USPS or UPS with end-to-end tracking.`
                      }
                    </div>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          ${
            clientPassword
              ? `
          <!-- Credentials -->
          <tr>
            <td style="padding: 0 30px 25px;">
              <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #EAE3D5; border: 1px solid #B87A04; border-radius: 8px;">
                <tr>
                  <td style="padding: 18px;">
                    <div style="font-size: 11px; text-transform: uppercase; color: #B87A04; letter-spacing: 0.1em; margin-bottom: 6px; font-weight: 700;">
                      Your Confidential Member Account
                    </div>
                    <div style="font-size: 13.5px; color: #525A50; line-height: 1.5; margin-bottom: 12px;">
                      An account has been created so you can track your live orders and generate your referral code.
                    </div>
                    <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #FAF7F2; border: 1px solid #D8CEBC; border-radius: 6px; font-size: 13px;">
                      <tr>
                        <td style="padding: 10px 14px 4px; color: #525A50;">Login:</td>
                        <td align="right" style="padding: 10px 14px 4px; color: #181C18; font-weight: 600;">${esc(recipientEmail)}</td>
                      </tr>
                      <tr>
                        <td style="padding: 4px 14px 10px; color: #525A50;">Access password:</td>
                        <td align="right" style="padding: 4px 14px 10px; color: #B87A04; font-weight: 700; font-family: monospace; font-size: 14px;">${esc(clientPassword)}</td>
                      </tr>
                    </table>
                  </td>
                </tr>
              </table>
            </td>
          </tr>`
              : ""
          }

          <!-- Footer -->
          <tr>
            <td align="center" style="padding: 24px 30px; background-color: #EAE3D5; border-top: 1px solid #D8CEBC;">
              <p style="margin: 0 0 6px; font-size: 13px; color: #181C18; font-weight: 600;">
                Support & Direct Assistance: <a href="mailto:Lifepacks44@gmail.com" style="color: #9C6304; text-decoration: none;">Lifepacks44@gmail.com</a> &bull; <a href="https://wa.me/13512295271" style="color: #181C18; text-decoration: none;">+1 (351) 229-5271</a>
              </p>
              <p style="margin: 0; font-size: 11px; color: #727B70;">
                Life Pack © ${new Date().getFullYear()} — Premier Craft Cannabis Dispensary. 21+ adult use only. All orders are discreetly vacuum-sealed.
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>
  `.trim();
}

/**
 * Accusé de réception de paiement (Official Payment Receipt & Delivery Timeframe).
 * Sent automatically as soon as payment is confirmed.
 */
export function generatePaymentConfirmationHtml({ order, user, items, txHash, network }) {
  const invoiceNo = order.orderNumber || order.id;
  const firstName = user?.name ? user.name.split(" ")[0] : "valued member";
  const paidDate = new Date();
  const isOvernight =
    typeof order.shippingMethod === "string" &&
    order.shippingMethod.toLowerCase().includes("overnight");

  const linesHtml = (items || order.items || [])
    .map((item) => {
      const name = item.product?.name || item.name || "Craft cannabis selection";
      const qty = item.qty || item.quantity || 1;
      const price = item.price || item.product?.price || 0;
      return `
        <tr>
          <td style="padding: 12px 0; border-bottom: 1px solid #D8CEBC; color: #181C18; font-size: 14px;">
            <strong style="font-weight: 600;">${esc(name)}</strong>
            <div style="font-size: 12px; color: #525A50;">Qty: ${esc(qty)} × ${formatPrice(price)}</div>
          </td>
          <td align="right" style="padding: 12px 0; border-bottom: 1px solid #D8CEBC; color: #B87A04; font-weight: 600; font-size: 14px;">
            ${formatPrice(price * qty)}
          </td>
        </tr>`;
    })
    .join("");

  return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Payment Receipt & Delivery In Progress — ${esc(invoiceNo)}</title>
  <link href="${FONTS_URL}" rel="stylesheet">
  <style>@import url('${FONTS_URL}');</style>
</head>
<body style="margin: 0; padding: 0; background-color: #F4EFE6; font-family: ${FONT_BODY}; color: #181C18;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #F4EFE6; padding: 40px 15px;">
    <tr>
      <td align="center">
        <table width="600" cellpadding="0" cellspacing="0" style="max-width: 600px; width: 100%; background-color: #FAF7F2; border: 1px solid #D8CEBC; border-radius: 12px; overflow: hidden; box-shadow: 0 10px 30px rgba(0,0,0,0.06);">

          <!-- Header -->
          <tr>
            <td align="center" style="background-color: #EAE3D5; padding: 35px 30px; border-bottom: 2px solid #B87A04;">
              <img
                src="https://www.lifepack.site/assets/logo.png"
                alt="Logo"
                style="display: block; width: 40px; max-width: 120px; height: 40px; margin: 0 auto 8px; object-fit: contain;"
              />
              <h1 style="margin: 0; font-family: ${FONT_TITLE}; font-size: 24px; letter-spacing: 0.15em; text-transform: uppercase; color: #181C18; font-weight: 600;">
                L I F E P A C K
              </h1>
              <p style="margin: 6px 0 0; font-size: 12px; color: #B87A04; letter-spacing: 0.1em; text-transform: uppercase; font-weight: 600;">
                Official Payment Receipt & Delivery Notice
              </p>
            </td>
          </tr>

          <!-- Green Confirmation Banner -->
          <tr>
            <td style="padding: 24px 30px 0;">
              <table width="100%" cellpadding="0" cellspacing="0" style="background-color: rgba(16, 185, 129, 0.08); border: 1px solid #10B981; border-radius: 8px;">
                <tr>
                  <td style="padding: 16px 20px;">
                    <div style="font-family: ${FONT_TITLE}; font-size: 17px; font-weight: 600; color: #065F46; margin-bottom: 4px;">
                      ✓ Payment Confirmed & Order Paid in Full
                    </div>
                    <div style="font-size: 13px; color: #047857; line-height: 1.5;">
                      Hello ${esc(firstName)}, your payment of <strong>${formatPrice(order.total)}</strong> has cleared successfully. Your package is now entering priority packaging in our sealed dispensary workshop.
                    </div>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Delivery Timeframe Details -->
          <tr>
            <td style="padding: 20px 30px 10px;">
              <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #F4EFE6; border: 1px solid #B87A04; border-radius: 8px;">
                <tr>
                  <td style="padding: 20px;">
                    <div style="font-size: 11px; text-transform: uppercase; letter-spacing: 0.1em; color: #B87A04; font-weight: 700; margin-bottom: 6px;">
                      ${isOvernight ? "🚀 PRIORITY OVERNIGHT SHIPPING (24H)" : "📦 REGULAR DISCREET SHIPPING (2-3 DAYS)"}
                    </div>
                    <div style="font-family: ${FONT_TITLE}; font-size: 20px; font-weight: 600; color: #181C18; margin-bottom: 8px;">
                      Delivery Timeline: ${isOvernight ? "Within 24 Hours (Guaranteed Next Day)" : "2 to 3 Business Days"}
                    </div>
                    <div style="font-size: 13.5px; line-height: 1.6; color: #525A50;">
                      ${
                        isOvernight
                          ? "Your order has been routed via <strong>USPS Priority Mail Express / UPS Next Day Air</strong>. Dispatch will occur promptly, guaranteeing delivery within 24 hours."
                          : "Your package is scheduled for transit via standard <strong>USPS / UPS</strong> delivery. Packages arrive within 2 to 3 business days in complete discretion."
                      }
                    </div>
                    <div style="margin-top: 12px; padding: 10px 12px; background-color: #FAF7F2; border-radius: 6px; font-size: 12px; color: #727B70;">
                      🚚 <strong>Tracking Number:</strong> A notification with your private tracking link will be transmitted to you as soon as your vacuum-sealed parcel is handed to the courier.
                    </div>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Transaction Summary -->
          <tr>
            <td style="padding: 10px 30px 15px;">
              <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #FAF7F2; border: 1px solid #D8CEBC; border-radius: 8px;">
                <tr>
                  <td style="padding: 18px;">
                    <div style="font-family: ${FONT_TITLE}; font-size: 15px; font-weight: 600; color: #181C18; margin-bottom: 10px; border-bottom: 1px solid #D8CEBC; padding-bottom: 6px;">
                      Payment Details · Order #${esc(invoiceNo)}
                    </div>
                    <table width="100%" cellpadding="0" cellspacing="0" style="font-size: 13px; color: #525A50;">
                      <tr>
                        <td style="padding: 4px 0;">Payment Timestamp:</td>
                        <td align="right" style="padding: 4px 0; color: #181C18; font-weight: 500;">${formatDate(paidDate)}</td>
                      </tr>
                      <tr>
                        <td style="padding: 4px 0;">Method:</td>
                        <td align="right" style="padding: 4px 0; color: #181C18; font-weight: 500;">${esc(order.payment || "Web3 Direct / Crypto")}</td>
                      </tr>
                      ${
                        txHash
                          ? `
                      <tr>
                        <td style="padding: 4px 0;">TxID:</td>
                        <td align="right" style="padding: 4px 0; font-family: monospace; font-size: 11.5px; color: #B87A04; word-break: break-all;">${esc(txHash)}</td>
                      </tr>`
                          : ""
                      }
                      ${
                        network
                          ? `
                      <tr>
                        <td style="padding: 4px 0;">Network:</td>
                        <td align="right" style="padding: 4px 0; color: #181C18;">${esc(network)}</td>
                      </tr>`
                          : ""
                      }
                    </table>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Items & Financial Breakdown -->
          <tr>
            <td style="padding: 0 30px 20px;">
              <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #F4EFE6; border: 1px solid #D8CEBC; border-radius: 8px;">
                <tr>
                  <td style="padding: 20px;">
                    <div style="font-family: ${FONT_TITLE}; font-size: 15px; font-weight: 600; color: #181C18; margin-bottom: 8px;">
                      Order Summary
                    </div>
                    <table width="100%" cellpadding="0" cellspacing="0">
                      ${linesHtml}
                    </table>
                    <table width="100%" cellpadding="0" cellspacing="0" style="margin-top: 15px; font-size: 13px;">
                      <tr>
                        <td style="padding: 4px 0; color: #525A50;">Subtotal</td>
                        <td align="right" style="padding: 4px 0; color: #181C18;">${formatPrice(order.subtotal)}</td>
                      </tr>
                      ${
                        order.discount > 0
                          ? `
                      <tr>
                        <td style="padding: 4px 0; color: #525A50;">Discount applied</td>
                        <td align="right" style="padding: 4px 0; color: #047857;">− ${formatPrice(order.discount)}</td>
                      </tr>`
                          : ""
                      }
                      <tr>
                        <td style="padding: 4px 0; color: #525A50;">
                          Shipping: <span style="color: #B87A04; font-weight: 600;">${esc(order.shippingMethod || (isOvernight ? "Overnight Priority (+$55)" : "Regular Delivery ($25)"))}</span>
                        </td>
                        <td align="right" style="padding: 4px 0; color: #181C18; font-weight: 600;">${order.shipping > 0 ? formatPrice(order.shipping) : "Free"}</td>
                      </tr>
                      <tr>
                        <td style="padding: 12px 0 0; border-top: 1px solid #B87A04; font-family: ${FONT_TITLE}; font-size: 16px; font-weight: 600; color: #181C18;">Total Paid</td>
                        <td align="right" style="padding: 12px 0 0; border-top: 1px solid #B87A04; font-family: ${FONT_TITLE}; font-size: 20px; font-weight: 700; color: #B87A04;">${formatPrice(order.total)}</td>
                      </tr>
                    </table>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Delivery Address -->
          <tr>
            <td style="padding: 0 30px 25px;">
              <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #FAF7F2; border: 1px solid #D8CEBC; border-radius: 8px;">
                <tr>
                  <td style="padding: 18px;">
                    <div style="font-size: 11px; text-transform: uppercase; color: #B87A04; letter-spacing: 0.08em; margin-bottom: 6px; font-weight: 700;">
                      Destination Address
                    </div>
                    <div style="font-size: 14px; color: #181C18; line-height: 1.5;">
                      ${esc(user?.name || order.name || "Client")}<br>
                      ${esc(order.address)}, ${esc(order.city)}<br>
                      ${user?.phone || order.phone ? `<span style="font-size: 12px; color: #525A50;">Tel: ${esc(user?.phone || order.phone)}</span>` : ""}
                    </div>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td align="center" style="padding: 24px 30px; background-color: #EAE3D5; border-top: 1px solid #D8CEBC;">
              <p style="margin: 0 0 6px; font-size: 13px; color: #181C18; font-weight: 600;">
                Support & Direct Assistance: <a href="mailto:Lifepacks44@gmail.com" style="color: #9C6304; text-decoration: none;">Lifepacks44@gmail.com</a> &bull; <a href="https://wa.me/13512295271" style="color: #181C18; text-decoration: none;">+1 (351) 229-5271</a>
              </p>
              <p style="margin: 0; font-size: 11px; color: #727B70;">
                Life Pack © ${new Date().getFullYear()} — Premier Craft Cannabis Dispensary. 21+ adult use only. All orders are discreetly vacuum-sealed.
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>
  `.trim();
}

/**
 * Sends the order confirmation / invoice email
 */
export async function sendOrderConfirmationEmail({ order, user, items, clientPassword }) {
  const recipientEmail = user?.email || order.customerEmail || order.email;
  if (!recipientEmail) {
    console.warn("⚠️ [Nodemailer] No recipient email for order", order.orderNumber || order.id);
    return { success: false, reason: "Recipient has no email" };
  }

  const transporter = getMailTransporter();
  const html = generateOrderEmailHtml({ order, user, items, clientPassword });
  const altNote = needsAltPayment(order)
    ? `\nPayment Instructions: Message @lifepacksca on Telegram (https://t.me/lifepacksca) with Order #${order.orderNumber || order.id} to complete your ${order.payment} payment.`
    : "";
  const text = `Life Pack - Order ${order.orderNumber || order.id}\n\nTotal: ${formatPrice(order.total)}\nShipping: ${order.shippingMethod || "Regular Delivery"}\nDelivery Address: ${order.address}, ${order.city}${altNote}\nSupport: Lifepacks44@gmail.com | +1 (351) 229-5271`;
  const from = process.env.SMTP_FROM || '"Life Pack" <Lifepacks44@gmail.com>';
  const subject = `Invoice ${order.orderNumber || order.id} — Life Pack`;

  const attachments = needsCryptoPayment(order)
    ? CRYPTO_WALLETS.map((w) => ({
        filename: `${w.coin.toLowerCase()}.png`,
        content: Buffer.from(w.icon, "base64"),
        contentType: "image/png",
        cid: w.cid,
      }))
    : [];

  if (!transporter) {
    console.log(`
======================================================
📧 [Nodemailer Simulation - Order Email]
To        : ${recipientEmail} (${user?.name || "Client"})
From      : ${from}
Subject   : ${subject}
Order     : ${order.orderNumber || order.id}
Amount    : ${formatPrice(order.total)}
Status    : Ready to send once SMTP is configured
======================================================
`);
    return { success: true, simulated: true, to: recipientEmail, orderId: order.id };
  }

  try {
    const info = await transporter.sendMail({ from, to: recipientEmail, subject, html, text, attachments });
    console.log(`✅ [Nodemailer] Email sent to ${recipientEmail}: ${info.messageId}`);
    return { success: true, messageId: info.messageId, to: recipientEmail };
  } catch (error) {
    console.error("❌ [Nodemailer] Error while sending email:", error);
    return { success: false, error: error.message };
  }
}

/**
 * Sends the official payment confirmation / delivery timeframe email
 */
export async function sendPaymentConfirmationEmail({ order, user, items, txHash, network }) {
  const recipientEmail = user?.email || order.customerEmail || order.email;
  if (!recipientEmail) {
    console.warn("⚠️ [Nodemailer] No recipient email for payment confirmation", order.orderNumber || order.id);
    return { success: false, reason: "Recipient has no email" };
  }

  const transporter = getMailTransporter();
  const html = generatePaymentConfirmationHtml({ order, user, items, txHash, network });
  const text = `Life Pack - Payment Confirmed for Order #${order.orderNumber || order.id}\n\nTotal Paid: ${formatPrice(order.total)}\nStatus: Confirmed & Preparing for Dispatch\nEstimated Delivery: ${typeof order.shippingMethod === "string" && order.shippingMethod.toLowerCase().includes("overnight") ? "Within 24 Hours (Next Day Guaranteed)" : "2 to 3 Business Days"}\nDelivery Address: ${order.address}, ${order.city}\nSupport: Lifepacks44@gmail.com | +1 (351) 229-5271`;
  const from = process.env.SMTP_FROM || '"Life Pack" <Lifepacks44@gmail.com>';
  const subject = `Payment Confirmed & Delivery In Progress — Order #${order.orderNumber || order.id}`;

  if (!transporter) {
    console.log(`
======================================================
📧 [Nodemailer Simulation - Payment Receipt Email]
To        : ${recipientEmail} (${user?.name || "Client"})
From      : ${from}
Subject   : ${subject}
Order     : ${order.orderNumber || order.id}
Amount    : ${formatPrice(order.total)}
TxHash    : ${txHash || "N/A"}
Status    : Payment Confirmed - Scheduled for Delivery
======================================================
`);
    return { success: true, simulated: true, to: recipientEmail, orderId: order.id };
  }

  try {
    const info = await transporter.sendMail({ from, to: recipientEmail, subject, html, text });
    console.log(`✅ [Nodemailer] Payment confirmation email sent to ${recipientEmail}: ${info.messageId}`);
    return { success: true, messageId: info.messageId, to: recipientEmail };
  } catch (error) {
    console.error("❌ [Nodemailer] Error sending payment email:", error);
    return { success: false, error: error.message };
  }
}
