import { Order, SupportTicket } from "@/types/store";
import { STORE_CONFIG } from "@/lib/store-config";

const RESEND_KEY = process.env.RESEND_API_KEY;
const FROM_EMAIL =
  process.env.EMAIL_FROM || `${STORE_CONFIG.name} <onboarding@resend.dev>`;
const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

async function dispatchHtmlEmail(to: string, subject: string, html: string) {
  if (!RESEND_KEY || !to.includes("@")) return;
  try {
    await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${RESEND_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: FROM_EMAIL,
        to: [to],
        subject,
        html,
      }),
    });
  } catch {
    // non-blocking email delivery
  }
}

export async function sendOrderConfirmationEmail(order: Order) {
  const trackUrl = `${SITE_URL}/track-order?orderId=${encodeURIComponent(
    order.id
  )}&email=${encodeURIComponent(order.customer.email)}`;

  const itemsHtml = order.items
    .map(
      (i) =>
        `<tr>
          <td style="padding:8px 0;border-bottom:1px solid #f3f4f6;">${i.quantity}x <strong>${i.title}</strong> ${
          i.variant ? `<span style="color:#6b7280;font-size:12px;">(${i.variant})</span>` : ""
        }</td>
          <td style="padding:8px 0;border-bottom:1px solid #f3f4f6;text-align:right;font-weight:700;">$${(
            i.price * i.quantity
          ).toFixed(2)}</td>
        </tr>`
    )
    .join("");

  const html = `
    <div style="font-family:Arial,sans-serif;max-width:560px;margin:0 auto;color:#111827;padding:24px;border:1px solid #e5e7eb;border-radius:16px;">
      <h2 style="margin:0 0 8px 0;font-size:22px;">${STORE_CONFIG.name}<span style="color:#f43f5e;">.</span> Order Confirmed</h2>
      <p style="color:#4b5563;font-size:14px;margin:0 0 20px 0;">
        Hi ${order.customer.fullName}, thank you for your order! Our fulfillment team is inspecting and preparing your items for dispatch within 24–48 hours.
      </p>
      <div style="background:#f9fafb;padding:14px;border-radius:12px;margin-bottom:20px;font-size:13px;">
        <strong>Order Number:</strong> ${order.id}<br/>
        <strong>Payment Method:</strong> ${order.paymentMethod.toUpperCase()}<br/>
        <strong>Shipping To:</strong> ${order.customer.address}, ${order.customer.city}, ${order.customer.country}
      </div>
      <table style="width:100%;border-collapse:collapse;font-size:14px;margin-bottom:16px;">
        ${itemsHtml}
      </table>
      <p style="text-align:right;font-size:16px;font-weight:800;margin:0 0 24px 0;">
        Total: $${order.total.toFixed(2)} USD
      </p>
      <a href="${trackUrl}" style="display:inline-block;background:#111827;color:#ffffff;text-decoration:none;padding:12px 22px;border-radius:999px;font-size:13px;font-weight:700;">
        Track Your Order Live →
      </a>
    </div>
  `;

  await dispatchHtmlEmail(
    order.customer.email,
    `Order Confirmed (#${order.id}) — ${STORE_CONFIG.name}`,
    html
  );
}

export async function sendShipmentDispatchedEmail(order: Order) {
  if (!order.trackingNumber) return;
  const trackUrl = `${SITE_URL}/track-order?orderId=${encodeURIComponent(
    order.id
  )}&email=${encodeURIComponent(order.customer.email)}`;

  const html = `
    <div style="font-family:Arial,sans-serif;max-width:560px;margin:0 auto;color:#111827;padding:24px;border:1px solid #e5e7eb;border-radius:16px;">
      <h2 style="margin:0 0 8px 0;font-size:22px;">Great News — Your Order Has Shipped!</h2>
      <p style="color:#4b5563;font-size:14px;margin:0 0 18px 0;">
        Hi ${order.customer.fullName}, your ${STORE_CONFIG.name} parcel (<strong>#${order.id}</strong>) is on its way.
      </p>
      <div style="background:#ecfdf5;border:1px solid #a7f3d0;padding:14px;border-radius:12px;margin-bottom:20px;font-size:13px;color:#065f46;">
        <strong>Express Carrier:</strong> ${order.courierName || "Regional Express"}<br/>
        <strong>Tracking Number:</strong> ${order.trackingNumber}
      </div>
      <a href="${trackUrl}" style="display:inline-block;background:#f43f5e;color:#ffffff;text-decoration:none;padding:12px 22px;border-radius:999px;font-size:13px;font-weight:700;">
        View Live Delivery Progress →
      </a>
    </div>
  `;

  await dispatchHtmlEmail(
    order.customer.email,
    `Your ${STORE_CONFIG.name} Order (#${order.id}) Has Shipped!`,
    html
  );
}

export async function sendNewsletterWelcomeEmail(
  email: string,
  promoCode: string
) {
  const unsubUrl = `${SITE_URL}/api/newsletter/unsubscribe?email=${encodeURIComponent(
    email
  )}`;
  const html = `
    <div style="font-family:Arial,sans-serif;max-width:560px;margin:0 auto;color:#111827;padding:28px;border:1px solid #e5e7eb;border-radius:16px;">
      <p style="font-size:11px;font-weight:800;letter-spacing:2px;text-transform:uppercase;color:#e11d48;margin:0 0 8px 0;">
        Private Client List
      </p>
      <h2 style="margin:0 0 10px 0;font-size:24px;">Welcome to ${STORE_CONFIG.name}<span style="color:#f43f5e;">.</span></h2>
      <p style="color:#4b5563;font-size:14px;line-height:1.6;margin:0 0 20px 0;">
        Thank you for joining. Here is your personal, single-use <strong>15% OFF</strong> privilege code for your first order:
      </p>
      <div style="background:#111827;color:#ffffff;padding:16px;border-radius:12px;text-align:center;margin-bottom:22px;">
        <span style="font-size:22px;font-weight:900;letter-spacing:3px;">${promoCode}</span>
        <p style="margin:6px 0 0 0;font-size:11px;color:#9ca3af;">Valid for 1 use at checkout</p>
      </div>
      <a href="${SITE_URL}/shop" style="display:inline-block;background:#f43f5e;color:#ffffff;text-decoration:none;padding:12px 24px;border-radius:999px;font-size:13px;font-weight:700;">
        Explore New Arrivals →
      </a>
      <p style="margin:24px 0 0 0;font-size:11px;color:#9ca3af;">
        Don&apos;t wish to receive product alerts? <a href="${unsubUrl}" style="color:#6b7280;">Unsubscribe</a>
      </p>
    </div>
  `;

  await dispatchHtmlEmail(
    email,
    `Your Private 15% Privilege Code — ${STORE_CONFIG.name}`,
    html
  );
}

export async function sendNewDropBroadcastEmail(
  emails: string[],
  payload: {
    subject: string;
    headline: string;
    message: string;
    products: Array<{ title: string; price: number; slug: string; image: string }>;
  }
) {
  const productCards = payload.products
    .map(
      (p) => `
      <div style="border:1px solid #e5e7eb;border-radius:12px;padding:12px;margin-bottom:12px;display:flex;align-items:center;gap:14px;">
        <div style="flex:1;">
          <div style="font-size:14px;font-weight:700;color:#111827;margin-bottom:4px;">${p.title}</div>
          <div style="font-size:13px;font-weight:800;color:#e11d48;margin-bottom:8px;">$${p.price.toFixed(2)}</div>
          <a href="${SITE_URL}/product/${p.slug}" style="font-size:12px;font-weight:700;color:#111827;text-decoration:underline;">View Piece →</a>
        </div>
      </div>`
    )
    .join("");

  for (const email of emails) {
    const unsubUrl = `${SITE_URL}/api/newsletter/unsubscribe?email=${encodeURIComponent(
      email
    )}`;
    const html = `
      <div style="font-family:Arial,sans-serif;max-width:560px;margin:0 auto;color:#111827;padding:28px;border:1px solid #e5e7eb;border-radius:16px;">
        <p style="font-size:11px;font-weight:800;letter-spacing:2px;text-transform:uppercase;color:#e11d48;margin:0 0 8px 0;">
          New Release Alert
        </p>
        <h2 style="margin:0 0 10px 0;font-size:22px;">${payload.headline}</h2>
        <p style="color:#4b5563;font-size:14px;line-height:1.6;margin:0 0 20px 0;">
          ${payload.message}
        </p>
        ${productCards}
        <div style="margin-top:20px;">
          <a href="${SITE_URL}/shop" style="display:inline-block;background:#111827;color:#ffffff;text-decoration:none;padding:12px 24px;border-radius:999px;font-size:13px;font-weight:700;">
            Shop the Collection →
          </a>
        </div>
        <p style="margin:24px 0 0 0;font-size:11px;color:#9ca3af;">
          You received this because you joined the ${STORE_CONFIG.name} Private Client List. <a href="${unsubUrl}" style="color:#6b7280;">Unsubscribe</a>
        </p>
      </div>
    `;
    await dispatchHtmlEmail(email, payload.subject, html);
  }
}

export async function sendCustomerOtpEmail(email: string, otp: string) {
  const html = `
    <div style="font-family:Arial,sans-serif;max-width:480px;margin:0 auto;color:#111827;padding:28px;border:1px solid #e5e7eb;border-radius:16px;">
      <p style="font-size:11px;font-weight:800;letter-spacing:2px;text-transform:uppercase;color:#e11d48;margin:0 0 8px 0;">
        Account Verification
      </p>
      <h2 style="margin:0 0 10px 0;font-size:22px;">Your ${STORE_CONFIG.name} Sign-In Code</h2>
      <p style="color:#4b5563;font-size:14px;line-height:1.6;margin:0 0 20px 0;">
        Enter the 6-digit verification code below to access your order history. This code expires in 10 minutes.
      </p>
      <div style="background:#111827;color:#ffffff;padding:16px;border-radius:12px;text-align:center;margin-bottom:20px;">
        <span style="font-size:28px;font-weight:900;letter-spacing:6px;">${otp}</span>
      </div>
      <p style="margin:0;font-size:12px;color:#6b7280;">
        If you didn&apos;t request this code, you can safely ignore this email.
      </p>
    </div>
  `;

  await dispatchHtmlEmail(
    email,
    `${otp} is your ${STORE_CONFIG.name} verification code`,
    html
  );
}

export async function sendSupportTicketEmails(
  ticket: SupportTicket,
  storeSupportEmail: string,
  storeName: string
) {
  const customerHtml = `
    <div style="font-family:Arial,sans-serif;max-width:520px;margin:0 auto;color:#111827;padding:28px;border:1px solid #e5e7eb;border-radius:16px;">
      <p style="font-size:11px;font-weight:800;letter-spacing:2px;text-transform:uppercase;color:#e11d48;margin:0 0 8px 0;">
        Concierge Support
      </p>
      <h2 style="margin:0 0 10px 0;font-size:22px;">We Received Your Message (${ticket.id})</h2>
      <p style="color:#4b5563;font-size:14px;line-height:1.6;margin:0 0 18px 0;">
        Hi ${ticket.name}, thank you for contacting ${storeName}. Our concierge team has logged your inquiry and will reply within 24 hours.
      </p>
      <div style="background:#f9fafb;border:1px solid #e5e7eb;padding:14px;border-radius:12px;font-size:13px;color:#374151;margin-bottom:18px;">
        <strong>Topic:</strong> ${ticket.subject}<br/>
        ${ticket.orderId ? `<strong>Order ID:</strong> ${ticket.orderId}<br/>` : ""}
        <strong>Message:</strong> ${ticket.message}
      </div>
      <a href="${SITE_URL}/track-order" style="display:inline-block;background:#111827;color:#ffffff;text-decoration:none;padding:11px 22px;border-radius:999px;font-size:13px;font-weight:700;">
        Track an Order →
      </a>
    </div>
  `;

  const adminHtml = `
    <div style="font-family:Arial,sans-serif;max-width:520px;margin:0 auto;color:#111827;padding:24px;border:1px solid #e5e7eb;border-radius:16px;">
      <h3 style="margin:0 0 10px 0;">New Support Ticket: ${ticket.id}</h3>
      <p style="font-size:13px;color:#374151;margin:0 0 12px 0;">
        <strong>From:</strong> ${ticket.name} (${ticket.email})<br/>
        <strong>Topic:</strong> ${ticket.subject}<br/>
        ${ticket.orderId ? `<strong>Order ID:</strong> ${ticket.orderId}<br/>` : ""}
      </p>
      <div style="background:#f3f4f6;padding:12px;border-radius:10px;font-size:13px;white-space:pre-wrap;">${ticket.message}</div>
    </div>
  `;

  await Promise.all([
    dispatchHtmlEmail(
      ticket.email,
      `Support Ticket Received (${ticket.id}) — ${storeName}`,
      customerHtml
    ),
    dispatchHtmlEmail(
      storeSupportEmail,
      `[${ticket.id}] ${ticket.subject} — ${ticket.name}`,
      adminHtml
    ),
  ]);
}
