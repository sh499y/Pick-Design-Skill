#!/usr/bin/env node
/**
 * Minimal client for the Penpot MCP server (streamable HTTP), for running generated snippets
 * without an MCP-aware chat client.
 *
 *   node scripts/penpot-mcp.mjs tools
 *   node scripts/penpot-mcp.mjs call high_level_overview
 *   node scripts/penpot-mcp.mjs exec snippet.js
 *   node scripts/export-design.mjs --preset 20 --format penpot --step board | node scripts/penpot-mcp.mjs exec -
 *
 * Server URL: $PENPOT_MCP_URL, or the "penpot" entry in ~/.cursor/mcp.json.
 */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { die } from "./lib/cli.mjs";

function serverUrl() {
  if (process.env.PENPOT_MCP_URL) return process.env.PENPOT_MCP_URL;
  const cfg = path.join(os.homedir(), ".cursor", "mcp.json");
  const url = fs.existsSync(cfg) ? JSON.parse(fs.readFileSync(cfg, "utf8")).mcpServers?.penpot?.url : null;
  if (!url) die("Set PENPOT_MCP_URL or add a \"penpot\" server with a url to ~/.cursor/mcp.json");
  return url;
}

function parseBody(text) {
  const t = text.trim();
  if (t.startsWith("{")) return JSON.parse(t);
  const data = t
    .split("\n")
    .filter((l) => l.startsWith("data:"))
    .map((l) => l.slice(5).trim())
    .filter(Boolean);
  for (const d of data.reverse()) {
    const msg = JSON.parse(d);
    if (msg.id !== undefined) return msg;
  }
  return data.length ? JSON.parse(data[0]) : null;
}

export async function connect(url = serverUrl()) {
  let session = null;
  let id = 0;
  const post = async (body) => {
    const res = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json, text/event-stream",
        ...(session ? { "Mcp-Session-Id": session } : {}),
      },
      body: JSON.stringify(body),
    });
    session ??= res.headers.get("mcp-session-id");
    const text = await res.text();
    if (!res.ok) throw new Error(`HTTP ${res.status}: ${text.slice(0, 300)}`);
    return text ? parseBody(text) : null;
  };
  const request = async (method, params) => {
    const msg = await post({ jsonrpc: "2.0", id: ++id, method, params });
    if (msg?.error) throw new Error(`${method}: ${msg.error.message}`);
    return msg?.result;
  };
  await request("initialize", { protocolVersion: "2025-06-18", capabilities: {}, clientInfo: { name: "grid-systems-cli", version: "1" } });
  await post({ jsonrpc: "2.0", method: "notifications/initialized" });
  return {
    tools: () => request("tools/list", {}),
    call: (name, args = {}) => request("tools/call", { name, arguments: args }),
  };
}

const textOf = (result) =>
  (result?.content ?? []).map((c) => (c.type === "text" ? c.text : `[${c.type}${c.mimeType ? " " + c.mimeType : ""}]`)).join("\n");

const isMain = process.argv[1] && path.resolve(process.argv[1]) === path.resolve(new URL(import.meta.url).pathname);
if (isMain) {
  const [cmd, a, b] = process.argv.slice(2);
  if (!cmd || cmd === "--help") {
    console.log("Usage: node scripts/penpot-mcp.mjs tools | call <tool> [json-args] | exec <file|-> | export <shapeId> <out.png>");
    process.exit(cmd ? 0 : 1);
  }
  try {
    const mcp = await connect();
    if (cmd === "tools") {
      const { tools } = await mcp.tools();
      for (const t of tools) console.log(`${t.name}: ${(t.description ?? "").split("\n")[0]}\n  args: ${JSON.stringify(t.inputSchema?.properties ?? {})}`);
    } else if (cmd === "call") {
      const res = await mcp.call(a, b ? JSON.parse(b) : {});
      console.log(textOf(res));
      if (res?.isError) process.exit(1);
    } else if (cmd === "exec") {
      const code = a === "-" || !a ? fs.readFileSync(0, "utf8") : fs.readFileSync(a, "utf8");
      const res = await mcp.call("execute_code", { code });
      console.log(textOf(res));
      if (res?.isError) process.exit(1);
    } else if (cmd === "export") {
      if (!a || !b) die("Usage: export <shapeId|selection|page> <out.png>");
      const res = await mcp.call("export_shape", { shapeId: a, format: "png" });
      const img = (res?.content ?? []).find((c) => c.type === "image");
      if (!img) die(textOf(res) || "No image returned");
      fs.writeFileSync(b, Buffer.from(img.data, "base64"));
      console.log(`Wrote ${b}`);
    } else die(`Unknown command ${cmd}`);
  } catch (e) {
    die(e.message);
  }
}
