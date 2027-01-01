// POST /api/message — emails a contact message or booking enquiry to the marae's inbox (env.CONTACT_TO).
// main.js sends JSON. Without main.js the browser posts the form itself and gets a small HTML page back.
import { sha256hex, checkAndInc, sendMail, json, isEmailShaped } from "./lib.js";

const FORMS = {
  contact: {
    subject: "Website message",
    fields: [["name", "Name", 120, true], ["contact", "Email or phone", 254, true], ["message", "Message", 5000, true]],
  },
  booking: {
    subject: "Booking enquiry",
    fields: [["kaupapa", "Kaupapa", 120, true], ["dates", "Preferred dates", 200, true], ["numbers", "How many people", 20, true],
      ["name", "Name / group", 120, true], ["contact", "Email or phone", 254, true], ["extra", "Anything else", 5000, false]],
  },
};

const PAGE = {
  ok: ["Ngā mihi — your message has been sent", "A trustee will be in touch."],
  bad: ["Your message was not sent", "Please go back and fill in every box, or phone the marae on 06 273 8807."],
  down: ["Your message was not sent", "Something went wrong at our end. Please phone the marae on 06 273 8807."],
};

function reply(isJson, status, key) {
  if (isJson) return json({ ok: key === "ok", error: key === "ok" ? undefined : key }, status);
  const [title, line] = PAGE[key];
  return new Response(`<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"><meta name="robots" content="noindex"><title>${title}</title><link rel="stylesheet" href="/styles.css"></head><body><main><section class="section"><div class="container"><h1>${title}</h1><p>${line}</p><p><a class="btn" href="/">Back to the website</a></p></div></section></main></body></html>`,
    { status, headers: { "content-type": "text/html; charset=utf-8" } });
}

export async function onRequestPost({ request, env }) {
  const isJson = (request.headers.get("content-type") || "").includes("application/json");
  let body;
  try {
    if (Number(request.headers.get("content-length") || 0) > 40000) return reply(isJson, 400, "bad");
    body = isJson ? await request.json() : Object.fromEntries(await request.formData());
  } catch {
    return reply(isJson, 400, "bad");
  }
  const form = body && Object.hasOwn(FORMS, body.form) ? FORMS[body.form] : null;
  if (!form) return reply(isJson, 400, "bad");
  // Hidden box only robots fill in: pretend it worked.
  if (body.website) return reply(isJson, 200, "ok");

  const clean = {};
  const lines = [];
  for (const [key, label, max, required] of form.fields) {
    const value = typeof body[key] === "string" ? body[key].trim() : "";
    if ((required && !value) || value.length > max) return reply(isJson, 400, "bad");
    clean[key] = value;
    if (value) lines.push(`${label}: ${value}`);
  }

  try {
    const ip = request.headers.get("CF-Connecting-IP") || "";
    const ipKey = await sha256hex(`${env.SIGNUP_KEY_SECRET || ""}:${ip}:${new Date().toISOString().slice(0, 10)}`);
    const rate = await checkAndInc(env, "messages-ip", ipKey, 10);
    if (!rate.ok) return reply(isJson, 429, "down");
    if (!env.CONTACT_TO) return reply(isJson, 503, "down");
    const subject = `${form.subject}: ${clean.name.replace(/\s+/g, " ")}`;
    const text = `${lines.join("\n\n")}\n\n—\nSent from the ${body.form} form on pariroapa.nz`;
    const sent = await sendMail(env, env.CONTACT_TO, subject, text, isEmailShaped(clean.contact) ? clean.contact : undefined);
    return sent ? reply(isJson, 200, "ok") : reply(isJson, 502, "down");
  } catch {
    return reply(isJson, 502, "down");
  }
}
