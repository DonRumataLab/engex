import { AiProvider } from "./base.js";

export class HuggingFaceProvider extends AiProvider {
  constructor(config) {
    super("huggingface");
    this.apiKey = config.apiKey;
    this.model = config.model;
    this.apiUrl = config.apiUrl;
  }

  async completeJson(prompt) {
    if (!this.apiKey) {
      throw new Error("HF_TOKEN is required for the Hugging Face provider.");
    }

    const response = await fetch(this.apiUrl, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${this.apiKey}`,
        "Content-Type": "application/json"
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
        stream: false,
        temperature: 0.55,
        frequency_penalty: 0.35
      })
    });

    if (!response.ok) {
      const body = await response.text();
      throw new Error(`Hugging Face API error ${response.status}: ${body}`);
    }

    const data = await response.json();
    return data?.choices?.[0]?.message?.content || "";
  }
}
