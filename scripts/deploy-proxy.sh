#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "$0")/.."

echo "Deploying BreatheWise Gemini Proxy to Cloudflare Workers..."
echo "1. Ensure you are authenticated: npx wrangler login"
echo "2. Set your server-side secret once: npx wrangler secret put GEMINI_API_KEY --config proxy/wrangler.toml"
echo "3. Deploying worker..."

npx wrangler deploy --config proxy/wrangler.toml
