const PAYPAL_BASE =
  process.env.PAYPAL_ENV === "live"
    ? "https://api-m.paypal.com"
    : "https://api-m.sandbox.paypal.com";

async function getPayPalAccessToken(): Promise<string> {
  const clientId = process.env.NEXT_PUBLIC_PAYPAL_CLIENT_ID;
  const secret = process.env.PAYPAL_CLIENT_SECRET;
  if (!clientId || !secret) {
    throw new Error("PayPal credentials are not configured.");
  }

  const credentials = Buffer.from(`${clientId}:${secret}`).toString("base64");
  const res = await fetch(`${PAYPAL_BASE}/v1/oauth2/token`, {
    method: "POST",
    headers: {
      Authorization: `Basic ${credentials}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: "grant_type=client_credentials",
  });

  if (!res.ok) {
    throw new Error("Failed to authenticate with PayPal API.");
  }
  const data = await res.json();
  return data.access_token as string;
}

export async function createServerPayPalOrder(usdTotal: number): Promise<string> {
  const token = await getPayPalAccessToken();
  const res = await fetch(`${PAYPAL_BASE}/v2/checkout/orders`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      intent: "CAPTURE",
      purchase_units: [
        {
          amount: {
            currency_code: "USD",
            value: usdTotal.toFixed(2),
          },
        },
      ],
    }),
  });

  if (!res.ok) {
    throw new Error("Failed to create PayPal order.");
  }
  const data = await res.json();
  return data.id as string;
}

export async function captureServerPayPalOrder(
  paypalOrderId: string
): Promise<{ completed: boolean; id: string }> {
  const token = await getPayPalAccessToken();
  const res = await fetch(
    `${PAYPAL_BASE}/v2/checkout/orders/${encodeURIComponent(
      paypalOrderId
    )}/capture`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
    }
  );

  if (!res.ok) {
    throw new Error("PayPal payment capture failed.");
  }
  const data = await res.json();
  return {
    completed: data.status === "COMPLETED",
    id: data.id as string,
  };
}

export function isPayPalConfigured(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_PAYPAL_CLIENT_ID && process.env.PAYPAL_CLIENT_SECRET
  );
}

export async function verifyServerPayPalOrder(
  paypalOrderId: string,
  expectedUsdTotal: number
): Promise<{ verified: boolean; reason?: string }> {
  try {
    const token = await getPayPalAccessToken();
    const res = await fetch(
      `${PAYPAL_BASE}/v2/checkout/orders/${encodeURIComponent(paypalOrderId)}`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        cache: "no-store",
      }
    );

    if (!res.ok) {
      return { verified: false, reason: "PayPal order lookup failed." };
    }
    const data = await res.json();
    if (data?.status !== "COMPLETED") {
      return {
        verified: false,
        reason: `PayPal order status is ${data?.status || "incomplete"}.`,
      };
    }

    const unit = data?.purchase_units?.[0];
    const capturedAmount =
      unit?.payments?.captures?.[0]?.amount?.value || unit?.amount?.value;
    const paidUsd = Number(capturedAmount);
    if (!Number.isFinite(paidUsd) || Math.abs(paidUsd - expectedUsdTotal) > 0.05) {
      return {
        verified: false,
        reason: "Captured PayPal amount does not match order total.",
      };
    }

    return { verified: true };
  } catch {
    return { verified: false, reason: "Unable to verify PayPal payment." };
  }
}
