// 직접 만든 문제의 카테고리(수업 주제) 묶기 (node --experimental-strip-types)
import assert from "node:assert/strict";
import { buildCustomTypes, categoriesOf, cleanCat, exportJson, makeJjg, parseJson, parsePasted, toQuestion, type CustomQ } from "../src/lib/custom.ts";

assert.equal(cleanCat("  3단원   생태계 "), "3단원 생태계");
assert.equal(cleanCat("   "), undefined);
assert.equal(cleanCat(undefined), undefined);

const list: CustomQ[] = [
  { id: "a", q: "예전 문제", a: "답", e: "", l: 1 }, // 카테고리 없던 예전 데이터
  { id: "b", q: "생산자는?", a: "식물", e: "", l: 2, cat: "3단원 생태계" },
  makeJjg({ id: "c", stmts: ["가", "나", "다"], fake: 1, l: 2, cat: "3단원 생태계" }),
  { id: "d", q: "반장은?", a: "하늘", e: "", l: 1, cat: "우리 반 이야기" },
  { id: "e", q: "분해자는?", a: "버섯", e: "", l: 3, cat: "3단원 생태계" },
];
assert.deepEqual(categoriesOf(list), ["3단원 생태계", "우리 반 이야기"]);

const types = buildCustomTypes(list);
assert.deepEqual(types.map((t) => [t.id, t.name, t.questions.length]), [
  ["custom", "우리 반 문제", 1], // 미분류는 예전 카드 id 그대로
  ["custom:3단원 생태계", "3단원 생태계", 2],
  ["custom-jjg:3단원 생태계", "3단원 생태계 · 진진가", 1],
  ["custom:우리 반 이야기", "우리 반 이야기", 1],
]);
// 문제의 typeId가 자기 카드를 가리켜야 플레이 화면에 카드 이름·안내가 맞게 나옴
for (const t of types) for (const q of t.questions) assert.equal(q.typeId, t.id);
assert.equal(toQuestion(list[2]).mode, "jjg");
assert.deepEqual(buildCustomTypes([]), []);

// 붙여넣기: 카테고리 칸 > 기본 카테고리 > 미분류
const { items, skipped } = parsePasted(
  ["문제\t정답\t해설\t난이도\t크게\t힌트\t카테고리", "Q1\tA1\t\t쉬움\t\t\t4단원 날씨", "Q2\tA2", "진진가\t하나\t둘\t셋\t2\t\t보통\t주제\t\t우리 반"].join("\n"),
  "기본 주제",
);
assert.equal(skipped, 0);
assert.deepEqual(items.map((x) => x.cat), ["4단원 날씨", "기본 주제", "우리 반"]);
assert.equal(items[2].fake, 1);
assert.deepEqual(parsePasted("Q\tA").items.map((x) => x.cat), [undefined]);

// JSON 백업: 카테고리 유지, 예전 파일(카테고리 없음)도 읽힘
const back = parseJson(exportJson("elem", list));
assert.deepEqual(back.map((x) => x.cat), list.map((x) => x.cat));
assert.equal(parseJson(JSON.stringify({ version: 2, questions: [{ q: "q", a: "a", e: "", l: 2 }] }))[0].cat, undefined);

console.log("category ok");
