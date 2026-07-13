# EngEx

English grammar exercise trainer with a provider-neutral AI layer.

## Run

```powershell
npm.cmd run dev
```

Open `http://localhost:5173`.

By default the app uses `AI_PROVIDER=mock`, so it works without API keys.

## UltraVDS

Deployment templates are in `deploy/ultravds`:

- `engex.service` for systemd.
- `nginx.engex.conf` for nginx reverse proxy.
- `.env.production.example` for server-only secrets.
- `README.md` with the deployment steps.

On UltraVDS, keep `HOST=127.0.0.1` and put nginx in front of the Node server. Set the real public domain in `PUBLIC_URL`.

## AI Providers

Create `.env` from `.env.example` and choose a provider.

DeepSeek:

```env
AI_PROVIDER=deepseek
DEEPSEEK_API_KEY=...
DEEPSEEK_MODEL=deepseek-v4-flash
```

Gemini:

```env
AI_PROVIDER=gemini
GEMINI_API_KEY=...
GEMINI_MODEL=gemini-2.5-flash
```

GigaChat:

```env
AI_PROVIDER=gigachat
GIGACHAT_AUTH_KEY=...
GIGACHAT_SCOPE=GIGACHAT_API_PERS
GIGACHAT_MODEL=GigaChat-2
GIGACHAT_VERIFY_SSL=true
```

`GIGACHAT_AUTH_KEY` is the authorization key from the GigaChat API project in Sber's developer console. If the server does not trust the required certificate chain yet, install the official certificates first; use `GIGACHAT_VERIFY_SSL=false` only as a temporary diagnostic option.

The app talks only to its own backend. API keys must never be exposed in frontend code.

## API

- `POST /api/exercises/generate`
- `POST /api/exercises/check`
- `GET /api/providers`

The backend normalizes every AI provider to the same JSON contract, so more providers can be added later in `src/ai/providers`.

## Adding Another Provider

Add a class in `src/ai/providers`, extend `AiProvider`, implement `completeJson(prompt)`, and register it in `src/ai/index.js`.

Good candidates for later:

- OpenRouter for many models behind one API.
- OpenAI for strong checking quality.
- Anthropic for careful explanations.
- Cloudflare Workers AI for deployment close to the edge.
