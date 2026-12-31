import { execFileSync } from "node:child_process";

const norm = (p: string) => p.replace(/\\/g, "/");

const HISTORY_PATHSPEC = "src/content";

let cached: Map<string, Date> | null = null;

/**
 * 掃描一次 git log，建立「現行檔案路徑 → 首次新增時間（最早 author timestamp）」對照表。
 * 沿著 git rename（R）追回搬移前的新增時間。
 */
function buildGitDatePublished(): Map<string, Date> {
  const earliestMs = new Map<string, number>();
  const alias = new Map<string, string>();

  let stdout: string;
  try {
    stdout = execFileSync(
      "git",
      [
        "-c",
        "core.quotePath=false",
        "log",
        "--format=t:%at",
        "--name-status",
        "-M",
        "--relative",
        "--",
        HISTORY_PATHSPEC,
      ],
      { encoding: "utf8", windowsHide: true, maxBuffer: 64 * 1024 * 1024 }
    );
  } catch (error) {
    console.warn(
      "[git-date-published] git log 失敗，TechArticle 不會有 datePublished：",
      error
    );
    return new Map();
  }

  const record = (filePath: string, ms: number) => {
    const prev = earliestMs.get(filePath);
    if (prev === undefined || ms < prev) {
      earliestMs.set(filePath, ms);
    }
  };

  let currentMs: number | null = null;
  for (const raw of stdout.split("\n")) {
    const line = raw.endsWith("\r") ? raw.slice(0, -1) : raw;
    if (line.startsWith("t:")) {
      const sec = Number(line.slice(2));
      currentMs = Number.isFinite(sec) ? sec * 1e3 : null;
      continue;
    }
    if (currentMs === null || !line.includes("\t")) continue;

    const parts = line.split("\t");
    const status = parts[0];
    if (status === "D") continue;

    if (status.startsWith("R") && parts.length >= 3) {
      const oldPath = norm(parts[1]);
      const newPath = norm(parts[2]);
      const target = alias.get(newPath) ?? newPath;
      alias.set(oldPath, target);
      record(target, currentMs);
      continue;
    }

    const filePath = norm(parts[parts.length - 1]);
    if (!filePath) continue;
    const target = alias.get(filePath) ?? filePath;
    record(target, currentMs);
  }

  const result = new Map<string, Date>();
  for (const [filePath, ms] of earliestMs) {
    result.set(filePath, new Date(ms));
  }
  return result;
}

/**
 * 取得指定檔案在 git 歷史中首次加入的時間；找不到（例如尚未 commit 的新檔）回傳 undefined。
 */
export function getGitDatePublished(
  filePath: string | undefined
): Date | undefined {
  if (!filePath) return undefined;
  cached ??= buildGitDatePublished();
  return cached.get(norm(filePath));
}
