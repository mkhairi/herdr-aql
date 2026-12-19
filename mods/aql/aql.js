// Runs the `aql` CLI on a machine and reads its JSON. Every call names its project, because the
// bare CLI ignores `.aql-scope`. Nothing here throws: each call resolves to
//   { ok: true, data } or { ok: false, kind: "unreachable" | "missing" | "failed", error }.
// No Herdr imports: main.js passes Herdr's exec in.

const lastLine = (s) => String(s ?? "").trim().split("\n").pop() ?? "";

// Windows sets no HOME, and aql finds its config through it. Git's env sets it without a shell, so
// a search's text is never parsed as a command. MSYS_NO_PATHCONV keeps "/text" from becoming a path.
const GIT_ENV = "C:/Program Files/Git/usr/bin/env.exe";
// Git's programs expand an unquoted "@file", glob or quote into other arguments, and split at
// control characters. A project name can come from a cloned repo's .aql-scope. An argument with a
// space is quoted and stays whole.
const CONTROL = /[\x00-\x1f\x7f]/;
const expands = (arg) => CONTROL.test(arg) || (!arg.includes(" ") && /^[@~]|[*?[\]{}'"]/.test(arg));

// winHome: the home folder when this computer runs Windows, else null. Other machines use `sh`.
export function createAql({ exec, on, winHome = null }) {
  let home = null;
  const win = !on && winHome ? winHome.replaceAll("\\", "/") : null;
  const where = on ?? (win ? "this PC" : "this Mac");
  const missing = { ok: false, kind: "missing", error: `aql isn't installed on ${where}` };

  // The machine's own home: a remote machine's isn't this Mac's.
  async function aqlPath() {
    if (!home) {
      const r = await exec("sh", ["-c", 'printf %s "$HOME"'], { on });
      home = r.stdout.trim();
    }
    return `${home}/.local/bin/aql`;
  }

  // action: a write, which may print plain text on success; reads must return JSON.
  async function call(args, timeout = 30000, action = false) {
    let path, r;
    try {
      if (win) {
        const bad = args.find(expands);
        if (bad) return { ok: false, kind: "failed", error: `Can't pass ${JSON.stringify(bad)} to aql on Windows: rename the project without @ ~ * ? [ ] { }, quotes or control characters` };
        path = GIT_ENV;
        args = [`HOME=${win}`, "MSYS_NO_PATHCONV=1", `${win}/.local/bin/aql.exe`, ...args];
      } else path = await aqlPath();
    } catch (e) {
      return { ok: false, kind: "machine", error: `Couldn't reach ${where}: ${e?.message ?? e}` };
    }
    try {
      r = await exec(path, args, { on, timeout });
    } catch (e) {
      if (/time/i.test(String(e?.message ?? e))) return { ok: false, kind: "timeout", error: `aql timed out on ${where}` };
      return win ? { ok: false, kind: "missing", error: `Couldn't start ${GIT_ENV} (Git for Windows): ${e?.message ?? e}` } : missing;
    }
    if (r.code === 127) return missing;
    if (r.code !== 0) {
      const error = lastLine(r.stderr) || lastLine(r.stdout) || `aql exited ${r.code}`;
      return { ok: false, kind: /unreachable/i.test(r.stderr) ? "unreachable" : "failed", error };
    }
    try {
      return { ok: true, data: JSON.parse(r.stdout) };
    } catch {
      return action ? { ok: true, data: null } : { ok: false, kind: "failed", error: "aql returned something unexpected" };
    }
  }

  const scoped = (P, ...args) => call([...args, "--project", P, "--json"]);
  const act = (P, ...args) => call([...args, "--project", P, "--json"], 30000, true);
  return {
    briefing: (P) => call(["briefing", "--brief", "--project", P, "--json"]),
    handoffs: (P) => scoped(P, "handoff", "list"),
    dying: (P) => scoped(P, "dying"),
    retention: (P) => scoped(P, "retention"),
    pending: (P) => scoped(P, "pending"),
    retrieve: (P, q) => call(["retrieve", win ? `${q.replace(/[\x00-\x1f\x7f]/g, " ")} ` : q, "--project", P, "--json", "--top-k", "10"]),
    doctor: () => call(["doctor", "--json"], 60000),
    pin: (P, id) => act(P, "pin", id),
    unpin: (P, id) => act(P, "unpin", id),
    archive: (P, id) => act(P, "archive", id),
    approve: (P, id) => act(P, "approve", id),
    reject: (P, id) => act(P, "reject", id),
    accept: (P, id) => act(P, "handoff", "accept", id),
    cancel: (P, id) => act(P, "handoff", "cancel", id),
  };
}
