import dotenv from "dotenv";
import { readFileSync } from "node:fs";
import express from "express";
import cors from "cors";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import { createClient } from "@supabase/supabase-js";

dotenv.config({ path: new URL("./.env", import.meta.url) });

const app = express();
const port = Number(process.env.PORT || 8787);
const jwtSecret = process.env.JWT_SECRET;
const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = (
  process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY
)?.trim();
const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
const adminPasswordHash = process.env.ADMIN_PASSWORD_HASH;
const resendApiKey = process.env.RESEND_API_KEY?.trim();
const resendFromEmail = process.env.RESEND_FROM_EMAIL?.trim();
const resendReplyTo = process.env.RESEND_REPLY_TO?.trim();
const resendAppUrl = process.env.RESEND_APP_URL?.trim() || "https://skillforge.dev";
const whatsappCommunityUrl = process.env.WHATSAPP_COMMUNITY_URL?.trim();
const emailImages = [
  {
    filename: "skillforge-profile-mark.png",
    content: readFileSync(
      new URL("../frontend/public/images/skillforge-profile-mark.png", import.meta.url),
    ).toString("base64"),
    content_id: "skillforge-profile-mark",
  },
  {
    filename: "skillforge-brand-guideline.jpg",
    content: readFileSync(
      new URL("../frontend/public/images/skillforge-brand-guideline.jpg", import.meta.url),
    ).toString("base64"),
    content_id: "skillforge-brand-guideline",
  },
];

if (!jwtSecret || !supabaseUrl || !supabaseKey || !adminEmail || !adminPasswordHash) {
  console.warn(
    "Missing backend environment variables. Copy .env.example to .env before starting the API.",
  );
}

if (supabaseKey && supabaseKey.length < 40) {
  console.warn(
    "Supabase key looks invalid. Use SUPABASE_SECRET_KEY from Supabase Project Settings > API, not the project ID or database password.",
  );
}

const supabase = supabaseUrl && supabaseKey ? createClient(supabaseUrl, supabaseKey) : null;
const allowedOrigins = (
  process.env.FRONTEND_URLS ||
  process.env.FRONTEND_URL ||
  "http://localhost:8443,http://127.0.0.1:8443"
)
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);
app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) return callback(null, true);
      return callback(new Error(`CORS blocked origin: ${origin}`));
    },
  }),
);
app.use(express.json({ limit: "20kb" }));

function requireConfig(res) {
  if (!supabase || !jwtSecret || !adminEmail || !adminPasswordHash) {
    res.status(503).json({ error: "Backend is not configured yet." });
    return false;
  }
  return true;
}

function auth(req, res, next) {
  const token = req.headers.authorization?.replace(/^Bearer\s+/i, "");
  if (!token || !jwtSecret) return res.status(401).json({ error: "Authentication required." });
  try {
    req.admin = jwt.verify(token, jwtSecret);
    next();
  } catch {
    res.status(401).json({ error: "Session expired. Please sign in again." });
  }
}

function escapeHtml(value) {
  return value.replace(
    /[&<>'\"]/g,
    (character) =>
      ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        "'": "&#39;",
        '\"': "&quot;",
      })[character],
  );
}

async function sendRegistrationEmail(registration) {
  if (!resendApiKey || !resendFromEmail) {
    return { sent: false, warning: "Resend is not configured yet." };
  }
  const safeName = escapeHtml(registration.name);
  const appUrl = resendAppUrl.replace(/\/+$/, "");
  const safeAppUrl = escapeHtml(appUrl);
  const communityRequestUrl = `https://wa.me/?text=${encodeURIComponent(
    `Hi SkillForge with Devub! I'm ${registration.name} and I'd like to join the learning community. Please send me an invite.`,
  )}`;
  const safeCommunityUrl = escapeHtml(whatsappCommunityUrl || communityRequestUrl);
  const communityCta = whatsappCommunityUrl
    ? "Join the WhatsApp community"
    : "Request a WhatsApp invite";
  const communityCaption = whatsappCommunityUrl
    ? "A friendly place to learn, share, and keep moving forward."
    : "Opens a WhatsApp draft requesting a community invite.";
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${resendApiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: resendFromEmail,
      to: [registration.email],
      ...(resendReplyTo ? { reply_to: resendReplyTo } : {}),
      subject: "Welcome to SkillForge with Devub — you’re in",
      text: `Hi ${registration.name},\n\nYou’re in. Let’s build something great.\n\nWelcome to SkillForge with Devub. You’ve taken the first step toward learning by doing—and we’re excited to have you here.\n\nYour learning path: ${registration.track}\n\nYour learning journey is better together. Join other learners, ask questions, and stay in the loop as you grow your skills.\n\n${communityCta}: ${whatsappCommunityUrl || communityRequestUrl}\n\nWe’ll be sharing practical learning tips and updates along the way. For now, say hello in the group—we’d love to meet you.\n\nSee you there,\nDevub\nSkillForge with Devub`,
      attachments: emailImages,
      html: `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width,initial-scale=1">
    <link href="https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700&display=swap" rel="stylesheet">
  </head>
  <body style="margin:0;background:#f4f7fc;color:#182338;font-family:'Poppins',Arial,Helvetica,sans-serif">
    <div style="display:none;max-height:0;overflow:hidden;opacity:0">You’re in. Let’s build something great with SkillForge and Devub.</div>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f4f7fc;padding:24px 12px;font-family:'Poppins',Arial,Helvetica,sans-serif">
      <tr><td align="center">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;border:1px solid #dce3ed;border-radius:16px;background:#fff;overflow:hidden">
          <tr><td style="padding:20px 30px;border-bottom:1px solid #e8edf4;font-family:'Poppins',Arial,Helvetica,sans-serif">
            <table role="presentation" cellpadding="0" cellspacing="0"><tr>
              <td valign="middle"><a href="${safeAppUrl}" style="display:block;text-decoration:none"><img src="cid:skillforge-profile-mark" width="48" height="48" alt="SkillForge" style="display:block;width:48px;height:48px;border:0;border-radius:10px"></a></td>
              <td valign="middle" style="padding-left:12px;color:#182338;font-size:13px;line-height:1.45">
                <strong style="display:block;font-weight:700">SkillForge</strong>
                <span style="color:#53627a">with Devub</span>
              </td>
            </tr></table>
          </td></tr>
          <tr><td style="padding:30px;font-family:'Poppins',Arial,Helvetica,sans-serif">
            <p style="margin:0;color:#45536a;font-size:13px;line-height:1.7">Hi ${safeName},</p>
            <h1 style="margin:14px 0 0;color:#141b2a;font-family:'Poppins',Arial,Helvetica,sans-serif;font-size:28px;line-height:1.22;letter-spacing:-.7px;font-weight:700">You’re in. Let’s build something great.</h1>
            <p style="margin:16px 0 0;color:#45536a;font-size:13px;line-height:1.9">Welcome to SkillForge with Devub. You’ve taken the first step toward learning by doing—and we’re excited to have you here.</p>
            <img src="cid:skillforge-brand-guideline" width="540" alt="Build. Refine. Advance. — SkillForge with Devub" style="display:block;width:100%;max-width:540px;height:auto;margin:22px auto 0;border:0;border-radius:10px">
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-top:24px;border:1px solid #dce5f5;border-radius:12px;background:#edf2f8">
              <tr><td style="padding:20px 22px;font-family:'Poppins',Arial,Helvetica,sans-serif">
                <div style="color:#182338;font-size:14px;line-height:1.5;font-weight:700">Your learning journey is better together.</div>
                <p style="margin:8px 0 0;color:#45536a;font-size:12px;line-height:1.8">Join other learners, ask questions, and stay in the loop as you grow your skills.</p>
                <div style="margin-top:18px">
                  <a href="${safeCommunityUrl}" style="display:block;padding:13px 16px;border-radius:7px;background:#1466ff;color:#fff;text-align:center;text-decoration:none;font-family:'Poppins',Arial,Helvetica,sans-serif;font-size:13px;font-weight:700">${communityCta}</a>
                </div>
                <p style="margin:10px 0 0;color:#53627a;text-align:center;font-size:10px;line-height:1.6">${communityCaption}</p>
              </td></tr>
            </table>
            <p style="margin:22px 0 0;color:#182338;font-size:11px;line-height:1.9">We’ll be sharing practical learning tips and updates along the way. For now, say hello in the group—we’d love to meet you.</p>
            <p style="margin:22px 0 0;color:#45536a;font-size:11px;line-height:1.9">See you there,<br><strong style="color:#182338">Devub</strong><br>SkillForge with Devub</p>
          </td></tr>
          <tr><td align="center" style="padding:20px 24px;background:#f7f9fc;border-top:1px solid #e8edf4">
            <p style="margin:0;color:#53627a;font-family:'Poppins',Arial,Helvetica,sans-serif;font-size:10px;line-height:1.7">Keep learning with SkillForge with Devub</p>
            <p style="margin:8px 0 0;color:#53627a;font-family:'Poppins',Arial,Helvetica,sans-serif;font-size:10px;line-height:1.7">You’re receiving this email because you joined SkillForge with Devub.</p>
          </td></tr>
        </table>
      </td></tr>
    </table>
  </body>
</html>`,
    }),
  });
  if (!response.ok) return { sent: false, warning: await response.text() };
  return { sent: true };
}

app.get("/api/health", (_req, res) => res.json({ ok: true }));

app.post("/api/auth/login", async (req, res) => {
  if (!requireConfig(res)) return;
  const email = String(req.body?.email || "")
    .trim()
    .toLowerCase();
  const password = String(req.body?.password || "");
  if (email !== adminEmail || !(await bcrypt.compare(password, adminPasswordHash))) {
    return res.status(401).json({ error: "Invalid admin email or password." });
  }
  const token = jwt.sign({ email, role: "admin" }, jwtSecret, {
    expiresIn: "8h",
  });
  res.json({ token, admin: { email, role: "admin" } });
});

app.post("/api/registrations", async (req, res) => {
  if (!requireConfig(res)) return;
  const name = String(req.body?.name || "").trim();
  const email = String(req.body?.email || "")
    .trim()
    .toLowerCase();
  const track = String(req.body?.track || "").trim();
  const experience = String(req.body?.experience || "").trim();
  if (!name || !email || !track || !experience || !/^\S+@\S+\.\S+$/.test(email)) {
    return res.status(400).json({
      error: "Name, valid email, track, and experience are required.",
    });
  }
  const { data, error } = await supabase
    .from("registrations")
    .insert({ name, email, track, experience })
    .select("id,name,email,track,experience,created_at")
    .single();
  if (error?.code === "23505") {
    return res.status(409).json({
      error:
        "This email is already registered. Please check your inbox for the information we sent you.",
    });
  }
  if (error)
    return res.status(500).json({ error: "Could not save registration.", detail: error.message });
  let emailResult;
  try {
    emailResult = await sendRegistrationEmail({
      ...data,
      registeredAt: data.created_at,
    });
  } catch (emailError) {
    emailResult = {
      sent: false,
      warning: emailError instanceof Error ? emailError.message : "Email delivery failed.",
    };
    console.error("Registration email failed:", emailError);
  }
  res.status(201).json({
    registration: { ...data, registeredAt: data.created_at },
    emailSent: emailResult.sent,
    emailWarning: emailResult.warning,
  });
});

app.post("/api/registrations/resend-confirmation", async (req, res) => {
  if (!requireConfig(res)) return;
  const email = String(req.body?.email || "")
    .trim()
    .toLowerCase();
  if (!/^\S+@\S+\.\S+$/.test(email)) {
    return res.status(400).json({ error: "Enter a valid email address." });
  }
  const { data, error } = await supabase
    .from("registrations")
    .select("id,name,email,track,experience,created_at")
    .eq("email", email)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (error) return res.status(500).json({ error: "Could not find the registration." });
  if (!data) return res.status(404).json({ error: "No registration was found for this email." });
  try {
    const result = await sendRegistrationEmail({ ...data, registeredAt: data.created_at });
    if (!result.sent)
      return res.status(503).json({ error: result.warning || "Email delivery is not configured." });
    res.json({ emailSent: true });
  } catch (emailError) {
    console.error("Confirmation resend failed:", emailError);
    res
      .status(502)
      .json({ error: "We could not resend the confirmation email. Please try again." });
  }
});

app.get("/api/registrations", auth, async (_req, res) => {
  if (!requireConfig(res)) return;
  const pageSize = 500;
  const data = [];
  for (let offset = 0; ; offset += pageSize) {
    const { data: page, error } = await supabase
      .from("registrations")
      .select("id,name,email,track,experience,created_at")
      .order("created_at", { ascending: false })
      .order("id", { ascending: true })
      .range(offset, offset + pageSize - 1);
    if (error)
      return res
        .status(500)
        .json({ error: "Could not load registrations.", detail: error.message });
    if (!page) return res.status(500).json({ error: "No registration data was returned." });
    data.push(...page);
    if (page.length < pageSize) break;
  }
  res.json({
    registrations: data.map((item) => ({
      ...item,
      registeredAt: item.created_at,
    })),
  });
});

app.listen(port, () => console.log(`SkillForge API listening on http://localhost:${port}`));
