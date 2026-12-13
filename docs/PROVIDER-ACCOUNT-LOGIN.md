# Model provider account sign-in

OpenRouter is the first provider connected through its documented [OAuth PKCE flow](https://openrouter.ai/docs/guides/overview/auth/oauth). No developer client secret, provider password, cookies, redirect service, or personal credentials are required. The flow uses OpenRouter's official no-callback mode:

1. In API services, open the built-in OpenRouter provider with its official API URL and no existing API key.
2. Select **Sign in to OpenRouter**. The browser opens OpenRouter, where the user logs in and approves an API key on their own account.
3. Copy the one-time authorization code into BeZ, not into a chat. BeZ exchanges it using the local PKCE verifier; after success BeZ enables OpenRouter and stores the credential with the existing secure provider vault.
4. Requests are billed to the user's OpenRouter account. The application does not make an inference request during sign-in. Set a limit or expiry on OpenRouter if desired. To disconnect, clear and save the API key in BeZ; revoke the corresponding key on the OpenRouter website to invalidate it everywhere.

The verifier exists only in memory. An invalid or expired exchange requires a new sign-in. Existing manually configured keys are not replaced. Other providers still use their existing connection modes; a consumer ChatGPT/Claude/Gemini account or subscription is not assumed to be a public model API credential.

Device acceptance (not covered by unit tests): on a signed TEST build, open Settings → API services → OpenRouter on Android, cancel one sign-in, authorize another, paste the code, verify app restart retains the connection, verify model list and credential removal. Do not send a paid inference as part of automatic QA.
