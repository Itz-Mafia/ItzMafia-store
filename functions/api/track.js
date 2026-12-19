export async function onRequestPost({ request, env }) {
  try {
    const { order_number, phone } = await request.json();
    const cleanOrder = String(order_number || "").trim().toUpperCase();
    const cleanPhone = String(phone || "").replace(/\D/g, "").slice(-10);

    if (!cleanOrder || cleanPhone.length !== 10) {
      return json({ error: "Enter both your Order ID and 10-digit phone number." }, 400);
    }

    const isSandbox = env.QIKINK_SANDBOX === "true";
    const baseUrl = isSandbox ? "https://sandbox.qikink.com" : "https://api.qikink.com";

    // 1. Get Qikink Access Token
    const tokenRes = await fetch(`${baseUrl}/api/token`, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        ClientId: env.QIKINK_CLIENT_ID,
        client_secret: env.QIKINK_CLIENT_SECRET
      })
    });
    const tokenData = await tokenRes.json();
    if (!tokenRes.ok || !tokenData.Accesstoken) {
      return json({ error: "Could not connect to fulfillment system." }, 502);
    }

    // 2. Fetch recent orders from the last 60 days (DD.MM.YYYY format)
    const now = new Date();
    const past = new Date(Date.now() - 60 * 24 * 60 * 60 * 1000);
    const fmt = (d) =>
      `${String(d.getDate()).padStart(2, "0")}.${String(d.getMonth() + 1).padStart(2, "0")}.${d.getFullYear()}`;

    const res = await fetch(
      `${baseUrl}/api/order?from_date=${fmt(past)}&to_date=${fmt(now)}`,
      {
        headers: {
          ClientId: env.QIKINK_CLIENT_ID,
          Accesstoken: tokenData.Accesstoken
        }
      }
    );
    const data = await res.json();
    const orders = Array.isArray(data) ? data : (data.data || data.orders || []);

    // 3. Match by Order ID + last 10 digits of phone number
    const match = orders.find((o) => {
      const num = String(o.order_number || o.number || "").trim().toUpperCase();
      const orderPhone = String(
        o.shipping_address?.phone || o.shipping?.phone || o.phone || ""
      ).replace(/\D/g, "").slice(-10);
      return num === cleanOrder && orderPhone === cleanPhone;
    });

    if (!match) {
      return json({ error: "Order not found. Double-check your Order ID and phone number." }, 404);
    }

    const ship = match.shipping || {};
    return json({
      order_number: match.order_number || cleanOrder,
      status: match.status || "Processing",
      created_on: match.created_on || match.created_at || "",
      awb: ship.awb || match.awb || "",
      courier: ship.courier_provider || ship.courier || "",
      tracking_link: ship.tracking_link || match.tracking_link || ""
    });
  } catch (err) {
    return json({ error: "Tracking lookup failed: " + err.message }, 500);
  }
}

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json" }
  });
}
