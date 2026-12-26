export const INITIAL_PROFILE = {
  name: 'Student',
  avatar: 'DS',
  course: '',
  semester: '',
  university: '',
  email: '',
  bio: '',
  skills: [],
  skillsWanted: [],
  interests: [],
};

export const INITIAL_SUBJECTS = [];

export const INITIAL_TASKS = [];

export const INITIAL_NOTES = [];

export const INITIAL_DEMO_STUDENTS = [];

export const CODING_CHALLENGES = [
  {
    id: 'code-1',
    title: 'Two Sum',
    language: 'Python',
    difficulty: 'Easy',
    description: 'Given a list of integers nums and an integer target, return indices of the two numbers such that they add up to target.',
    sampleInput: 'nums = [2, 7, 11, 15], target = 9',
    sampleOutput: '[0, 1]',
    starterCode: `def two_sum(nums, target):\n    # Write your solution here\n    pass`,
    requiredTokens: ['def two_sum', 'return'],
    hint: 'Use a dictionary/hash map to store seen numbers and their indices.',
  },
  {
    id: 'code-2',
    title: 'Reverse a String',
    language: 'JavaScript',
    difficulty: 'Easy',
    description: 'Write a function reverseString(str) that returns the reversed version of the input string.',
    sampleInput: 'str = "devsphere"',
    sampleOutput: '"erehpsved"',
    starterCode: `function reverseString(str) {\n  // Write your solution here\n}`,
    requiredTokens: ['function reverseString', 'return'],
    hint: 'You can split, reverse, and join, or loop backwards.',
  },
  {
    id: 'code-3',
    title: 'Factorial of N',
    language: 'C',
    difficulty: 'Easy',
    description: 'Write a C function factorial(int n) that returns the factorial of a non-negative integer n.',
    sampleInput: 'n = 5',
    sampleOutput: '120',
    starterCode: `int factorial(int n) {\n    // Write your solution here\n    return 1;\n}`,
    requiredTokens: ['int factorial', 'return'],
    hint: 'Use a loop or recursion: n * factorial(n - 1).',
  },
  {
    id: 'code-4',
    title: 'Valid Palindrome',
    language: 'Python',
    difficulty: 'Medium',
    description: 'Write a function is_palindrome(s) that checks if a string is a palindrome ignoring case and non-alphanumeric characters.',
    sampleInput: 's = "A man, a plan, a canal: Panama"',
    sampleOutput: 'True',
    starterCode: `def is_palindrome(s):\n    # Write your solution here\n    pass`,
    requiredTokens: ['def is_palindrome', 'return'],
    hint: 'Filter alphanumeric chars, lowercase them, and compare with reversed.',
  },
  {
    id: 'code-5',
    title: 'Array Chunking',
    language: 'JavaScript',
    difficulty: 'Medium',
    description: 'Write a function chunkArray(arr, size) that splits an array into groups of length size.',
    sampleInput: 'arr = [1, 2, 3, 4, 5], size = 2',
    sampleOutput: '[[1, 2], [3, 4], [5]]',
    starterCode: `function chunkArray(arr, size) {\n  // Write your solution here\n}`,
    requiredTokens: ['function chunkArray', 'return'],
    hint: 'Iterate with step = size and use arr.slice(i, i + size).',
  },
  {
    id: 'code-6',
    title: 'Binary Search',
    language: 'C',
    difficulty: 'Medium',
    description: 'Implement binarySearch(int arr[], int n, int target) returning the index of target or -1 if not found.',
    sampleInput: 'arr = [1, 3, 5, 7, 9], target = 7',
    sampleOutput: '3',
    starterCode: `int binarySearch(int arr[], int n, int target) {\n    // Write your solution here\n    return -1;\n}`,
    requiredTokens: ['int binarySearch', 'while', 'return'],
    hint: 'Maintain low and high pointers and check mid = (low + high) / 2.',
  },
  {
    id: 'code-7',
    title: 'Merge Intervals',
    language: 'Python',
    difficulty: 'Hard',
    description: 'Given an array of intervals, merge all overlapping intervals and return an array of the non-overlapping intervals.',
    sampleInput: 'intervals = [[1,3],[2,6],[8,10],[15,18]]',
    sampleOutput: '[[1,6],[8,10],[15,18]]',
    starterCode: `def merge_intervals(intervals):\n    # Write your solution here\n    pass`,
    requiredTokens: ['def merge_intervals', 'sort', 'return'],
    hint: 'Sort intervals by start time, then merge if current start <= previous end.',
  },
  {
    id: 'code-8',
    title: 'LRU Cache',
    language: 'JavaScript',
    difficulty: 'Hard',
    description: 'Implement an LRUCache class with get(key) and put(key, value) operations in O(1) average time.',
    sampleInput: 'capacity = 2, put(1,1), put(2,2), get(1)',
    sampleOutput: '1',
    starterCode: `class LRUCache {\n  constructor(capacity) {\n    // Initialize\n  }\n  get(key) {\n    return -1;\n  }\n  put(key, value) {\n  }\n}`,
    requiredTokens: ['class LRUCache', 'get(', 'put('],
    hint: 'JavaScript Map preserves insertion order, making O(1) LRU straightforward.',
  },
  {
    id: 'code-9',
    title: 'Linked List Cycle',
    language: 'C',
    difficulty: 'Hard',
    description: 'Given head of a linked list, determine if the linked list has a cycle in it using Floyd’s Tortoise and Hare.',
    sampleInput: 'head = [3,2,0,-4], pos = 1',
    sampleOutput: '1 (true)',
    starterCode: `int hasCycle(struct Node* head) {\n    // Write your solution here\n    return 0;\n}`,
    requiredTokens: ['int hasCycle', 'while', 'return'],
    hint: 'Use slow and fast pointers; if slow == fast, a cycle exists.',
  },
];

export const INITIAL_PROJECTS = [];

export const INITIAL_WEEKLY_ACTIVITY = [
  { day: 'Mon', xp: 0, tasks: 0 },
  { day: 'Tue', xp: 0, tasks: 0 },
  { day: 'Wed', xp: 0, tasks: 0 },
  { day: 'Thu', xp: 0, tasks: 0 },
  { day: 'Fri', xp: 0, tasks: 0 },
  { day: 'Sat', xp: 0, tasks: 0 },
  { day: 'Sun', xp: 0, tasks: 0 },
];

export const INITIAL_ACTIVITY_LOG = [];

export const LEADERBOARD_DEMO = [];

export const INITIAL_SETTINGS = {
  theme: 'midnight-violet',
  notifications: {
    studyReminders: true,
    skillBridgeRequests: true,
    achievementAlerts: true,
  },
  appearance: {
    compactSidebar: false,
    showXpAnimations: true,
  },
  sessionActive: true,
};
