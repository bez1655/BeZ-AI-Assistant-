# Model provider account sign-in

OpenRouter is the first provider connected through its documented [OAuth PKCE flow](https://openrouter.ai/docs/guides/overview/auth/oauth). No developer client secret, provider password, cookies, redirect service, or personal credentials are required. The flow uses OpenRouter's official no-callback mode:

1. In API services, open the built-in OpenRouter provider with its official API URL and no existing API key.
2. Select **Sign in to OpenRouter**. The browser opens OpenRouter, where the user logs in and approves an API key on their own account.
3. Copy the one-time authorization code into BeZ, not into a chat. BeZ exchanges it using the local PKCE verifier; after success BeZ enables OpenRouter and stores the credential with the existing secure provider vault.
4. Requests are billed to the user's OpenRouter account. The application does not make an inference request during sign-in. Set a limit or expiry on OpenRouter if desired. To disconnect, clear and save the API key in BeZ; revoke the corresponding key on the OpenRouter website to invalidate it everywhere.

The verifier exists only in memory. An invalid or expired exchange requires a new sign-in. Existing manually configured keys are not replaced. Other providers still use their existing connection modes; a consumer ChatGPT/Claude/Gemini account or subscription is not assumed to be a public model API credential.

Device acceptance (not covered by unit tests): on a signed TEST build, open Settings → API services → OpenRouter on Android, cancel one sign-in, authorize another, paste the code, verify app restart retains the connection, verify model list and credential removal. Do not send a paid inference as part of automatic QA.

## All-provider connection screen

Each model provider now displays the available connection method: account sign-in, API key and a dashboard link (when configured), cloud project credentials, or your own endpoint. Dashboard links use only HTTPS URLs in the built-in provider catalog, never the editable model endpoint. A profile that requires server-side OAuth does not masquerade as an account connection.

### Hugging Face build setup

Register a **public** OAuth app without a client secret for BeZ in Hugging Face's OAuth Apps settings. Enable [device-code sign-in with inference-api](https://huggingface.co/docs/hub/en/oauth#device-code-oauth). Set the **public** client ID at build time as `EXPO_PUBLIC_HUGGING_FACE_CLIENT_ID`. Never bundle a client secret. Without that ID the screen offers the provider's fine-grained inference token instead. The app shows the user code, opens the official verification page, then only checks authorization when the user asks, respecting the server interval. On success it saves the bearer token in the existing credential vault for the official Hugging Face router. No refresh token is stored in this implementation. If the access token expires, clear it in BeZ and reconnect.

### What requires more than a mobile sign-in screen

- [Claude Platform Linked billing](https://platform.claude.com/docs/en/manage-claude/oauth-apps/linked-billing/set-up-your-app): requires a registered Anthropic app and an operator backend. It is not a Claude consumer subscription login.
- [GitHub Copilot SDK account setup](https://docs.github.com/en/copilot/how-tos/copilot-sdk/setup/github-oauth): requires a first-party-configured OAuth app and integration with the supported SDK. The existing model adapter is not treated as that integration.
- [Microsoft Entra ID for Foundry](https://learn.microsoft.com/azure/foundry/foundry-models/how-to/configure-entra-id) and [Google Cloud Gemini authentication](https://docs.cloud.google.com/gemini/platform/models/start/gcp-auth) need a registered app, deployment/project and access roles; the existing key/project configuration is unchanged. No passwords, browser cookies, or service credentials are extracted.
