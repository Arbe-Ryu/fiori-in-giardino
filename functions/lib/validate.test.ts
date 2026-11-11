import assert from "node:assert/strict";
import test from "node:test";
import { isSlug, isVisitorId, parseSlugs, readAction, readCookie } from "./validate.ts";

test("slug allows lowercase words and hyphens", () => {
  assert.equal(isSlug("linen-and-cotton"), true);
  assert.equal(isSlug("Linen"), false);
  assert.equal(isSlug("-linen"), false);
  assert.equal(isSlug("a".repeat(81)), false);
});

test("visitor id is a uuid", () => {
  assert.equal(isVisitorId("11111111-1111-4111-8111-111111111111"), true);
  assert.equal(isVisitorId("not-a-uuid"), false);
});

test("readAction only accepts view and like", () => {
  assert.equal(readAction({ action: "view" }), "view");
  assert.equal(readAction({ action: "like" }), "like");
  assert.equal(readAction({ action: "delete" }), null);
  assert.equal(readAction(null), null);
});

test("cookie and slug list parsing", () => {
  assert.equal(readCookie("a=1; fiori_vid=abc", "fiori_vid"), "abc");
  assert.deepEqual(parseSlugs("linen-and-cotton, BAD, linen-and-cotton, rosa"), ["linen-and-cotton", "rosa"]);
});
