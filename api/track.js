import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

// 1x1 transparent PNG in base64
const PIXEL = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=",
  "base64"
);

export default async function handler(req, res) {
  const { id = "unknown", s = "" } = req.query;

  try {
    await supabase.from("email_opens").insert({
      email_id: id,
      subject: s ? decodeURIComponent(s) : null,
      user_agent: req.headers["user-agent"] || "Unknown",
      ip_address: req.headers["x-forwarded-for"] || req.socket.remoteAddress || "Unknown",
    });
  } catch (err) {
    console.error("Supabase log error:", err);
  }

  res.setHeader("Content-Type", "image/png");
  res.setHeader("Cache-Control", "no-store, no-cache, must-revalidate, max-age=0");
  res.setHeader("Pragma", "no-cache");
  res.status(200).send(PIXEL);
}