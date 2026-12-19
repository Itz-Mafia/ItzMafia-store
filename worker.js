import { onRequestPost as handleOrder } from "./functions/api/order.js";
import { onRequestPost as handleTrack } from "./functions/api/track.js";

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);

    if (url.pathname === "/api/order" && request.method === "POST") {
      return handleOrder({ request, env, ctx });
    }

    if (url.pathname === "/api/track" && request.method === "POST") {
      return handleTrack({ request, env, ctx });
    }

    return env.ASSETS.fetch(request);
  }
};
