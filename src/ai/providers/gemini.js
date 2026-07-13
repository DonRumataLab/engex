import { AiProvider } from "./base.js";

export class GeminiProvider extends AiProvider {
  constructor(config) {
    super("gemini");
    this.apiKey = config.apiKey;
    this.model = config.model;
  }

  async completeJson(prompt) {
    if (!this.apiKey) {
      throw new Error("GEMINI_API_KEY is required for the Gemini provider.");
    }

    const url = new URL(
      `https://generativelanguage.googleapis.com/v1beta/models/${this.model}:generateContent`
    );
    url.searchParams.set("key", this.apiKey);

    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: {
          responseMimeType: "application/json",
          temperature: 0.4
        }
      })
    });

    if (!response.ok) {
      const body = await response.text();
      throw new Error(`Gemini API error ${response.status}: ${body}`);
    }

    const data = await response.json();
    return data?.candidates?.[0]?.content?.parts?.[0]?.text || "";
  }
}
