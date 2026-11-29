/**
 * BreatheWise AI — Hosted Gemini Serverless Proxy (Cloudflare Worker / Fetch Runtime)
 *
 * Security & Reliability Controls:
 * - Server-side GEMINI_API_KEY secret only (never exposed to browser clients)
 * - Origin validation: CORS policy for browsers; strict payload sanitization against direct relay abuse
 * - Locked domain boundary: Enforces BreatheWise environmental science domain prefix in system instruction
 * - Per-IP sliding-window rate limiting (20 req / 60s per Cloudflare edge isolate)
 * - Strict POST-only, JSON schema validation, and 32 KB payload size limits
 * - Model allowlist validation with server-side override (defaults to gemini-2.5-flash)
 * - Upstream timeout handling (12s) and safe credential-free error responses
 */

const ALLOWED_ORIGINS = [
  'https://tejdeepreddy37.github.io',
  'http://localhost:5173',
  'http://localhost:4173',
  'http://127.0.0.1:5173',
  'http://127.0.0.1:4173',
];

const ALLOWED_MODELS = ['gemini-2.5-flash', 'gemini-2.5-flash-lite', 'gemini-3.8-flash', 'gemini-3.5-flash-lite'];
const MAX_BODY_BYTES = 32 * 1024;
const MAX_OUTPUT_TOKENS = 800;
const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX_REQUESTS = 20;
const UPSTREAM_TIMEOUT_MS = 12_000;

// Locked domain prefix to ensure the proxy cannot be used as an arbitrary unconstrained LLM relay
const SERVER_DOMAIN_ENFORCEMENT =
  'Domain Constraint: You are the BreatheWise AI environmental lifestyle and exposure-reduction advisor. Only answer environmental air quality, pollution exposure, commute, ventilation, mask, and schedule optimization questions grounded in provided data. Decline unrelated or arbitrary tasks.';

const ipHits = new Map();

function isOriginAllowed(origin) {
  if (!origin) return false;
  return ALLOWED_ORIGINS.includes(origin);
}

function corsHeaders(origin) {
  return {
    'Access-Control-Allow-Origin': origin,
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Vary': 'Origin',
  };
}

function checkRateLimit(ip) {
  const now = Date.now();
  const windowStart = now - RATE_LIMIT_WINDOW_MS;
  const recent = (ipHits.get(ip) || []).filter((ts) => ts > windowStart);
  if (recent.length >= RATE_LIMIT_MAX_REQUESTS) {
    ipHits.set(ip, recent);
    return false;
  }
  recent.push(now);
  ipHits.set(ip, recent);
  return true;
}

function jsonResponse(body, status, extraHeaders = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json',
      ...extraHeaders,
    },
  });
}

export default {
  async fetch(request, env) {
    const origin = request.headers.get('Origin') || '';
    const allowed = isOriginAllowed(origin);
    const headers = allowed ? corsHeaders(origin) : { Vary: 'Origin' };

    if (request.method === 'OPTIONS') {
      if (!allowed) return new Response(null, { status: 403, headers });
      return new Response(null, { status: 204, headers });
    }

    if (!allowed) {
      return jsonResponse({ error: 'Origin not allowed' }, 403, headers);
    }

    if (request.method !== 'POST') {
      return jsonResponse({ error: 'Method not allowed' }, 405, headers);
    }

    const clientIp = request.headers.get('CF-Connecting-IP') || request.headers.get('X-Forwarded-For') || 'unknown';
    if (!checkRateLimit(clientIp)) {
      return jsonResponse(
        { error: 'Rate limit exceeded. Please retry shortly.' },
        429,
        { ...headers, 'Retry-After': '60' }
      );
    }

    const apiKey = env?.GEMINI_API_KEY;
    if (!apiKey) {
      return jsonResponse({ error: 'Hosted Gemini service is not configured' }, 503, headers);
    }

    const contentLength = Number(request.headers.get('Content-Length') || '0');
    if (contentLength > MAX_BODY_BYTES) {
      return jsonResponse({ error: 'Payload exceeds 32 KB limit' }, 413, headers);
    }

    let rawText = '';
    try {
      rawText = await request.text();
    } catch {
      return jsonResponse({ error: 'Failed to read request body' }, 400, headers);
    }

    if (!rawText || rawText.length > MAX_BODY_BYTES) {
      return jsonResponse({ error: 'Payload missing or exceeds 32 KB limit' }, 413, headers);
    }

    let payload;
    try {
      payload = JSON.parse(rawText);
    } catch {
      return jsonResponse({ error: 'Invalid JSON payload' }, 400, headers);
    }

    if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
      return jsonResponse({ error: 'Request body must be a JSON object' }, 400, headers);
    }

    const question = typeof payload?.question === 'string' ? payload.question.trim() : '';
    const clientInstruction = typeof payload?.systemInstruction === 'string' ? payload.systemInstruction.trim() : '';
    const history = Array.isArray(payload?.history) ? payload.history.slice(-6) : [];
    const envModel = typeof env?.GEMINI_MODEL === 'string' && ALLOWED_MODELS.includes(env.GEMINI_MODEL) ? env.GEMINI_MODEL : null;
    const requestedModels = Array.isArray(payload?.models)
      ? payload.models.filter((m) => typeof m === 'string' && ALLOWED_MODELS.includes(m))
      : [];
    const modelsToTry = envModel
      ? [envModel, ...requestedModels.filter((m) => m !== envModel)]
      : requestedModels.length > 0
      ? requestedModels
      : ['gemini-2.5-flash', 'gemini-2.5-flash-lite'];

    if (!question || question.length > 1500) {
      return jsonResponse({ error: 'Question must be 1–1500 characters' }, 400, headers);
    }
    if (clientInstruction.length > 4000) {
      return jsonResponse({ error: 'System instruction exceeds limit' }, 400, headers);
    }

    // Prepend server-side domain lock to prevent the proxy from being exploited for non-BreatheWise prompts
    const effectiveSystemInstruction = clientInstruction
      ? `${SERVER_DOMAIN_ENFORCEMENT}\n\nClient Context:\n${clientInstruction}`
      : SERVER_DOMAIN_ENFORCEMENT;

    const contents = [
      ...history
        .filter((h) => h && (h.role === 'user' || h.role === 'model') && Array.isArray(h.parts) && typeof h.parts[0]?.text === 'string')
        .map((h) => ({ role: h.role, parts: [{ text: h.parts[0].text.slice(0, 2000) }] })),
      { role: 'user', parts: [{ text: question }] },
    ];

    for (const modelId of modelsToTry) {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), UPSTREAM_TIMEOUT_MS);
      try {
        const upstream = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(modelId)}:generateContent`,
          {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'x-goog-api-key': apiKey,
            },
            body: JSON.stringify({
              system_instruction: { parts: [{ text: effectiveSystemInstruction }] },
              contents,
              generationConfig: {
                maxOutputTokens: MAX_OUTPUT_TOKENS,
                temperature: 0.4,
                ...(modelId.startsWith('gemini-2.5') ? { thinkingConfig: { thinkingBudget: 0 } } : {}),
              },
            }),
            signal: controller.signal,
          }
        );
        clearTimeout(timer);

        if (!upstream.ok) continue;
        const data = await upstream.json();
        const text = data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
        if (text) {
          return jsonResponse({ text, model: modelId }, 200, headers);
        }
      } catch {
        clearTimeout(timer);
      }
    }

    return jsonResponse({ error: 'Upstream Gemini models unavailable' }, 502, headers);
  },
};
