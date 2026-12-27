const JUDGE0_BASE = import.meta.env.VITE_JUDGE0_URL || 'https://ce.judge0.com';
const JUDGE0_KEY = import.meta.env.VITE_JUDGE0_API_KEY || '';

export const SUPPORTED_LANGUAGES = [
  { key: 'Python', id: 71, wandbox: 'cpython-3.15.2', match: 'Python (3', monaco: 'python', starter: 'n = input().strip()\nprint(n)' },
  { key: 'C', id: 50, wandbox: 'gcc-13.2.0-c', match: 'C (GCC', monaco: 'c', starter: '#include <stdio.h>\n\nint main() {\n    // Write your code here\n    return 0;\n}' },
  { key: 'C++', id: 54, wandbox: 'gcc-13.2.0', match: 'C++ (GCC', monaco: 'cpp', starter: '#include <iostream>\nusing namespace std;\n\nint main() {\n    // Write your code here\n    return 0;\n}' },
  { key: 'Java', id: 62, wandbox: 'openjdk-jdk-22+36', match: 'Java (OpenJDK', monaco: 'java', starter: 'import java.util.*;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n    }\n}' },
  { key: 'JavaScript', id: 63, wandbox: 'nodejs-20.17.0', match: 'JavaScript (Node.js', monaco: 'javascript', starter: 'const fs = require("fs");\nconst input = fs.readFileSync(0, "utf8").trim();\nconsole.log(input);' },
  { key: 'C#', id: 51, match: 'C# (Mono', monaco: 'csharp', starter: 'using System;\n\npublic class Program {\n    public static void Main() {\n        // Write your code here\n    }\n}' },
  { key: 'PHP', id: 68, match: 'PHP (', monaco: 'php', starter: '<?php\n$input = trim(fgets(STDIN));\necho $input;\n' },
  { key: 'Ruby', id: 72, match: 'Ruby (', monaco: 'ruby', starter: 'input = STDIN.read.strip\nputs input' },
  { key: 'Go', id: 60, match: 'Go (', monaco: 'go', starter: 'package main\nimport "fmt"\n\nfunc main() {\n    // Write your code here\n    fmt.Println()\n}' },
  { key: 'Rust', id: 73, match: 'Rust (', monaco: 'rust', starter: 'use std::io::{self, Read};\n\nfn main() {\n    let mut input = String::new();\n    io::stdin().read_to_string(&mut input).unwrap();\n    println!("{}", input.trim());\n}' },
  { key: 'Kotlin', id: 78, match: 'Kotlin (', monaco: 'kotlin', starter: 'fun main() {\n    val input = readLine() ?: ""\n    println(input)\n}' },
  { key: 'Swift', id: 83, match: 'Swift (', monaco: 'swift', starter: 'import Foundation\nif let line = readLine() {\n    print(line)\n}' },
];

function getHeaders() {
  const headers = { 'Content-Type': 'application/json' };
  if (JUDGE0_KEY) {
    headers['X-RapidAPI-Key'] = JUDGE0_KEY;
  }
  return headers;
}

let cachedLanguages = null;

export async function fetchJudge0Languages() {
  if (cachedLanguages) return cachedLanguages;
  const res = await fetch(`${JUDGE0_BASE}/languages`, { headers: getHeaders() });
  if (!res.ok) {
    throw new Error(`Judge0 /languages failed (${res.status})`);
  }
  const data = await res.json();
  const mapped = [];
  for (const lang of SUPPORTED_LANGUAGES) {
    const found = data.find(
      (d) => d.name && d.name.toLowerCase().includes(lang.match.toLowerCase())
    );
    if (found) {
      mapped.push({ ...lang, id: found.id, judge0Name: found.name });
    }
  }
  cachedLanguages = mapped.length > 0 ? mapped : SUPPORTED_LANGUAGES;
  return cachedLanguages;
}

async function executeWithWandbox({ sourceCode, languageId, languageKey, stdin = '', signal }) {
  const lang = SUPPORTED_LANGUAGES.find(
    (l) => (languageKey && l.key === languageKey) || l.id === languageId
  );
  const compiler = lang?.wandbox;
  if (!compiler) {
    throw new Error('Fallback sandbox does not support this language.');
  }

  const res = await fetch('https://wandbox.org/api/compile.json', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    signal,
    body: JSON.stringify({
      compiler,
      code: sourceCode,
      stdin,
    }),
  });

  if (!res.ok) {
    throw new Error(`Wandbox failed (${res.status})`);
  }

  const data = await res.json();
  const hasCompileErr = Boolean(data.compiler_error);
  const exitOk = data.status === '0' || data.status === 0;

  return {
    status: {
      id: hasCompileErr ? 6 : exitOk ? 3 : 11,
      description: hasCompileErr
        ? 'Compilation Error'
        : exitOk
        ? 'Accepted'
        : 'Runtime Error',
    },
    stdout: data.program_output || '',
    stderr: data.program_error || '',
    compile_output: data.compiler_error || '',
    time: null,
    memory: null,
  };
}

export async function executeWithJudge0({ sourceCode, languageId, languageKey, stdin = '', signal }) {
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 5000);
    if (signal) {
      if (signal.aborted) controller.abort();
      else signal.addEventListener('abort', () => controller.abort(), { once: true });
    }

    const submitRes = await fetch(
      `${JUDGE0_BASE}/submissions?base64_encoded=false&wait=false`,
      {
        method: 'POST',
        headers: getHeaders(),
        signal: controller.signal,
        body: JSON.stringify({
          source_code: sourceCode,
          language_id: languageId,
          stdin,
        }),
      }
    );
    clearTimeout(timeoutId);

    if (!submitRes.ok) {
      throw new Error(`Judge0 HTTP ${submitRes.status}`);
    }

    const { token } = await submitRes.json();
    if (!token) throw new Error('Judge0 did not return a submission token.');

    for (let i = 0; i < 20; i++) {
      if (signal?.aborted) {
        throw new DOMException('Execution stopped by user.', 'AbortError');
      }
      await new Promise((r) => setTimeout(r, 1000));
      const pollRes = await fetch(
        `${JUDGE0_BASE}/submissions/${token}?base64_encoded=false`,
        { headers: getHeaders(), signal }
      );
      if (!pollRes.ok) {
        throw new Error(`Polling failed (${pollRes.status})`);
      }
      const result = await pollRes.json();
      if (result.status && result.status.id > 2) {
        return result;
      }
    }

    throw new Error('Execution timed out while polling Judge0.');
  } catch (err) {
    if (signal?.aborted) throw err;
    // Automatic fallback to Wandbox isolated sandbox if Judge0 CE is unreachable/rate-limited
    return executeWithWandbox({ sourceCode, languageId, languageKey, stdin, signal });
  }
}

export function normalizeOutput(str) {
  return (str || '')
    .replace(/\r\n/g, '\n')
    .split('\n')
    .map((line) => line.trimEnd())
    .join('\n')
    .trim();
}
