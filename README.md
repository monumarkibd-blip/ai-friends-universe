# AI Friends Universe

A small mobile-friendly group-chat prototype that calls real AI provider APIs from a Cloudflare Worker.

## What you need
- A GitHub account (you have this).
- A Cloudflare account and a deployed Worker.
- API access and API keys for each provider you want to invite. API keys and usage are controlled by the providers; some usage may cost money.

## 1. Publish the website with GitHub Pages
1. Create a new **public** GitHub repository named `ai-friends-universe`.
2. Upload `index.html` from this project to the repository's root.
3. In the repository, open **Settings → Pages**.
4. Under Build and deployment, choose **Deploy from a branch**, select `main` and `/ (root)`, then Save.
5. Wait for GitHub to show the Pages URL.

## 2. Deploy the private backend on Cloudflare
1. Create/sign in to Cloudflare and open **Workers & Pages**.
2. Create a Worker. Open its editor and replace the starter code with the contents of `worker.js`.
3. Deploy it.
4. In the Worker settings, add secrets (not plain public variables):
   - `GEMINI_API_KEY`
   - `OPENAI_API_KEY`
   - `ANTHROPIC_API_KEY`
5. Optional model variables:
   - `GEMINI_MODEL` (default `gemini-2.5-flash`)
   - `OPENAI_MODEL` (default `gpt-4.1-mini`)
   - `CLAUDE_MODEL` (default `claude-3-5-haiku-latest`)
6. Copy the Worker URL, such as `https://your-worker.your-subdomain.workers.dev`.

Only add keys for services you have access to. The app will show an error for a selected provider whose key is missing.

## 3. Connect the app
Open the GitHub Pages website, paste the Worker URL into the connection field, and send a test message.

## Security notes
- Never put provider API keys in `index.html`, GitHub, screenshots, or chat messages.
- Add keys only as Cloudflare Worker secrets.
- This starter allows cross-origin requests from any website for ease of setup. Before sharing publicly, restrict `Access-Control-Allow-Origin` in `worker.js` to your exact GitHub Pages origin and redeploy.
- This prototype does not implement user accounts, rate limiting, conversation persistence, or abuse prevention. Do not publish it widely until those protections are added.
- API usage can incur charges. Check provider pricing and free-tier availability before adding billing or making requests.

## Troubleshooting
- `... secret is missing`: add the corresponding Worker secret and redeploy if prompted.
- `Failed to fetch`: verify the Worker URL and deployment status.
- Provider HTTP error: check the provider account, API key, model availability, quotas, and billing.
