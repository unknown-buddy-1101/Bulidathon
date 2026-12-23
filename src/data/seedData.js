export const INITIAL_PROFILE = {
  name: 'Aarav Sharma',
  avatar: 'AS',
  course: 'B.Tech Computer Science',
  semester: '5th Semester',
  university: 'DevSphere Institute of Technology',
  email: 'aarav.sharma@devsphere.edu',
  bio: 'Full-stack enthusiast learning algorithms, React, and system design. Always open to peer skill exchanges.',
  skills: ['Python', 'JavaScript', 'React', 'HTML/CSS'],
  skillsWanted: ['Web Development', 'Data Structures', 'C Programming', 'System Design'],
  interests: ['Web Apps', 'Competitive Coding', 'AI & ML', 'Open Source'],
};

export const INITIAL_SUBJECTS = [
  { id: 'sub-1', name: 'Data Structures & Algorithms', code: 'CS301', color: '#6D5CE8' },
  { id: 'sub-2', name: 'Operating Systems', code: 'CS302', color: '#3B82F6' },
  { id: 'sub-3', name: 'Database Management', code: 'CS303', color: '#34D399' },
  { id: 'sub-4', name: 'Computer Networks', code: 'CS304', color: '#F59E0B' },
];

const today = new Date();
const fmt = (offsetDays) => {
  const d = new Date(today);
  d.setDate(d.getDate() + offsetDays);
  return d.toISOString().split('T')[0];
};

export const INITIAL_TASKS = [
  {
    id: 'task-1',
    title: 'Implement Binary Search Tree traversal',
    subjectId: 'sub-1',
    deadline: fmt(1),
    priority: 'High',
    completed: false,
    xpAwarded: false,
    completedAt: null,
  },
  {
    id: 'task-2',
    title: 'Revise Process Scheduling algorithms',
    subjectId: 'sub-2',
    deadline: fmt(-1),
    priority: 'High',
    completed: false,
    xpAwarded: false,
    completedAt: null,
  },
  {
    id: 'task-3',
    title: 'Practice SQL Joins and Normalization',
    subjectId: 'sub-3',
    deadline: fmt(3),
    priority: 'Medium',
    completed: true,
    xpAwarded: true,
    completedAt: fmt(-1),
  },
  {
    id: 'task-4',
    title: 'Read TCP/IP congestion control notes',
    subjectId: 'sub-4',
    deadline: fmt(4),
    priority: 'Low',
    completed: false,
    xpAwarded: false,
    completedAt: null,
  },
];

export const INITIAL_NOTES = [
  {
    id: 'note-1',
    title: 'BFS vs DFS Quick Summary',
    subjectId: 'sub-1',
    content: 'BFS uses a Queue (FIFO) and finds shortest path in unweighted graphs. DFS uses a Stack/Recursion and is great for cycle detection and topological sort.',
    updatedAt: fmt(-1),
  },
  {
    id: 'note-2',
    title: 'ACID Properties in DBMS',
    subjectId: 'sub-3',
    content: 'Atomicity (all or nothing), Consistency (valid state transitions), Isolation (concurrent txns), Durability (persisted after commit).',
    updatedAt: fmt(-2),
  },
];

export const INITIAL_DEMO_STUDENTS = [
  {
    id: 'stu-1',
    name: 'Priya Nair',
    avatar: 'PN',
    course: 'B.Tech Information Technology',
    semester: '5th Semester',
    skillsOffered: ['Web Development', 'React', 'Node.js'],
    skillsWanted: ['Python', 'Data Structures'],
    bio: 'Building full-stack MERN apps. Looking for a DSA & Python study partner.',
    status: 'none',
    isDemo: true,
  },
  {
    id: 'stu-2',
    name: 'Rohan Verma',
    avatar: 'RV',
    course: 'B.Tech Computer Science',
    semester: '6th Semester',
    skillsOffered: ['C Programming', 'System Design', 'Linux'],
    skillsWanted: ['JavaScript', 'React'],
    bio: 'Systems programming and OS enthusiast. Want to learn modern frontend.',
    status: 'pending_received',
    isDemo: true,
  },
  {
    id: 'stu-3',
    name: 'Ananya Gupta',
    avatar: 'AG',
    course: 'B.Sc Data Science',
    semester: '4th Semester',
    skillsOffered: ['Data Structures', 'SQL', 'Machine Learning'],
    skillsWanted: ['HTML/CSS', 'Web Development'],
    bio: 'Love data analytics and competitive coding. Happy to help with DSA!',
    status: 'connected',
    isDemo: true,
  },
  {
    id: 'stu-4',
    name: 'Kabir Mehta',
    avatar: 'KM',
    course: 'B.Tech Electronics & CS',
    semester: '5th Semester',
    skillsOffered: ['C++', 'Embedded Systems', 'C Programming'],
    skillsWanted: ['Python', 'Open Source'],
    bio: 'Working on IoT + edge AI. Looking to collaborate on Python tooling.',
    status: 'none',
    isDemo: true,
  },
  {
    id: 'stu-5',
    name: 'Sneha Reddy',
    avatar: 'SR',
    course: 'B.Tech Computer Science',
    semester: '7th Semester',
    skillsOffered: ['System Design', 'Cloud', 'Docker'],
    skillsWanted: ['React', 'UI/UX'],
    bio: 'Backend & DevOps intern. Can mentor on architecture and APIs.',
    status: 'none',
    isDemo: true,
  },
];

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

export const INITIAL_PROJECTS = [
  {
    id: 'proj-1',
    title: 'Smart Campus Navigator',
    description: 'Interactive campus map with shortest-path routing between lecture halls and labs.',
    category: 'Web Development',
    status: 'In Progress',
    teamMembers: [
      { name: 'Aarav Sharma', role: 'Frontend Lead', avatar: 'AS' },
      { name: 'Ananya Gupta', role: 'Algorithms', avatar: 'AG' },
    ],
    tasks: [
      { id: 'pt-1', title: 'Design campus graph data model', completed: true, xpAwarded: true },
      { id: 'pt-2', title: 'Build interactive SVG map UI', completed: false, xpAwarded: false },
      { id: 'pt-3', title: 'Integrate Dijkstra shortest path', completed: false, xpAwarded: false },
    ],
  },
];

export const INITIAL_WEEKLY_ACTIVITY = [
  { day: 'Mon', xp: 20, tasks: 2 },
  { day: 'Tue', xp: 10, tasks: 1 },
  { day: 'Wed', xp: 30, tasks: 2 },
  { day: 'Thu', xp: 0, tasks: 0 },
  { day: 'Fri', xp: 20, tasks: 1 },
  { day: 'Sat', xp: 10, tasks: 1 },
  { day: 'Sun', xp: 0, tasks: 0 },
];

export const INITIAL_ACTIVITY_LOG = [
  {
    id: 'act-1',
    type: 'study',
    title: 'Completed "Practice SQL Joins and Normalization"',
    xp: 10,
    timestamp: fmt(-1),
  },
  {
    id: 'act-2',
    type: 'project',
    title: 'Completed milestone "Design campus graph data model"',
    xp: 50,
    timestamp: fmt(-2),
  },
];

export const LEADERBOARD_DEMO = [
  { id: 'lb-1', name: 'Ananya Gupta', avatar: 'AG', xp: 240, streak: 7, isDemo: true },
  { id: 'lb-2', name: 'Sneha Reddy', avatar: 'SR', xp: 195, streak: 5, isDemo: true },
  { id: 'lb-3', name: 'Priya Nair', avatar: 'PN', xp: 150, streak: 4, isDemo: true },
  { id: 'lb-4', name: 'Rohan Verma', avatar: 'RV', xp: 110, streak: 3, isDemo: true },
];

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
