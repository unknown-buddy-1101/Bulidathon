export const OFFICIAL_LEARNING_PATHS = [
  {
    id: 'python-fundamentals',
    title: 'Python Fundamentals',
    language: 'Python',
    level: 'Beginner',
    prerequisites: [],
    description: 'Master variables, control flow, loops, functions, lists, and dictionaries in Python.',
    badge: 'Python Pioneer',
    modules: [
      {
        id: 'py-1',
        title: 'Input, Output & Variables',
        lesson: 'Python uses dynamic typing and `input().split()` for reading space-separated values from stdin. Use `int()` or `float()` to convert strings to numbers.',
        challengeIds: ['basic-programming-e-1', 'basic-programming-e-2', 'basic-programming-e-3'],
      },
      {
        id: 'py-2',
        title: 'Arithmetic & Conditionals',
        lesson: 'Use `//` for integer division, `%` for modulo, and `if / elif / else` blocks for branching logic.',
        challengeIds: ['basic-programming-e-5', 'basic-programming-e-6', 'basic-programming-m-1'],
      },
      {
        id: 'py-3',
        title: 'Loops & Number Manipulation',
        lesson: 'Iterate with `for i in range(n)` or `while` loops. Extract digits using `% 10` and `// 10`.',
        challengeIds: ['basic-programming-m-2', 'basic-programming-m-9', 'basic-programming-h-7'],
      },
    ],
  },
  {
    id: 'c-programming',
    title: 'C Programming',
    language: 'C',
    level: 'Beginner',
    prerequisites: [],
    description: 'Build strong foundations in C syntax, pointers, arrays, and memory-aware problem solving.',
    badge: 'C Craftsman',
    modules: [
      {
        id: 'c-1',
        title: 'Standard I/O & Data Types',
        lesson: 'Use `scanf("%d %d", &a, &b)` and `printf("%d\\n", res)` for fast formatted I/O in C.',
        challengeIds: ['basic-programming-e-1', 'basic-programming-e-4', 'basic-programming-e-8'],
      },
      {
        id: 'c-2',
        title: 'Operators & Bitwise Logic',
        lesson: 'C provides direct bitwise operators (`&`, `|`, `^`, `<<`, `>>`) for low-level manipulation.',
        challengeIds: ['basic-programming-h-1', 'basic-programming-h-10'],
      },
    ],
  },
  {
    id: 'cpp-fundamentals',
    title: 'C++ Fundamentals',
    language: 'C++',
    level: 'Beginner to Intermediate',
    prerequisites: ['c-programming'],
    description: 'Learn C++ streams, STL containers (`vector`, `string`, `algorithm`), and competitive coding basics.',
    badge: 'C++ Specialist',
    modules: [
      {
        id: 'cpp-1',
        title: 'Streams & Fast I/O',
        lesson: 'Use `cin` and `cout` with `ios::sync_with_stdio(false); cin.tie(nullptr);` for fast competitive programming I/O.',
        challengeIds: ['basic-programming-e-1', 'basic-programming-e-9', 'basic-programming-e-10'],
      },
      {
        id: 'cpp-2',
        title: 'Math & Series Formulas',
        lesson: 'Use `long long` for large products and arithmetic series to avoid 32-bit integer overflow.',
        challengeIds: ['basic-programming-h-2', 'basic-programming-h-3', 'basic-programming-h-6'],
      },
    ],
  },
  {
    id: 'java-fundamentals',
    title: 'Java Fundamentals',
    language: 'Java',
    level: 'Beginner to Intermediate',
    prerequisites: [],
    description: 'Master Java classes, Scanner/BufferedReader I/O, Strings, and object-oriented thinking.',
    badge: 'Java Architect',
    modules: [
      {
        id: 'java-1',
        title: 'Main Class & Scanner I/O',
        lesson: 'In Judge0 Java, your entry class must be `public class Main` with `public static void main(String[] args)`.',
        challengeIds: ['basic-programming-e-1', 'basic-programming-e-2', 'basic-programming-m-4'],
      },
      {
        id: 'java-2',
        title: 'Strings & Loops',
        lesson: 'Use `StringBuilder` for efficient string reversals and concatenation inside loops.',
        challengeIds: ['strings-e-1', 'strings-e-2', 'basic-programming-h-8'],
      },
    ],
  },
  {
    id: 'dsa-roadmap',
    title: 'DSA Roadmap',
    language: 'Multi-language',
    level: 'Intermediate to Advanced',
    prerequisites: ['python-fundamentals'],
    description: 'Structured path through Arrays, Strings, Searching, Sorting, Recursion, and core Algorithms.',
    badge: 'DSA Strategist',
    modules: [
      {
        id: 'dsa-1',
        title: 'Arrays & Linear Scans',
        lesson: 'Traverse arrays in O(N) time using index loops and prefix sums.',
        challengeIds: ['arrays-e-1', 'arrays-e-2', 'arrays-m-1'],
      },
      {
        id: 'dsa-2',
        title: 'Searching & Sorting',
        lesson: 'Binary search reduces O(N) lookups to O(log N) on monotonic or sorted data.',
        challengeIds: ['searching-e-1', 'sorting-e-1', 'sorting-m-1'],
      },
      {
        id: 'dsa-3',
        title: 'Recursion & Algorithms',
        lesson: 'Break problems into base cases and recursive subproblems, then optimize with memoization.',
        challengeIds: ['recursion-e-1', 'recursion-m-1', 'algorithms-h-1'],
      },
    ],
  },
  {
    id: 'problem-solving',
    title: 'Problem Solving',
    language: 'Multi-language',
    level: 'All Levels',
    prerequisites: [],
    description: 'Sharpen analytical thinking with math, geometry, digit puzzles, and edge-case mastery.',
    badge: 'Logic Master',
    modules: [
      {
        id: 'ps-1',
        title: 'Number & Digit Puzzles',
        lesson: 'Practice decomposing numbers and handling edge cases like `0` or negative inputs.',
        challengeIds: ['basic-programming-m-3', 'basic-programming-m-10', 'basic-programming-h-5'],
      },
      {
        id: 'ps-2',
        title: 'Geometry & Distance',
        lesson: 'Compare squared distances when possible to avoid floating-point precision issues.',
        challengeIds: ['basic-programming-m-5', 'basic-programming-h-4', 'basic-programming-h-9'],
      },
    ],
  },
];

export function getDailyChallengeForDate(problems, dateStr, offsetSeed = 0) {
  if (!problems || problems.length === 0) return null;
  let hash = offsetSeed;
  for (let i = 0; i < dateStr.length; i++) {
    hash = (hash * 31 + dateStr.charCodeAt(i)) >>> 0;
  }
  return problems[hash % problems.length];
}
