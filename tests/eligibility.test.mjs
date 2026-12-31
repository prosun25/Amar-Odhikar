import test from "node:test";
import assert from "node:assert/strict";
import { schemes, evaluate, monthlyCash } from "../lib/schemes.ts";

const base = { age: 30, gender: "female", disability: false, maritalStatus: "married", pregnant: false, student: false, annualIncome: 500000, community: "none", area: "urban" };
const ok = (id, p) => evaluate({ ...base, ...p }).find((r) => r.scheme.id === id).eligible;

// [scheme, profile, expected] - boundaries taken from each scheme's criteria text
const cases = [
  ["old-age-allowance", { age: 62, annualIncome: 45000 }, true],
  ["old-age-allowance", { age: 61, annualIncome: 10000 }, false],
  ["old-age-allowance", { age: 65, gender: "male", annualIncome: 45000 }, true],
  ["old-age-allowance", { age: 64, gender: "male", annualIncome: 10000 }, false],
  ["old-age-allowance", { age: 70, annualIncome: 45001 }, false],
  ["widow-allowance", { age: 18, maritalStatus: "widowed", annualIncome: 45000 }, true],
  ["widow-allowance", { age: 40, maritalStatus: "deserted", annualIncome: 45001 }, false],
  ["widow-allowance", { age: 40, gender: "male", maritalStatus: "widowed", annualIncome: 0 }, false],
  ["disability-allowance", { disability: true, annualIncome: 36000 }, true],
  ["disability-allowance", { disability: true, annualIncome: 36001 }, false],
  ["disability-stipend", { disability: true, student: true, age: 5 }, true],
  ["disability-stipend", { disability: true, student: true, age: 4 }, false],
  ["mother-child-benefit", { pregnant: true, age: 20, annualIncome: 96000 }, true],
  ["mother-child-benefit", { pregnant: true, age: 19, annualIncome: 0 }, false],
  ["mother-child-benefit", { pregnant: true, gender: "male", annualIncome: 0 }, false],
  ["vwb", { age: 20, area: "rural", annualIncome: 60000 }, true],
  ["vwb", { age: 51, area: "rural", annualIncome: 0 }, false],
  ["food-friendly", { area: "rural", annualIncome: 60000 }, true],
  ["food-friendly", { area: "urban", annualIncome: 0 }, false],
  ["hijra-livelihood", { gender: "third" }, true],
  ["bede-livelihood", { community: "dalit" }, true],
  ["tea-worker", { community: "tea" }, true],
  ["legal-aid", { gender: "male", annualIncome: 150000 }, true],
  ["legal-aid", { gender: "male", annualIncome: 150001 }, false],
  ["legal-aid", { gender: "male", age: 60 }, true],
];

for (const [i, [id, p, want]] of cases.entries()) {
  test(`eligibility #${i + 1} ${id} ${JSON.stringify(p)} -> ${want}`, () => assert.equal(ok(id, p), want));
}

test("scheme ids are unique", () => assert.equal(new Set(schemes.map((s) => s.id)).size, schemes.length));

test("Hijra under 50 is not shown a cash allowance (allowance is 50+ only)", () => {
  const total = (age) => monthlyCash({ ...base, age, gender: "third" });
  assert.equal(total(29), 0);
  assert.equal(total(50), 700);
});

test("only one regular allowance is counted (old age + widow is not added up)", () => {
  assert.equal(monthlyCash({ ...base, age: 64, maritalStatus: "widowed", annualIncome: 9000 }), 700);
});
test("disability allowance plus education stipend", () => {
  assert.equal(monthlyCash({ ...base, age: 20, gender: "male", disability: true, student: true, annualIncome: 30000 }), 900 + 950);
});
