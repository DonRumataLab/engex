import crypto from "node:crypto";
import https from "node:https";
import { AiProvider } from "./base.js";

export class GigaChatProvider extends AiProvider {
  constructor(config) {
    super("gigachat");
    this.authKey = config.authKey;
    this.scope = config.scope;
    this.model = config.model;
    this.authUrl = config.authUrl;
    this.apiUrl = config.apiUrl;
    this.verifySsl = config.verifySsl;
    this.token = null;
    this.tokenExpiresAt = 0;
  }

  async completeJson(prompt) {
    if (!this.authKey) {
      throw new Error("GIGACHAT_AUTH_KEY is required for the GigaChat provider.");
    }

    const token = await this.getAccessToken();
    const data = await requestJson(
      this.apiUrl,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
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
          temperature: 0.3
        })
      },
      this.verifySsl
    );

    return data?.choices?.[0]?.message?.content || "";
  }

  async getAccessToken() {
    const now = Date.now();
    if (this.token && now < this.tokenExpiresAt - 60_000) {
      return this.token;
    }

    const body = new URLSearchParams({ scope: this.scope }).toString();
    const data = await requestJson(
      this.authUrl,
      {
        method: "POST",
        headers: {
          Authorization: `Basic ${this.authKey}`,
          "Content-Type": "application/x-www-form-urlencoded",
          Accept: "application/json",
          RqUID: crypto.randomUUID()
        },
        body
      },
      this.verifySsl
    );

    if (!data?.access_token) {
      throw new Error("GigaChat auth response did not include access_token.");
    }

    this.token = data.access_token;
    this.tokenExpiresAt = Number(data.expires_at || now + 25 * 60 * 1000);
    return this.token;
  }
}

function requestJson(url, options, verifySsl) {
  return new Promise((resolve, reject) => {
    const target = new URL(url);
    const request = https.request(
      target,
      {
        method: options.method,
        headers: {
          "Content-Length": Buffer.byteLength(options.body || ""),
          ...options.headers
        },
        rejectUnauthorized: verifySsl
      },
      (response) => {
        const chunks = [];
        response.on("data", (chunk) => chunks.push(chunk));
        response.on("end", () => {
          const raw = Buffer.concat(chunks).toString("utf8");
          let data;
          try {
            data = raw ? JSON.parse(raw) : {};
          } catch {
            reject(new Error(`GigaChat returned non-JSON response: ${raw}`));
            return;
          }

          if (response.statusCode < 200 || response.statusCode >= 300) {
            reject(new Error(`GigaChat API error ${response.statusCode}: ${raw}`));
            return;
          }

          resolve(data);
        });
      }
    );

    request.on("error", reject);
    request.write(options.body || "");
    request.end();
  });
}
