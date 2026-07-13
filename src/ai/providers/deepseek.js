import { AiProvider } from "./base.js";

export class DeepSeekProvider extends AiProvider {
  constructor(config) {
    super("deepseek");
    this.apiKey = config.apiKey;
    this.model = config.model;
  }

  async completeJson(prompt) {
    if (!this.apiKey) {
      throw new Error("DEEPSEEK_API_KEY is required for the DeepSeek provider.");
    }

    const response = await fetch("https://api.deepseek.com/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${this.apiKey}`
      },
      body: JSON.stringify({
        model: this.model,
        messages: [
          {
            role: "system",
            content: "You are a precise English grammar teacher. Output strict JSON only."
          },
          { role: "user", content: prompt }
        ],
        response_format: { type: "json_object" },
        thinking: { type: "disabled" },
        stream: false
      })
    });

    if (!response.ok) {
      const body = await response.text();
      throw new Error(`DeepSeek API error ${response.status}: ${body}`);
    }

    const data = await response.json();
    return data?.choices?.[0]?.message?.content || "";
  }
}
