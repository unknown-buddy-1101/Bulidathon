import { auth } from '../firebase';

const AI_ENDPOINT = import.meta.env.VITE_AI_PROXY_URL || '/api/codearena-ai';

/**
 * Calls the backend AI proxy with the user's Firebase ID token.
 * Never exposes API keys in frontend code and never returns fake AI responses.
 */
export async function askCodeArenaAI({ mode, prompt, codeContext, language, problemContext }) {
  const token = auth.currentUser ? await auth.currentUser.getIdToken() : null;

  const res = await fetch(AI_ENDPOINT, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify({
      mode,
      prompt,
      codeContext,
      language,
      problemContext,
    }),
  });

  if (!res.ok) {
    let detail = '';
    try {
      const errJson = await res.json();
      detail = errJson.error || errJson.message || '';
    } catch {
      detail = await res.text();
    }
    throw new Error(
      detail ||
        `AI backend unavailable (HTTP ${res.status}). Deploy the Firebase Cloud Function /api/codearena-ai with GEMINI_API_KEY configured.`
    );
  }

  return res.json();
}
