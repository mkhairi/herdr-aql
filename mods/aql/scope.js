// Which AQL project a folder belongs to, by AQL's own capture rule: the nearest `.aql-scope` at or
// above it (its first non-blank line), else the folder's name. No Herdr imports: main.js passes
// readText in, so it reads on the focused space's machine.
const NONE = { project: null, via: null, path: null };

export async function resolveScope(cwd, readText) {
  // A Windows folder: "C:\a\b", or on a share, "\\server\share\a". Its root isn't a folder name.
  const win = /^([A-Za-z]:|[\\/]{2}[^\\/]+[\\/][^\\/]+)(?=[\\/]|$)/.exec(cwd ?? "");
  const root = win ? win[1].replaceAll("\\", "/") : "";
  const parts = (win ? cwd.slice(root.length).split(/[\\/]/) : String(cwd ?? "").split("/")).filter(Boolean);
  if (!cwd || !parts.length) return NONE;
  for (let n = parts.length; n >= 0; n--) {
    const path = `${root}/${parts.slice(0, n).join("/")}${n ? "/" : ""}.aql-scope`;
    // readText gives null for a missing file; a rejection is a real failure (an unreachable
    // machine), and guessing the folder name then would show the wrong project as if right.
    const text = await readText(path);
    const project = String(text ?? "").split("\n").map((l) => l.trim()).find(Boolean);
    if (project) return { project, via: "file", path };
  }
  return { project: parts[parts.length - 1], via: "folder", path: null };
}
