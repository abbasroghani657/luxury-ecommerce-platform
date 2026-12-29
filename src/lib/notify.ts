import { Order } from "@/types/store";

export async function sendOrderAlert(order: Order, isUpsell = false) {
  const netProfit = (order.total - order.totalCost).toFixed(2);
  const source = order.attribution?.source?.toUpperCase() || "DIRECT";
  const headline = isUpsell
    ? `🔥 1-CLICK UPSELL ACCEPTED (${order.id})`
    : `🛍️ NEW ORDER RECEIVED (${order.id})`;

  const summary = [
    headline,
    `Customer: ${order.customer.fullName} (${order.customer.country})`,
    `Payment: ${order.paymentMethod.toUpperCase()} | Channel: ${source}`,
    `Total: $${order.total.toFixed(2)} | Est. Profit: $${netProfit}`,
    `Items: ${order.items.map((i) => `${i.quantity}x ${i.title}`).join(", ")}`,
  ].join("\n");

  const botToken = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;
  if (botToken && chatId) {
    try {
      await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ chat_id: chatId, text: summary }),
      });
    } catch {
      // non-blocking alert
    }
  }

  const webhookUrl = process.env.ORDER_WEBHOOK_URL;
  if (webhookUrl) {
    try {
      await fetch(webhookUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ event: isUpsell ? "upsell_accepted" : "order_created", order }),
      });
    } catch {
      // non-blocking webhook
    }
  }
}
