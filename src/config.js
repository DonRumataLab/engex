import fs from "node:fs";
import path from "node:path";

export function loadEnv(cwd = process.cwd()) {
  const envPath = path.join(cwd, ".env");
  if (!fs.existsSync(envPath)) return;

  const lines = fs.readFileSync(envPath, "utf8").split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;

    const separator = trimmed.indexOf("=");
    if (separator === -1) continue;

    const key = trimmed.slice(0, separator).trim();
    const rawValue = trimmed.slice(separator + 1).trim();
    if (!key || process.env[key] !== undefined) continue;

    process.env[key] = rawValue.replace(/^["']|["']$/g, "");
  }
}

export function getConfig() {
  return {
    port: Number(process.env.PORT || 5173),
    host: process.env.HOST || "127.0.0.1",
    publicUrl: process.env.PUBLIC_URL || "",
    aiProvider: (process.env.AI_PROVIDER || "mock").toLowerCase(),
    deepseek: {
      apiKey: process.env.DEEPSEEK_API_KEY || "",
      model: process.env.DEEPSEEK_MODEL || "deepseek-v4-flash"
    },
    gemini: {
      apiKey: process.env.GEMINI_API_KEY || "",
      model: process.env.GEMINI_MODEL || "gemini-2.5-flash"
    },
    gigachat: {
      authKey: process.env.GIGACHAT_AUTH_KEY || "",
      scope: process.env.GIGACHAT_SCOPE || "GIGACHAT_API_PERS",
      model: process.env.GIGACHAT_MODEL || "GigaChat-2",
      authUrl:
        process.env.GIGACHAT_AUTH_URL ||
        "https://ngw.devices.sberbank.ru:9443/api/v2/oauth",
      apiUrl:
        process.env.GIGACHAT_API_URL ||
        "https://gigachat.devices.sberbank.ru/api/v1/chat/completions",
      verifySsl: process.env.GIGACHAT_VERIFY_SSL !== "false"
    },
    huggingface: {
      apiKey: process.env.HF_TOKEN || "",
      model: process.env.HF_MODEL || "Qwen/Qwen2.5-7B-Instruct",
      apiUrl: process.env.HF_API_URL || "https://router.huggingface.co/v1/chat/completions"
    }
  };
}
