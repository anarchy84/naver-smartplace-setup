import { createHash } from "node:crypto";
import { createReadStream } from "node:fs";
import { stat } from "node:fs/promises";
import { isAbsolute } from "node:path";

// 같은 업로드 위치에 올릴 파일만 한 번에 넘긴다. 첫 파일의 순서를 유지한다.
export async function photoFiles(paths) {
  if (!Array.isArray(paths) || !paths.length) throw new TypeError("사진 경로 목록이 필요합니다.");
  const files = [];
  const hashes = [];
  const duplicates = [];
  const seen = new Map();
  for (const path of paths) {
    if (typeof path !== "string" || !isAbsolute(path)) throw new TypeError("사진은 절대 경로로 지정합니다.");
    const info = await stat(path);
    if (!info.isFile() || !info.size) throw new Error("비어 있거나 일반 파일이 아닌 사진이 있습니다.");
    const hash = createHash("sha256");
    for await (const chunk of createReadStream(path)) hash.update(chunk);
    const digest = hash.digest("hex");
    if (seen.has(digest)) {
      duplicates.push({ file: path, sameAs: seen.get(digest) });
    } else {
      seen.set(digest, path);
      files.push(path);
      hashes.push(digest);
    }
  }
  return { files, hashes, duplicates };
}
