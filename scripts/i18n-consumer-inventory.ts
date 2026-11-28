import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import ts from "typescript";
import { messages } from "../src/lib/i18n/app-catalog";

// These keys are assembled from a fixed UI descriptor before translation.
const generatedConsumerKeys: readonly string[] = [
  "생성일 날짜를 입력해 주세요.", "생성일 범위의 종료 날짜를 입력해 주세요.", "생성일 범위의 시작 날짜가 종료 날짜보다 늦을 수 없습니다.",
  "최근 변경일 날짜를 입력해 주세요.", "최근 변경일 범위의 종료 날짜를 입력해 주세요.", "최근 변경일 범위의 시작 날짜가 종료 날짜보다 늦을 수 없습니다.",
];

export function unusedAppMessageKeys(root: string): string[] {
  const referenced = new Set(generatedConsumerKeys);
  for (const name of readdirSync(root, { recursive: true, encoding: "utf8" })) {
    if (!/\.tsx?$/.test(name) || /^(?:lib\/i18n\/catalogs|server)\//.test(name)) continue;
    const source = ts.createSourceFile(name, readFileSync(join(root, name), "utf8"), ts.ScriptTarget.Latest);
    function visit(node: ts.Node) {
      // Includes literal values passed through typed descriptors and label maps.
      if (ts.isStringLiteralLike(node) || ts.isJsxText(node)) referenced.add(node.text.trim());
      ts.forEachChild(node, visit);
    }
    visit(source);
  }
  return Object.keys(messages).filter(key => !referenced.has(key.trim()) || /^\[role="/.test(key)).sort();
}

if (process.argv.includes("--write")) {
  const source = unusedAppMessageKeys("src");
  writeFileSync("src/lib/i18n/unused-app-messages.json", JSON.stringify(source, null, 2) + "\n");
}
