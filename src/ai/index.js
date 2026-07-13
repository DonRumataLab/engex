import { DeepSeekProvider } from "./providers/deepseek.js";
import { GeminiProvider } from "./providers/gemini.js";
import { GigaChatProvider } from "./providers/gigachat.js";
import { HuggingFaceProvider } from "./providers/huggingface.js";
import { MockProvider } from "./providers/mock.js";

export function createAiProvider(config) {
  if (config.aiProvider === "deepseek") return new DeepSeekProvider(config.deepseek);
  if (config.aiProvider === "gemini") return new GeminiProvider(config.gemini);
  if (config.aiProvider === "gigachat") return new GigaChatProvider(config.gigachat);
  if (config.aiProvider === "huggingface") return new HuggingFaceProvider(config.huggingface);
  return new MockProvider();
}

export function createAiProviders(config) {
  return new Map([
    ["mock", new MockProvider()],
    ["deepseek", new DeepSeekProvider(config.deepseek)],
    ["gemini", new GeminiProvider(config.gemini)],
    ["gigachat", new GigaChatProvider(config.gigachat)],
    ["huggingface", new HuggingFaceProvider(config.huggingface)]
  ]);
}

export function listProviders(config) {
  return {
    active: config.aiProvider,
    available: [
      {
        id: "mock",
        label: "Mock",
        requiresKey: false,
        configured: true
      },
      {
        id: "deepseek",
        label: "DeepSeek",
        requiresKey: true,
        configured: Boolean(config.deepseek.apiKey),
        defaultModel: config.deepseek.model
      },
      {
        id: "gemini",
        label: "Gemini",
        requiresKey: true,
        configured: Boolean(config.gemini.apiKey),
        defaultModel: config.gemini.model
      },
      {
        id: "gigachat",
        label: "GigaChat",
        requiresKey: true,
        configured: Boolean(config.gigachat.authKey),
        defaultModel: config.gigachat.model
      },
      {
        id: "huggingface",
        label: "Hugging Face",
        requiresKey: true,
        configured: Boolean(config.huggingface.apiKey),
        defaultModel: config.huggingface.model
      }
    ]
  };
}
