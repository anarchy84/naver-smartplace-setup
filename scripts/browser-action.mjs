import { actionOnce } from "./action-once.mjs";
import { photoFiles } from "./photo-files.mjs";

// 현재 화면에서 확인한 CSS와 기대값을 사용한다. 같은 이름의 다른 지점이나 채팅방을 제외한다.
export function matchesView(view) {
  if (location.href !== view.url || !view.markers.length) return false;
  const visible = element => {
    if (!element.getClientRects().length) return false;
    for (let parent = element; parent; parent = parent.parentElement) {
      const style = getComputedStyle(parent);
      if (style.visibility !== "visible" || style.display === "none" || Number(style.opacity) === 0) return false;
    }
    return true;
  };
  const roots = document.querySelectorAll(view.scope);
  if (roots.length !== 1) return false;
  const root = roots[0];
  if (root === document.body || root === document.documentElement || !visible(root)) return false;
  if (view.control) {
    const targets = root.querySelectorAll(view.control.selector);
    if (targets.length !== 1 || targets[0].matches(":disabled,[aria-disabled=true]")) return false;
    if (view.control.kind === "click" && !visible(targets[0])) return false;
    if (view.control.kind === "upload" && !targets[0].matches('input[type=file]')) return false;
  }
  return view.markers.every(marker => {
    const elements = Array.from(root.querySelectorAll(marker.css)).filter(element => {
      if (!visible(element)) return false;
      const value = marker.field === "value" ? element.value : element.innerText;
      return typeof value === "string" && value.trim() === marker.text;
    });
    return elements.length === (marker.count ?? 1);
  });
}

// 초안 입력 후 마지막 확정 버튼 또는 파일 선택 즉시 저장되는 입력란에 사용한다.
export async function runBrowserAction(page, plan, options = {}) {
  const { before, after, action } = plan;
  for (const view of [before, after]) {
    const url = new URL(view.url);
    if (url.protocol !== "https:" || !(url.hostname === "naver.com" || url.hostname.endsWith(".naver.com"))) {
      throw new Error("네이버 관리 화면 주소를 지정합니다.");
    }
    if (typeof view.scope !== "string" || !view.scope.trim()) throw new Error("예약 건·대화방·앨범의 고유 CSS 범위가 필요합니다.");
    if (!Array.isArray(view.markers) || new Set(view.markers.map(m => m.css)).size < 2 || view.markers.some(m =>
      !m.css || !m.text?.trim() || ![undefined, "text", "value"].includes(m.field)
      || (m.count !== undefined && (!Number.isInteger(m.count) || m.count < 1)))) {
      throw new Error("작업 대상과 상태를 나타내는 가시적인 화면 값이 각각 필요합니다.");
    }
  }
  if (action.kind !== "click" && action.kind !== "upload") throw new Error("지원하는 조작은 click, upload입니다.");
  if (typeof action.selector !== "string" || !action.selector.trim()) throw new Error("화면에서 확인한 선택자가 필요합니다.");
  if (typeof plan.key?.intent !== "string" || !plan.key.intent.trim()) throw new Error("요청한 변경 내용이 필요합니다.");
  const images = action.kind === "upload" ? await photoFiles(action.paths) : null;
  const control = { selector: action.selector, kind: action.kind };
  const scopedSelector = `:is(${before.scope}) :is(${action.selector})`;
  let didSubmit = false;
  const result = await actionOnce({
    ...plan.key,
    intent: images ? JSON.stringify([plan.key.intent, images.hashes]) : plan.key.intent,
    directory: options.directory,
    inspect: async () => {
      if (await page.evaluate(matchesView, after)) return "done";
      return (await page.evaluate(matchesView, { ...before, control })) ? "ready" : "unknown";
    },
    submit: async () => {
      didSubmit = true;
      if (images) await page.setInputFiles(scopedSelector, images.files);
      else await page.click(scopedSelector, { label: "확인한 항목 하나 제출" });
      await page.waitForFunction(matchesView, after, { timeout: 10000 });
    },
  });
  if (options.verifySaved) {
    try {
      if ((await options.verifySaved(page)) === true) return didSubmit ? "verified" : "already-done";
    } catch {
      // 재조회 실패 후 제출을 반복하지 않는다.
    }
    return "needs-review";
  }
  return result === "needs-review" ? result : "observed";
}
