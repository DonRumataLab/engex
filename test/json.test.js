import assert from "node:assert/strict";
import test from "node:test";
import { extractJsonObject } from "../src/ai/json.js";

test("extracts direct JSON", () => {
  assert.deepEqual(extractJsonObject('{"ok":true}'), { ok: true });
});

test("extracts fenced JSON", () => {
  assert.deepEqual(extractJsonObject('```json\n{"ok":true}\n```'), { ok: true });
});

test("extracts JSON from surrounding text", () => {
  assert.deepEqual(extractJsonObject('Here is it: {"ok":true} done.'), { ok: true });
});
