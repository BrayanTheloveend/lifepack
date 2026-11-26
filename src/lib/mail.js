import nodemailer from "nodemailer";

/**
 * Configuration du transporteur Nodemailer
 * Lit les variables SMTP depuis process.env ou bascule en mode simulation contrôlée
 */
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
      auth: {
        user,
        pass,
      },
    });
  }

  return null;
}

/**
 * Génère le template HTML luxueux Herbaria pour la confirmation de commande
 */
export function generateOrderEmailHtml({ order, user, items }) {
  const formatPrice = (amount) => {
    return new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR" }).format(amount);
  };

  const linesHtml = (items || order.items || [])
    .map((item) => {
      const name = item.product?.name || item.name || "Plante médicinale";
      const qty = item.qty || item.quantity || 1;
      const price = item.price || item.product?.price || 0;
      const total = price * qty;
      return `
        <tr>
          <td style="padding: 12px 0; border-bottom: 1px solid #232a23; color: #f0f3f0; font-size: 14px;">
            <strong>${name}</strong>
            <div style="font-size: 12px; color: #8a968a;">Quantité : ${qty} × ${formatPrice(price)}</div>
          </td>
          <td style="padding: 12px 0; border-bottom: 1px solid #232a23; text-align: right; color: #e5a310; font-weight: 600; font-size: 14px;">
            ${formatPrice(total)}
          </td>
        </tr>
      `;
    })
    .join("");

  return `
<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <title>Confirmation de commande - Herbaria</title>
</head>
<body style="margin: 0; padding: 0; background-color: #050605; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; color: #eaecea;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #050605; padding: 40px 15px;">
    <tr>
      <td align="center">
        <table width="600" cellpadding="0" cellspacing="0" style="background-color: #0c100c; border: 1px solid #283428; border-radius: 12px; overflow: hidden; box-shadow: 0 10px 30px rgba(0,0,0,0.6);">
          <!-- Header -->
          <tr>
            <td style="background: linear-gradient(180deg, #131913 0%, #0c100c 100%); padding: 35px 30px; text-align: center; border-bottom: 1px solid #232d23;">
              <div style="display: inline-block; width: 8px; height: 8px; background: #e5a310; border-radius: 50%; margin-bottom: 8px;"></div>
              <h1 style="margin: 0; font-size: 24px; letter-spacing: 0.15em; text-transform: uppercase; color: #ffffff; font-weight: 500;">
                H E R B A R I A
              </h1>
              <p style="margin: 6px 0 0; font-size: 12px; color: #e5a310; letter-spacing: 0.1em; text-transform: uppercase;">
                Herboristerie Confidentielle
              </p>
            </td>
          </tr>

          <!-- Intro Message -->
          <tr>
            <td style="padding: 30px 30px 20px;">
              <h2 style="margin: 0 0 12px; font-size: 20px; color: #f2f4f2; font-weight: 500;">
                Merci pour votre commande, ${user?.name ? user.name.split(" ")[0] : "cher membre"}.
              </h2>
              <p style="margin: 0; font-size: 14px; line-height: 1.6; color: #9da89d;">
                Votre sélection de récoltes rares a été transmise à notre atelier. Chaque lot est préparé avec le plus grand soin et conditionné sous pli discret et scellé.
              </p>
            </td>
          </tr>

          <!-- Order Summary Card -->
          <tr>
            <td style="padding: 10px 30px 25px;">
              <div style="background-color: #080b08; border: 1px solid #212a21; border-radius: 8px; padding: 20px;">
                <div style="display: flex; justify-content: space-between; border-bottom: 1px dashed #2d382d; padding-bottom: 12px; margin-bottom: 15px;">
                  <span style="font-size: 13px; color: #8a968a;">Référence commande :</span>
                  <strong style="font-size: 14px; color: #f7ce55; letter-spacing: 0.05em;">${order.orderNumber || order.id}</strong>
                </div>

                <table width="100%" cellpadding="0" cellspacing="0">
                  ${linesHtml}
                </table>

                <!-- Totals -->
                <table width="100%" cellpadding="0" cellspacing="0" style="margin-top: 15px; padding-top: 12px; border-top: 1px solid #232a23; font-size: 13px;">
                  <tr>
                    <td style="padding: 4px 0; color: #8a968a;">Sous-total</td>
                    <td style="padding: 4px 0; text-align: right; color: #eaecea;">${formatPrice(order.subtotal)}</td>
                  </tr>
                  ${
                    order.discount > 0
                      ? `
                  <tr>
                    <td style="padding: 4px 0; color: #8a968a;">Remise exclusive ${order.promoCode ? `(${order.promoCode})` : ""}</td>
                    <td style="padding: 4px 0; text-align: right; color: #86CFA2;">− ${formatPrice(order.discount)}</td>
                  </tr>`
                      : ""
                  }
                  <tr>
                    <td style="padding: 4px 0; color: #8a968a;">Livraison discrète</td>
                    <td style="padding: 4px 0; text-align: right; color: #eaecea;">${order.shipping > 0 ? formatPrice(order.shipping) : "Offerte"}</td>
                  </tr>
                  <tr>
                    <td style="padding: 12px 0 0; font-size: 16px; font-weight: bold; color: #ffffff;">Total réglé</td>
                    <td style="padding: 12px 0 0; text-align: right; font-size: 18px; font-weight: bold; color: #f7ce55;">${formatPrice(order.total)}</td>
                  </tr>
                </table>
              </div>
            </td>
          </tr>

          <!-- Delivery Details -->
          <tr>
            <td style="padding: 0 30px 30px;">
              <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #080b08; border: 1px solid #212a21; border-radius: 8px; padding: 18px;">
                <tr>
                  <td>
                    <div style="font-size: 12px; text-transform: uppercase; color: #e5a310; letter-spacing: 0.08em; margin-bottom: 6px; font-weight: 600;">
                      Adresse de livraison
                    </div>
                    <div style="font-size: 14px; color: #e0e4e0; line-height: 1.5;">
                      ${user?.name || "Client"}<br>
                      ${order.address}, ${order.city}<br>
                      ${user?.phone ? `<span style="font-size: 12px; color: #8a968a;">Tél : ${user.phone}</span>` : ""}
                    </div>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="padding: 24px 30px; background-color: #070907; border-top: 1px solid #1c241c; text-align: center;">
              <p style="margin: 0 0 6px; font-size: 12px; color: #788578;">
                Une question sur votre infusion ou vos récoltes ? Répondez directement à ce message.
              </p>
              <p style="margin: 0; font-size: 11px; color: #4e5a4e;">
                Herbaria © 2026 — Maison d'herboristerie d'exception. Vos échanges demeurent strictement confidentiels.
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
 * Envoie l'e-mail de confirmation de commande
 */
export async function sendOrderConfirmationEmail({ order, user, items }) {
  const recipientEmail = user?.email || order.customerEmail;
  if (!recipientEmail) {
    console.warn("⚠️ [Nodemailer] Aucun e-mail de destinataire pour la commande", order.orderNumber || order.id);
    return { success: false, reason: "Destinataire sans e-mail" };
  }

  const transporter = getMailTransporter();
  const html = generateOrderEmailHtml({ order, user, items });
  const from = process.env.SMTP_FROM || '"Herbaria Atelier" <commandes@herbaria.com>';
  const subject = `Confirmation de votre commande ${order.orderNumber || order.id} — Herbaria`;

  if (!transporter) {
    // Mode démo/simulation si pas de serveur SMTP dans le .env
    console.log(`
======================================================
📧 [Nodemailer Simulation - Email de Commande]
À         : ${recipientEmail} (${user?.name || "Client"})
De        : ${from}
Sujet     : ${subject}
Commande  : ${order.orderNumber || order.id}
Montant   : ${order.total} €
Statut    : Prêt pour envoi réel dès configuration SMTP
======================================================
`);
    return { success: true, simulated: true, to: recipientEmail, orderId: order.id };
  }

  try {
    const info = await transporter.sendMail({
      from,
      to: recipientEmail,
      subject,
      html,
    });
    console.log(`✅ [Nodemailer] Email envoyé à ${recipientEmail} : ${info.messageId}`);
    return { success: true, messageId: info.messageId, to: recipientEmail };
  } catch (error) {
    console.error("❌ [Nodemailer] Erreur lors de l'envoi de l'e-mail :", error);
    return { success: false, error: error.message };
  }
}
