import { createHash } from "node:crypto";
import { mkdir, open, unlink } from "node:fs/promises";
import { homedir } from "node:os";
import { join } from "node:path";

const cache = join(homedir(), "Library", "Caches", "naver-smartplace-setup", "actions");

// 같은 고객 작업의 재실행 여부를 네이버 화면과 로컬 제출 기록 양쪽에서 확인한다.
export async function actionOnce({ place, operation, target, intent, inspect, submit, directory = cache }) {
  const parts = [place, operation, target, intent];
  if (parts.some(value => typeof value !== "string" || !value.trim())) {
    throw new TypeError("업체, 작업 종류, 대상, 변경 내용을 각각 지정해야 합니다.");
  }
  if (typeof inspect !== "function" || typeof submit !== "function") {
    throw new TypeError("현재 상태를 읽는 함수와 한 번 제출하는 함수가 필요합니다.");
  }
  const read = async () => {
    const result = await inspect();
    if (!["ready", "done", "unknown"].includes(result)) {
      throw new TypeError("inspect 결과는 ready, done, unknown 중 하나여야 합니다.");
    }
    return result;
  };
  const first = await read();
  if (first === "done") return "already-done";
  if (first !== "ready") return "needs-review";

  // 원문, 예약번호, 수신자 및 사진 경로는 디스크에 기록하지 않는다.
  const id = createHash("sha256").update(JSON.stringify(parts)).digest("hex");
  await mkdir(directory, { recursive: true, mode: 0o700 });
  const markerPath = join(directory, id);
  let marker;
  try {
    marker = await open(markerPath, "wx", 0o600);
  } catch (error) {
    if (error.code === "EEXIST") return (await read()) === "done" ? "already-done" : "needs-review";
    throw error;
  }
  await marker.close();
  // 동시에 화면 상태가 바뀌었으면 제출하지 않는다.
  let before;
  try {
    before = await read();
  } catch (error) {
    await unlink(markerPath);
    throw error;
  }
  if (before !== "ready") {
    await unlink(markerPath);
    return before === "done" ? "already-done" : "needs-review";
  }
  try {
    await submit();
  } catch {
    // 클릭 직후 연결이 끊겨도 서버에는 이미 반영되었을 수 있다.
  }
  try {
    return (await read()) === "done" ? "verified" : "needs-review";
  } catch {
    return "needs-review";
  }
}
