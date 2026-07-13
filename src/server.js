import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createAiProviders, listProviders } from "./ai/index.js";
import { getConfig, loadEnv } from "./config.js";
import { readJsonRequest, sendError, sendJson, serveStatic } from "./http.js";
import {
  exerciseTypes,
  buildGrammarLevelPresets,
  grammarSubtopics,
  grammarTopics,
  normalizeCheckRequest,
  normalizeGenerateRequest,
  sentenceTypes
} from "./ai/schema.js";

loadEnv();

const config = getConfig();
const providers = createAiProviders(config);
const providerInfo = listProviders(config);
const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const publicDir = path.join(root, "public");

const server = http.createServer(async (request, response) => {
  try {
    const url = new URL(request.url, `http://${request.headers.host}`);

    if (request.method === "GET" && url.pathname === "/api/health") {
      sendJson(response, 200, {
        ok: true,
        provider: config.aiProvider,
        publicUrl: config.publicUrl,
        timestamp: new Date().toISOString()
      });
      return;
    }

    if (request.method === "GET" && url.pathname === "/api/schema") {
      sendJson(response, 200, {
        grammarTopics,
        grammarSubtopics,
        grammarLevelPresets: buildGrammarLevelPresets(),
        sentenceTypes,
        exerciseTypes
      });
      return;
    }

    if (request.method === "GET" && url.pathname === "/api/providers") {
      sendJson(response, 200, providerInfo);
      return;
    }

    if (request.method === "POST" && url.pathname === "/api/exercises/generate") {
      const body = await readJsonRequest(request);
      const provider = selectProvider(body?.provider);
      const settings = normalizeGenerateRequest(body);
      const exerciseSet = await provider.generateExercises(settings);
      sendJson(response, 200, exerciseSet);
      return;
    }

    if (request.method === "POST" && url.pathname === "/api/exercises/check") {
      const body = await readJsonRequest(request);
      const provider = selectProvider(body?.provider);
      const checkRequest = normalizeCheckRequest(body);
      const result = await provider.checkAnswers(checkRequest);
      sendJson(response, 200, result);
      return;
    }

    if (request.method === "GET" || request.method === "HEAD") {
      serveStatic(response, publicDir, url.pathname, request.method);
      return;
    }

    sendError(response, 405, "Method not allowed");
  } catch (error) {
    sendError(response, 400, error);
  }
});

server.listen(config.port, config.host, () => {
  const displayHost = config.host === "0.0.0.0" ? "localhost" : config.host;
  console.log(`EngEx is running at http://${displayHost}:${config.port}`);
  console.log(`Default AI provider: ${config.aiProvider}`);
});

function selectProvider(requested) {
  const id = String(requested || config.aiProvider).toLowerCase();
  const info = providerInfo.available.find((item) => item.id === id);
  if (!info || !providers.has(id)) throw new Error("Unknown AI provider.");
  if (!info.configured) throw new Error(`${info.label} is not configured on the server.`);
  return providers.get(id);
}
