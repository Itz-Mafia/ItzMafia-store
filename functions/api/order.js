// Server-side source of truth (prevents browser price tampering)
const SERVER_PRODUCTS = {
  "ua30-bomber": { name: "Unisex AOP Bomber Jacket (UA30)", price: 1199 },
  "uj31-varsity": { name: "TriLayer Varsity Jacket (UJ31)", price: 1499 }
};

const SERVER_PROMOS = {
  MAFIA10: { type: "percent", value: 10 },
  MAFIA100: { type: "flat", value: 100 }
};

const COD_FEE = 0;

export async function onRequestPost({ request, env }) {
  try {
    const body = await request.json();

    // 1. Validate Product & Inputs
    const product = SERVER_PRODUCTS[body.productId];
    if (!product || !body.sku) return json({ error: "Invalid product or SKU." }, 400);
    if (!/^[0-9]{10}$/.test(body.phone || "")) return json({ error: "Enter a valid 10-digit phone number." }, 400);
    if (!/^[0-9]{6}$/.test(body.zip || "")) return json({ error: "Enter a valid 6-digit PIN code." }, 400);

    // 2. Verify Cloudflare Turnstile (active whenever TURNSTILE_SECRET_KEY is set)
    if (env.TURNSTILE_SECRET_KEY) {
      if (!body.turnstileToken) return json({ error: "Please complete the human verification check." }, 400);
      const tsRes = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({
          secret: env.TURNSTILE_SECRET_KEY,
          response: body.turnstileToken
        })
      });
      const tsData = await tsRes.json();
      if (!tsData.success) return json({ error: "Verification failed. Please try again." }, 403);
    }

    // 3. Calculate Final Price Server-Side
    let finalPrice = product.price;
    const promoKey = (body.promoCode || "").trim().toUpperCase();
    if (promoKey && SERVER_PROMOS[promoKey]) {
      const p = SERVER_PROMOS[promoKey];
      const disc = p.type === "percent" ? Math.round((finalPrice * p.value) / 100) : p.value;
      finalPrice = Math.max(1, finalPrice - disc);
    }
    const totalOrderValue = String(finalPrice + COD_FEE);

    // 4. Authenticate with Qikink
    const isSandbox = env.QIKINK_SANDBOX === "true";
    const baseUrl = isSandbox ? "https://sandbox.qikink.com" : "https://api.qikink.com";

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
      return json({ error: "Fulfillment auth failed. Check Qikink API keys.", details: tokenData }, 502);
    }

    // 5. Create COD Order in Qikink (order_number max 15 chars)
    const orderNumber = `IM${Date.now().toString().slice(-10)}`;

    const lineItem = isSandbox
      ? {
          search_from_my_products: 0,
          sku: body.sku,
          quantity: "1",
          price: totalOrderValue,
          print_type_id: 1,
          designs: [
            {
              design_code: "TEST01",
              width_inches: "10",
              height_inches: "10",
              placement_sku: "fr",
              design_link: "https://itzmafia.loc.cc/logo.png",
              mockup_link: "https://itzmafia.loc.cc/logo.png"
            }
          ]
        }
      : {
          search_from_my_products: 1,
          sku: body.sku,
          quantity: "1",
          price: totalOrderValue
        };

    const orderPayload = {
      order_number: orderNumber,
      qikink_shipping: "1",
      gateway: "COD",
      total_order_value: totalOrderValue,
      line_items: [lineItem],
      shipping_address: {
        first_name: body.first_name,
        last_name: body.last_name,
        address1: body.address1,
        phone: body.phone,
        email: body.email,
        city: body.city,
        zip: body.zip,
        province: body.province,
        country_code: "IN"
      }
    };

    const orderRes = await fetch(`${baseUrl}/api/order/create`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ClientId: env.QIKINK_CLIENT_ID,
        Accesstoken: tokenData.Accesstoken
      },
      body: JSON.stringify(orderPayload)
    });
    const orderData = await orderRes.json();
    if (!orderRes.ok) {
      return json({ error: orderData.message || "Qikink rejected the order.", details: orderData }, 400);
    }

    // 6. Send Instant Telegram Alert with 1-Tap WhatsApp COD Confirm Link
    if (env.TELEGRAM_BOT_TOKEN && env.TELEGRAM_CHAT_ID) {
      const waText = encodeURIComponent(
        `Hey ${body.first_name}! Thanks for ordering ${product.name} (${body.size}) from ITZMAFIA (Order #${orderNumber}, COD ₹${totalOrderValue}). Please reply YES to confirm dispatch.`
      );
      const waLink = `https://wa.me/91${body.phone}?text=${waText}`;

      const tgMessage = [
        `🔥 <b>New COD Order — ${escapeHtml(orderNumber)}</b> ${isSandbox ? "(SANDBOX)" : ""}`,
        `<b>Item:</b> ${escapeHtml(product.name)} (${escapeHtml(body.color)}, ${escapeHtml(body.size)})`,
        `<b>SKU:</b> <code>${escapeHtml(body.sku)}</code>`,
        `<b>Total COD:</b> ₹${escapeHtml(totalOrderValue)}${promoKey ? ` (Promo: ${escapeHtml(promoKey)})` : ""}`,
        ``,
        `<b>Customer:</b> ${escapeHtml(body.first_name)} ${escapeHtml(body.last_name)}`,
        `<b>Phone:</b> ${escapeHtml(body.phone)}`,
        `<b>Address:</b> ${escapeHtml(body.address1)}, ${escapeHtml(body.city)}, ${escapeHtml(body.province)} - ${escapeHtml(body.zip)}`,
        ``,
        `👉 <a href="${waLink}">Tap to Confirm COD on WhatsApp</a>`
      ].join("\n");

      await fetch(`https://api.telegram.org/bot${env.TELEGRAM_BOT_TOKEN}/sendMessage`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chat_id: env.TELEGRAM_CHAT_ID,
          text: tgMessage,
          parse_mode: "HTML",
          disable_web_page_preview: true
        })
      }).catch(() => {});
    }

    return json({ success: true, order_number: orderNumber }, 200);
  } catch (err) {
    return json({ error: "Server error: " + err.message }, 500);
  }
}

function escapeHtml(str) {
  return String(str || "").replace(/[&<>"']/g, m => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[m]);
}

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json" }
  });
}
