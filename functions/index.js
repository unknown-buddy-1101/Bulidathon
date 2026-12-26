import { onRequest } from 'firebase-functions/v2/https';
import { initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore } from 'firebase-admin/firestore';

initializeApp();

const rateMap = new Map();
function isRateLimited(uid, limitPerMin = 20) {
  const now = Date.now();
  const entry = rateMap.get(uid) || { count: 0, resetAt: now + 60000 };
  if (now > entry.resetAt) {
    entry.count = 0;
    entry.resetAt = now + 60000;
  }
  entry.count += 1;
  rateMap.set(uid, entry);
  return entry.count > limitPerMin;
}

export const codearenaAi = onRequest({ cors: true }, async (req, res) => {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const authHeader = req.headers.authorization || '';
  const idToken = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null;
  if (!idToken) {
    return res.status(401).json({ error: 'Authentication required.' });
  }

  let uid;
  try {
    const decoded = await getAuth().verifyIdToken(idToken);
    uid = decoded.uid;
  } catch {
    return res.status(401).json({ error: 'Invalid authentication token.' });
  }

  if (isRateLimited(uid, 20)) {
    return res.status(429).json({ error: 'Rate limit exceeded. Please wait a minute.' });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res.status(503).json({ error: 'GEMINI_API_KEY is not configured on the server.' });
  }

  const { mode, prompt, codeContext, language, problemContext } = req.body || {};
  const systemInstruction = `You are DevSphere CodeArena AI Assistant. Language: ${language || 'Python'}. Mode: ${mode || 'chat'}. ${
    problemContext ? `Problem: ${problemContext.title} - ${problemContext.description}` : ''
  } Keep explanations clear, educational, and concise.`;

  const userMessage = codeContext
    ? `${prompt}\n\nCode:\n\`\`\`${language || ''}\n${codeContext}\n\`\`\``
    : prompt;

  try {
    const geminiRes = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          system_instruction: { parts: [{ text: systemInstruction }] },
          contents: [{ role: 'user', parts: [{ text: userMessage }] }],
        }),
      }
    );
    const data = await geminiRes.json();
    const reply = data?.candidates?.[0]?.content?.parts?.[0]?.text || 'No response generated.';
    return res.json({ reply });
  } catch {
    return res.status(500).json({ error: 'Failed to reach AI provider.' });
  }
});

export const githubOauth = onRequest({ cors: true }, async (req, res) => {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const authHeader = req.headers.authorization || '';
  const idToken = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null;
  if (!idToken) return res.status(401).json({ error: 'Authentication required.' });

  let uid;
  try {
    const decoded = await getAuth().verifyIdToken(idToken);
    uid = decoded.uid;
  } catch {
    return res.status(401).json({ error: 'Invalid authentication token.' });
  }

  const { code } = req.body || {};
  const clientId = process.env.GITHUB_CLIENT_ID;
  const clientSecret = process.env.GITHUB_CLIENT_SECRET;
  if (!clientId || !clientSecret || !code) {
    return res.status(400).json({ error: 'Missing GitHub OAuth configuration or code.' });
  }

  const tokenRes = await fetch('https://github.com/login/oauth/access_token', {
    method: 'POST',
    headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
    body: JSON.stringify({ client_id: clientId, client_secret: clientSecret, code }),
  });
  const tokenData = await tokenRes.json();
  if (!tokenData.access_token) {
    return res.status(400).json({ error: 'Failed to exchange GitHub OAuth code.' });
  }

  const userRes = await fetch('https://api.github.com/user', {
    headers: { Authorization: `Bearer ${tokenData.access_token}` },
  });
  const ghUser = await userRes.json();

  // Store token strictly in private server-only collection
  const db = getFirestore();
  await db.collection('codearena_github_tokens').doc(uid).set({
    accessToken: tokenData.access_token,
    githubUsername: ghUser.login,
    updatedAt: new Date().toISOString(),
  });

  await db.collection('codearena_profiles').doc(uid).set(
    {
      githubConnected: true,
      githubUsername: ghUser.login,
    },
    { merge: true }
  );

  return res.json({ connected: true, githubUsername: ghUser.login });
});
