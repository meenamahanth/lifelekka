import test from "node:test";
import assert from "node:assert/strict";
import {
  initial,
  balance,
  spent,
  parseMoney,
  reverseRoute,
} from "../src/model.ts";
const d = initial(true);
test("opening balances, cash and bank payments", () => {
  assert.deepEqual(
    d.accounts.map((a) => balance(a, d.entries)),
    [310000, 170000],
  );
  assert.equal(spent(d.entries), 220000);
});
test("ATM transfer is neutral", () => {
  const es = [
    { kind: "Transfer", amount: 100000, account: "bank", to: "cash" },
  ];
  assert.deepEqual(
    d.accounts.map((a) => balance(a, es)),
    [400000, 300000],
  );
  assert.equal(spent(es), 0);
});
test("income and refunds", () => {
  const es = [
    { kind: "Income", amount: 9000, account: "bank" },
    { kind: "Refund", amount: 2400, account: "bank" },
  ];
  assert.equal(spent(es), -2400);
  assert.equal(balance(d.accounts[0], es), 511400);
});
test("exact paise", () => {
  assert.equal(parseMoney("25.09"), 2509);
  assert.throws(() => parseMoney("5.123"));
  assert.throws(() => parseMoney("-2"));
});
test("return route", () => {
  const p = d.trips[0].points;
  assert.deepEqual(
    reverseRoute(p).map((x) => x.turn),
    ["Straight", "Left", "Right", "Straight"],
  );
  assert.deepEqual(reverseRoute(reverseRoute(p)), p);
});
import { parseLandmark } from "../src/model.ts";
test("Telugu and English route directions produce stable turn codes", () => {
  assert.deepEqual(parseLandmark("ఎర్ర బ్యానర్ దగ్గర ఎడమవైపు తిరగండి"), {
    name: "ఎర్ర బ్యానర్",
    turn: "Left",
  });
  assert.deepEqual(parseLandmark("మందుల దుకాణం వద్ద కుడి వైపు తిరగండి"), {
    name: "మందుల దుకాణం",
    turn: "Right",
  });
  assert.deepEqual(parseLandmark("Turn left at the red banner"), {
    name: "red banner",
    turn: "Left",
  });
});
test("Telugu numerals preserve paise", () =>
  assert.equal(parseMoney("౧౨.౫౦"), 1250));
