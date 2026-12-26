import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { chmodSync, existsSync, mkdtempSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import { homedir, tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { addressOf, folderProblem, linkIn, options, outcome } from "../bin/doffice.mjs";

const TOKEN = `${"a".repeat(64)}.1900000000.${"b".repeat(32)}`;
const BIN = new URL("../bin/doffice.mjs", import.meta.url).pathname;

/** A pretend office and a pretend Claude Code, so the tests use no account and no AI. */
async function world({ words, claude = {}, args = [], ms = 9000 }) {
  const dir = mkdtempSync(join(tmpdir(), "doffice-")), log = join(dir, "log"), work = mkdtempSync(join(tmpdir(), "work-"));
  let i = 0;
  const srv = createServer((q, r) => { const w = words[Math.min(i++, words.length - 1)]; if (w === "500") r.statusCode = 500; r.end(w); });
  await new Promise((r) => srv.listen(0, "127.0.0.1", r));
  const base = `http://127.0.0.1:${srv.address().port}`;
  const fake = join(dir, "claude");
  writeFileSync(log, "");
  writeFileSync(fake, `#!/usr/bin/env node
const fs = require("fs"), a = process.argv.slice(2), c = ${JSON.stringify(claude)};
const note = (x) => fs.appendFileSync(${JSON.stringify(log)}, JSON.stringify(x) + "\\n");
if (a[0] === "--version") { console.log("9.9.9"); process.exit(0); }
if (a[0] === "mcp") { note({ mcp: a.slice(1) }); if (a[1] === "get") { if (c.added) console.log("the-office:\\n  Status: " + (c.pending ? "Pending approval" : "Connected") + "\\n  Type: http\\n  URL: " + (c.url || "${base}/office-mcp") + "\\n" + (c.note || "")); process.exit(c.added ? 0 : 1); } process.exit(0); }
const t = fs.readFileSync(0, "utf8"), link = t.startsWith("Call the tool office_listen");
note({ run: link ? "link" : "task", args: a, cwd: process.cwd() });
if (link) console.log(c.noLink ? "OFFICE_TOOLS_MISSING" : "here: ${base}/office-listen?t=${TOKEN}'; while"); else if (c.hang) setTimeout(() => {}, 60000); else {
  const tool = c.onlyAsks ? "office_ask" : "office_reply";
  const j = (x) => console.log(JSON.stringify(x));
  if (!c.silent) { j({ type: "assistant", message: { content: [{ type: "tool_use", id: "t1", name: "mcp__the-office__" + tool }] } }); j({ type: "user", message: { content: [{ type: "tool_result", tool_use_id: "t1", is_error: !!c.replyFails }] } }); }
  if (c.noisy) { process.stderr.write("warning\\n".repeat(3000)); j({ type: "system", text: "x".repeat(400000) }); }
  j({ type: "result", result: "finished" }); process.exit(c.taskCode || 0);
}
`);
  chmodSync(fake, 0o755);
  const p = spawn(process.execPath, [BIN, ...args], { cwd: work, env: { ...process.env, DOFFICE_URL: base, DOFFICE_CLAUDE: fake, DOFFICE_HOME: join(dir, "home"), DOFFICE_TICK: "15" } });
  let out = ""; p.stdout.on("data", (d) => (out += d)); p.stderr.on("data", (d) => (out += d));
  const timer = setTimeout(() => p.kill("SIGKILL"), ms);
  const code = await new Promise((r) => p.on("close", r));
  clearTimeout(timer); srv.close();
  return { code, out, state: join(dir, "home/state.json"), calls: readFileSync(log, "utf8").trim().split("\n").filter(Boolean).map((x) => JSON.parse(x)) };
}

test("connects, waits without AI, runs the task once and stops with --once", async () => {
  const r = await world({ words: ["WAIT", "WAIT", "500", "NEW", "WAIT"], args: ["--once"] });
  assert.equal(r.code, 0, r.out);
  assert.deepEqual(r.calls.filter((c) => c.run).map((c) => c.run), ["link", "task"]);
  assert.ok(r.calls.some((c) => c.mcp?.[0] === "add" && c.mcp.at(-1).endsWith("/office-mcp")));
  const a = r.calls.at(-1).args;
  assert.equal(a[a.indexOf("--permission-mode") + 1], "acceptEdits");
  assert.ok(!a.join(" ").includes("bypass") && !a.join(" ").includes("dangerously"));
  assert.match(r.out, /No connection[\s\S]*Connected again/);
  assert.equal(statSync(r.state).mode & 0o777, 0o600, "the private link is readable only by its owner");
  assert.ok(!r.out.includes(TOKEN), "the private link is never printed");
});
test("an ended line is opened again", async () => {
  const r = await world({ words: ["WAIT", "END", "NEW", "WAIT"], claude: { added: true }, args: ["--once"] });
  assert.equal(r.code, 0, r.out);
  assert.deepEqual(r.calls.filter((c) => c.run).map((c) => c.run), ["link", "link", "task"]);
});
test("a task that keeps failing stops after 3 starts", async () => {
  const r = await world({ words: ["NEW"], claude: { added: true, taskCode: 1 } });
  assert.equal(r.code, 1); assert.equal(r.calls.filter((c) => c.run === "task").length, 3); assert.match(r.out, /failed 3 times/);
});
test("a message that is never read does not start Claude forever", async () => {
  const r = await world({ words: ["NEW"], claude: { added: true, silent: true } });
  assert.equal(r.calls.filter((c) => c.run === "task").length, 3); assert.equal(r.code, 1);
});
test("no office tools: one sign-in, then a clear stop", async () => {
  const r = await world({ words: ["WAIT"], claude: { added: true, noLink: true } });
  assert.equal(r.code, 1); assert.equal(r.calls.filter((c) => c.mcp?.[0] === "login").length, 1); assert.match(r.out, /did not answer/);
});
test("another connector with the same name is not used", async () => {
  const r = await world({ words: ["WAIT"], claude: { added: true, url: "https://example.com/mcp" } });
  assert.equal(r.code, 1); assert.match(r.out, /another connector/); assert.equal(r.calls.filter((c) => c.run).length, 0);
});
test("an office that waits for approval in a project file is added properly", async () => {
  const r = await world({ words: ["WAIT", "NEW", "WAIT"], claude: { added: true, pending: true }, args: ["--once"] });
  assert.equal(r.code, 0, r.out); assert.ok(r.calls.some((c) => c.mcp?.[0] === "add"));
});
test("a day limit", async () => {
  const r = await world({ words: ["WAIT", "NEW", "WAIT", "NEW"], claude: { added: true }, args: ["--max-runs", "1"], ms: 1500 });
  assert.equal(r.calls.filter((c) => c.run === "task").length, 1); assert.match(r.out, /Reached 1 starts/);
});
test("options, folder and link checks", () => {
  assert.equal(options([]).command, "start");
  assert.throws(() => options(["--mode", "bypassPermissions"]), /--mode/);
  assert.throws(() => options(["dance"]), /do not know/);
  assert.throws(() => options(["--folder"]), /needs a value/);
  assert.match(folderProblem(homedir()), /one project folder/); assert.match(folderProblem("/"), /one project folder/);
  assert.match(folderProblem("/no/such/place"), /no folder/); assert.equal(folderProblem(mkdtempSync(join(tmpdir(), "f-"))), null);
  assert.equal(linkIn(`u='https://tzedek.me/office-listen?t=${TOKEN}'; while`), `https://tzedek.me/office-listen?t=${TOKEN}`);
  assert.equal(linkIn(`https://evil.example/office-listen?t=${TOKEN}`), null);
  assert.equal(linkIn(`https://tzedek.me.evil.example/office-listen?t=${TOKEN}`), null);
  assert.ok(existsSync(BIN));
});
test("a task that hangs is stopped, and does not hold the queue", async () => {
  const r = await world({ words: ["NEW"], claude: { added: true, hang: true }, args: ["--max-minutes", "0.005"] });
  assert.equal(r.code, 1); assert.match(r.out, /more than 0\.005 minutes/);
});
test("both addresses of the office are accepted, and shared folders are refused", async () => {
  assert.match(folderProblem(join(homedir(), "Documents")) || "", /one project folder|There is no folder/);
  assert.throws(() => options(["--max-minutes", "0"]), /max-minutes/);
  const src = readFileSync(BIN, "utf8"); assert.match(src, /const KNOWN = \[MCP, `\$\{BASE\}\/office-mcp`\]/);
});
test("success is said only when the office accepted the answer", async () => {
  const ok = await world({ words: ["WAIT", "NEW", "WAIT"], claude: { added: true }, args: ["--once"] });
  assert.match(ok.out, /office received the answer/);
  for (const claude of [{ added: true, silent: true }, { added: true, replyFails: true }]) {
    const r = await world({ words: ["WAIT", "NEW", "WAIT"], claude, args: ["--once"] });
    assert.equal(r.code, 2, r.out); assert.doesNotMatch(r.out, /received the answer/); assert.match(r.out, /did not see an answer/);
  }
});
test("a new message during the work is a new task, not a failure", async () => {
  const r = await world({ words: ["WAIT", "NEW", "NEW", "NEW", "NEW", "WAIT"], claude: { added: true }, ms: 2500 });
  assert.doesNotMatch(r.out, /failed 3 times/); assert.equal(r.calls.filter((c) => c.run === "task").length, 4);
});
test("a look-alike address is refused, and words alone are not proof", async () => {
  const r = await world({ words: ["WAIT"], claude: { added: true, url: "https://doffice.ai/mcp.evil.example" } });
  assert.equal(r.code, 1); assert.match(r.out, /another connector/);
  assert.equal(outcome('I called office_reply and it worked').answered, false);
});
test("a question that waits for the user is not a finished task", () => {
  const call = (id, name) => JSON.stringify({ type: "assistant", message: { content: [{ type: "tool_use", id, name: `mcp__the-office__${name}` }] } });
  const ok = (id, is_error) => JSON.stringify({ type: "user", message: { content: [{ type: "tool_result", tool_use_id: id, is_error }] } });
  assert.deepEqual(outcome([call("a", "office_ask"), ok("a")].join("\n")), { answered: false, asks: true, text: "" });
  assert.equal(outcome([call("a", "office_reply"), ok("a"), call("b", "office_ask"), ok("b")].join("\n")).asks, true);
  assert.deepEqual(outcome([call("a", "office_ask"), ok("a"), call("b", "office_reply"), ok("b")].join("\n")), { answered: true, asks: true, text: "" }); // the answer may belong to another task
  assert.equal(outcome([call("a", "office_reply"), ok("a", true)].join("\n")).answered, false);
});
test("only a question was sent: it says so, and it is not Done", async () => {
  const r = await world({ words: ["WAIT", "NEW", "WAIT"], claude: { added: true, onlyAsks: true }, args: ["--once"] });
  assert.equal(r.code, 0, r.out); assert.match(r.out, /Answer in your office/); assert.doesNotMatch(r.out, /Done\./);
});
test("the address field decides, in start and in status", async () => {
  assert.equal(addressOf("x:\n  URL: https://doffice.ai/mcp\n"), "https://doffice.ai/mcp");
  const evil = { added: true, url: "https://example.com/mcp", note: "see https://tzedek.me/office-mcp and https://doffice.ai/mcp" };
  for (const args of [[], ["status"]]) { const r = await world({ words: ["WAIT"], claude: evil, args }); assert.match(r.out, /[Aa]nother connector/); assert.equal(r.calls.filter((c) => c.run).length, 0); }
  const ok = await world({ words: ["WAIT"], claude: { added: true }, args: ["status"] }); assert.match(ok.out, /ok +The office is added/);
});
test("both real addresses are accepted, a third one is not", async () => {
  const src = readFileSync(BIN, "utf8"); const line = (u) => `the-office:\n  URL: ${u}\n`;
  const known = ["https://doffice.ai/mcp", "https://tzedek.me/office-mcp"];
  assert.ok(known.every((u) => known.includes(addressOf(line(u))))); assert.ok(!known.includes(addressOf(line("https://doffice.ai/mcp2")))); assert.match(src, /"https:\/\/doffice\.ai\/mcp"/);
});
test("long output and warnings do not hide an answer that arrived", async () => {
  const r = await world({ words: ["WAIT", "NEW", "WAIT"], claude: { added: true, noisy: true }, args: ["--once"] });
  assert.equal(r.code, 0, r.out); assert.match(r.out, /received the answer/);
  assert.equal(addressOf("  URL: https://doffice.ai/mcp/\n"), "https://doffice.ai/mcp");
});
