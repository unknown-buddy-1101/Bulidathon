const JUDGE0_BASE = import.meta.env.VITE_JUDGE0_URL || 'https://ce.judge0.com';
const JUDGE0_KEY = import.meta.env.VITE_JUDGE0_API_KEY || '';

export const SUPPORTED_LANGUAGES = [
  { key: 'Python', match: 'Python (3', monaco: 'python', starter: 'n = input().strip()\nprint(n)' },
  { key: 'C', match: 'C (GCC', monaco: 'c', starter: '#include <stdio.h>\n\nint main() {\n    // Write your code here\n    return 0;\n}' },
  { key: 'C++', match: 'C++ (GCC', monaco: 'cpp', starter: '#include <iostream>\nusing namespace std;\n\nint main() {\n    // Write your code here\n    return 0;\n}' },
  { key: 'Java', match: 'Java (OpenJDK', monaco: 'java', starter: 'import java.util.*;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n    }\n}' },
  { key: 'JavaScript', match: 'JavaScript (Node.js', monaco: 'javascript', starter: 'const fs = require("fs");\nconst input = fs.readFileSync(0, "utf8").trim();\nconsole.log(input);' },
  { key: 'C#', match: 'C# (Mono', monaco: 'csharp', starter: 'using System;\n\npublic class Program {\n    public static void Main() {\n        // Write your code here\n    }\n}' },
  { key: 'PHP', match: 'PHP (', monaco: 'php', starter: '<?php\n$input = trim(fgets(STDIN));\necho $input;\n' },
  { key: 'Ruby', match: 'Ruby (', monaco: 'ruby', starter: 'input = STDIN.read.strip\nputs input' },
  { key: 'Go', match: 'Go (', monaco: 'go', starter: 'package main\nimport "fmt"\n\nfunc main() {\n    // Write your code here\n    fmt.Println()\n}' },
  { key: 'Rust', match: 'Rust (', monaco: 'rust', starter: 'use std::io::{self, Read};\n\nfn main() {\n    let mut input = String::new();\n    io::stdin().read_to_string(&mut input).unwrap();\n    println!("{}", input.trim());\n}' },
  { key: 'Kotlin', match: 'Kotlin (', monaco: 'kotlin', starter: 'fun main() {\n    val input = readLine() ?: ""\n    println(input)\n}' },
  { key: 'Swift', match: 'Swift (', monaco: 'swift', starter: 'import Foundation\nif let line = readLine() {\n    print(line)\n}' },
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

export async function executeWithJudge0({ sourceCode, languageId, stdin = '', signal }) {
  const submitRes = await fetch(
    `${JUDGE0_BASE}/submissions?base64_encoded=false&wait=false`,
    {
      method: 'POST',
      headers: getHeaders(),
      signal,
      body: JSON.stringify({
        source_code: sourceCode,
        language_id: languageId,
        stdin,
      }),
    }
  );

  if (!submitRes.ok) {
    const text = await submitRes.text();
    throw new Error(`Submission failed (${submitRes.status}): ${text}`);
  }

  const { token } = await submitRes.json();
  if (!token) throw new Error('Judge0 did not return a submission token.');

  // Poll up to 20 times (every 1000ms)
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
    // Status IDs 1 = In Queue, 2 = Processing
    if (result.status && result.status.id > 2) {
      return result;
    }
  }

  throw new Error('Execution timed out while polling Judge0.');
}

export function normalizeOutput(str) {
  return (str || '')
    .replace(/\r\n/g, '\n')
    .split('\n')
    .map((line) => line.trimEnd())
    .join('\n')
    .trim();
}
