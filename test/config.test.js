import assert from "node:assert/strict";
import test from "node:test";
import { getConfig } from "../src/config.js";

test("includes GigaChat defaults", () => {
  const config = getConfig();

  assert.equal(config.gigachat.scope, "GIGACHAT_API_PERS");
  assert.equal(config.gigachat.model, "GigaChat-2");
  assert.match(config.gigachat.authUrl, /oauth/);
  assert.match(config.gigachat.apiUrl, /chat\/completions/);
});

test("includes Hugging Face defaults", () => {
  const config = getConfig();

  assert.equal(config.huggingface.model, "Qwen/Qwen2.5-7B-Instruct");
  assert.match(config.huggingface.apiUrl, /router\.huggingface\.co/);
});
