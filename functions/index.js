import { onRequest } from 'firebase-functions/v2/https';
import { defineSecret } from 'firebase-functions/params';
import { initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore } from 'firebase-admin/firestore';

initializeApp();

const geminiApiKey = defineSecret('GEMINI_API_KEY');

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

export const codearenaAi = onRequest(
  { cors: true, secrets: [geminiApiKey] },
  async (req, res) => {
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

  const apiKey = geminiApiKey.value() || process.env.GEMINI_API_KEY;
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

export const landingAi = onRequest(
  { cors: true, secrets: [geminiApiKey] },
  async (req, res) => {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const clientIp =
    (req.headers['x-forwarded-for'] || '').toString().split(',')[0].trim() ||
    req.ip ||
    'unknown';
  if (isRateLimited(`ip_${clientIp}`, 15)) {
    return res.status(429).json({ error: 'Rate limit exceeded. Please wait a minute.' });
  }

  const apiKey = geminiApiKey.value() || process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res.status(503).json({
      error: 'GEMINI_API_KEY is not configured on the backend server.',
    });
  }

  const { mode, prompt, history } = req.body || {};
  if (!prompt || typeof prompt !== 'string') {
    return res.status(400).json({ error: 'Prompt is required.' });
  }

  const devSphereKnowledge = `DevSphere is a student productivity, learning, and developer growth ecosystem with these modules:
- StudySphere: Subjects, tasks (+10 XP), deadline calendar, notes, file uploads, friends, and study groups.
- SkillBridge: Complementary peer skill matching and connection requests.
- CodeArena: Multi-file coding workspace with Monaco Editor, Python/C/C++/Java/JS, isolated Judge0/Wandbox execution, 420+ challenges, learning paths, daily challenges, submissions history, leaderboard, and separate Coding XP (CXP).
- ProjectHub: Kanban & List project management, milestones (+50 XP), team invitations, file sharing, and AI Project Assistant.
- AI Growth Engine: Personalized recommendations and study roadmaps.
- Achievements: Badge gallery, levels, ranks, weekly/monthly leaderboards, and XP history.
- My Profile: Full-screen student profile with academic info, skills, portfolio projects, and privacy controls.
- Registration & Login: Sign up or sign in with Email/Password or Google on /signup and /signin, or try Demo Mode from the landing page.`;

  const systemInstruction =
    mode === 'guide'
      ? `You are the DevSphere Website Guide AI. Answer clearly and accurately using this platform knowledge:\n${devSphereKnowledge}`
      : `You are the DevSphere General AI Assistant. Help visitors with programming, technology, study concepts, and general questions clearly and concisely. You also know about DevSphere:\n${devSphereKnowledge}`;

  const contents = Array.isArray(history)
    ? history.slice(-6).map((m) => ({
        role: m.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: String(m.text || '') }],
      }))
    : [{ role: 'user', parts: [{ text: prompt }] }];

  try {
    const geminiRes = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          system_instruction: { parts: [{ text: systemInstruction }] },
          contents,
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
