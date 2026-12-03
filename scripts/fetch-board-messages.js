#!/usr/bin/env node
// public-board sync: fetch recent messages from the webhook channel.
// Reads bot token from openclaw.json at runtime; token is never printed.
const fs = require("fs");
const path = require("path");
const CFG = path.join(process.env.HOME, ".openclaw", "openclaw.json");
const CHANNEL_ID = "1577629675814125609";
let token = null;
try {
  const cfg = JSON.parse(fs.readFileSync(CFG, "utf8"));
  const ch = (cfg.channels && cfg.channels.discord) || cfg.discord || {};
  token = ch.token || ch.botToken || ch.bot_token || null;
} catch (e) {
  console.log(JSON.stringify({ error: "CFG_READ_FAILED", message: String(e && e.message) }));
  process.exit(0);
}
if (!token) {
  console.log(JSON.stringify({ error: "NO_TOKEN" }));
  process.exit(0);
}
const url = "https://discord.com/api/v10/channels/" + CHANNEL_ID + "/messages?limit=20";
fetch(url, { headers: { Authorization: "Bot " + token } }).then(function (r) {
  if (!r.ok) {
    console.log(JSON.stringify({ error: "HTTP_" + r.status }));
    process.exit(0);
  }
  return r.json();
}).then(function (msgs) {
  if (!msgs) return;
  const out = [];
  for (let i = 0; i < msgs.length; i++) {
    const m = msgs[i];
    out.push({
      id: m.id,
      timestamp: m.timestamp,
      author: (m.author && m.author.username) || "",
      bot: !!(m.author && m.author.bot),
      content: m.content || ""
    });
  }
  console.log(JSON.stringify(out, null, 1));
}).catch(function (e) {
  console.log(JSON.stringify({ error: "FETCH_FAILED", message: String(e && e.message) }));
});
