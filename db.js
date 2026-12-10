// db.js — Client-side relational store with localStorage persistence & sample data

const DB_KEY = 'lfd_database_v1';

const CAMPUS_LOCATIONS = [
  { name: 'Main Library', x: 28, y: 35 },
  { name: 'Student Union', x: 52, y: 48 },
  { name: 'Engineering Hall', x: 75, y: 28 },
  { name: 'Science Center', x: 68, y: 65 },
  { name: 'Campus Cafeteria', x: 42, y: 72 },
  { name: 'Sports Complex', x: 18, y: 70 },
  { name: 'Auditorium', x: 50, y: 20 }
];

const CATEGORIES = [
  'Electronics', 'ID Cards', 'Wallets', 'Books', 'Accessories', 'Keys', 'Bags', 'Other'
];

const DEFAULT_DB = {
  users: [
    { id: 'u1', name: 'Alex Rivera', email: 'alex@campus.edu', password: 'demo', role: 'student' },
    { id: 'u2', name: 'Maya Lin', email: 'maya@campus.edu', password: 'demo', role: 'student' },
    { id: 'u3', name: 'Dr. Sarah Vance', email: 'admin@campus.edu', password: 'demo', role: 'admin' },
    { id: 'u4', name: 'Officer Marcus Cole', email: 'staff@campus.edu', password: 'demo', role: 'staff' }
  ],
  lost_items: [
    {
      id: 'l1',
      userId: 'u1',
      itemName: 'Sony WH-1000XM5 Wireless Headphones',
      category: 'Electronics',
      description: 'Matte black over-ear wireless headphones in a dark grey fabric carrying case.',
      lostLocation: 'Main Library',
      lostDate: '2026-12-09',
      lostTime: '16:30',
      distinguishingFeatures: 'Small silver star sticker on the right earcup and a frayed USB-C cable inside the case',
      imageUrl: 'data:image/svg+xml;utf8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="320" height="220" viewBox="0 0 320 220"><rect width="320" height="220" fill="#0f172a"/><circle cx="160" cy="110" r="65" fill="none" stroke="#14b8a6" stroke-width="10"/><rect x="82" y="105" width="24" height="48" rx="10" fill="#334155"/><rect x="214" y="105" width="24" height="48" rx="10" fill="#334155"/><text x="160" y="198" fill="#94a3b8" font-family="sans-serif" font-size="13" text-anchor="middle">Black Wireless Headphones</text></svg>'),
      aiDescription: 'Black over-ear wireless headphones detected with matte finish and carrying case.',
      aiTags: ['black', 'wireless', 'headphones', 'sony', 'electronics', 'matte'],
      status: 'Potential Match Found',
      createdAt: '2026-12-09T17:00:00Z'
    },
    {
      id: 'l2',
      userId: 'u1',
      itemName: 'Leather Bifold Wallet',
      category: 'Wallets',
      description: 'Dark brown leather wallet with university crest embossed on front.',
      lostLocation: 'Campus Cafeteria',
      lostDate: '2026-12-08',
      lostTime: '12:15',
      distinguishingFeatures: 'Contains a blue metro card and $25 cash',
      imageUrl: 'data:image/svg+xml;utf8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="320" height="220" viewBox="0 0 320 220"><rect width="320" height="220" fill="#1e293b"/><rect x="75" y="55" width="170" height="105" rx="12" fill="#78350f" stroke="#d97706" stroke-width="3"/><text x="160" y="198" fill="#94a3b8" font-family="sans-serif" font-size="13" text-anchor="middle">Brown Leather Wallet</text></svg>'),
      aiDescription: 'Dark brown bifold leather wallet.',
      aiTags: ['brown', 'leather', 'wallet', 'bifold'],
      status: 'AI Analysis in Progress',
      createdAt: '2026-12-08T13:00:00Z'
    }
  ],
  found_items: [
    {
      id: 'f1',
      userId: 'u2',
      category: 'Electronics',
      visualDescription: 'Black wireless over-ear headphones found inside a grey zippered case on the 2nd floor study desk.',
      foundLocation: 'Main Library',
      foundDate: '2026-12-09',
      foundTime: '18:00',
      additionalObservations: 'Right earcup has a small silver star sticker; USB-C cable inside.',
      imageUrl: 'data:image/svg+xml;utf8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="320" height="220" viewBox="0 0 320 220"><rect width="320" height="220" fill="#0f172a"/><circle cx="160" cy="110" r="65" fill="none" stroke="#2dd4bf" stroke-width="10"/><rect x="82" y="105" width="24" height="48" rx="10" fill="#475569"/><rect x="214" y="105" width="24" height="48" rx="10" fill="#475569"/><text x="160" y="198" fill="#94a3b8" font-family="sans-serif" font-size="13" text-anchor="middle">Found: Black Headphones</text></svg>'),
      aiDescription: 'Matte black over-ear wireless headphones with grey case.',
      aiTags: ['black', 'wireless', 'headphones', 'grey', 'case', 'electronics'],
      status: 'Potential Match Found',
      createdAt: '2026-12-09T18:15:00Z'
    },
    {
      id: 'f2',
      userId: 'u4',
      category: 'Keys',
      visualDescription: 'Set of 3 silver keys on a bright teal carabiner.',
      foundLocation: 'Engineering Hall',
      foundDate: '2026-12-09',
      foundTime: '09:45',
      additionalObservations: 'Has a small brass locker tag numbered 402.',
      imageUrl: 'data:image/svg+xml;utf8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="320" height="220" viewBox="0 0 320 220"><rect width="320" height="220" fill="#0f172a"/><circle cx="130" cy="110" r="24" fill="none" stroke="#14b8a6" stroke-width="6"/><rect x="154" y="104" width="75" height="12" rx="4" fill="#cbd5e1"/><text x="160" y="198" fill="#94a3b8" font-family="sans-serif" font-size="13" text-anchor="middle">Found: Keys with Teal Carabiner</text></svg>'),
      aiDescription: 'Silver keys attached to a teal carabiner.',
      aiTags: ['keys', 'silver', 'teal', 'carabiner'],
      status: 'Report Submitted',
      createdAt: '2026-12-09T10:00:00Z'
    }
  ],
  ai_matches: [
    {
      id: 'm1',
      lostItemId: 'l1',
      foundItemId: 'f1',
      confidenceScore: 92,
      confidenceLevel: 'High',
      matchReasons: [
        'Same category: Electronics',
        'High visual & color similarity (black wireless headphones)',
        'Reported at the exact same location: Main Library',
        'Found within 2 hours of being reported lost'
      ],
      status: 'Potential Match Found',
      createdAt: '2026-12-09T18:16:00Z'
    }
  ],
  verification_questions: [
    {
      id: 'vq1',
      matchId: 'm1',
      questionText: 'What unique sticker or mark is on the earcup of your headphones?',
      expectedKeywords: ['silver', 'star', 'sticker', 'right']
    },
    {
      id: 'vq2',
      matchId: 'm1',
      questionText: 'What accessory or cable is inside the carrying case?',
      expectedKeywords: ['usb', 'usb-c', 'cable', 'frayed']
    }
  ],
  verification_responses: [],
  notifications: [
    {
      id: 'n1',
      userId: 'u1',
      title: 'High-Confidence AI Match Found (92%)',
      message: 'Our Matching Agent found a 92% match for your Sony WH-1000XM5 Wireless Headphones near Main Library. Please complete ownership verification.',
      type: 'match',
      isRead: false,
      createdAt: '2026-12-09T18:16:00Z'
    }
  ],
  recovery_records: [],
  agent_logs: [
    {
      id: 'ag1',
      agentName: 'Lost Item Agent',
      action: 'Processed lost report #l1 (Sony WH-1000XM5 Wireless Headphones)',
      timestamp: '2026-12-09T17:00:05Z'
    },
    {
      id: 'ag2',
      agentName: 'Found Item Agent',
      action: 'Analyzed found report #f1 and masked private distinguishing details',
      timestamp: '2026-12-09T18:15:10Z'
    },
    {
      id: 'ag3',
      agentName: 'Image Intelligence Agent',
      action: 'Extracted visual features [black, over-ear, headphones, grey case] with 94% clarity',
      timestamp: '2026-12-09T18:15:25Z'
    },
    {
      id: 'ag4',
      agentName: 'Matching Agent',
      action: 'Matched Lost #l1 with Found #f1 — Confidence: 92% (High)',
      timestamp: '2026-12-09T18:16:00Z'
    },
    {
      id: 'ag5',
      agentName: 'Notification Agent',
      action: 'Sent private match alert to Alex Rivera (u1)',
      timestamp: '2026-12-09T18:16:02Z'
    }
  ],
  admin_actions: []
};

function loadDB() {
  const raw = localStorage.getItem(DB_KEY);
  if (!raw) {
    localStorage.setItem(DB_KEY, JSON.stringify(DEFAULT_DB));
    return JSON.parse(JSON.stringify(DEFAULT_DB));
  }
  return JSON.parse(raw);
}

function saveDB(db) {
  localStorage.setItem(DB_KEY, JSON.stringify(db));
}

function resetDB() {
  localStorage.setItem(DB_KEY, JSON.stringify(DEFAULT_DB));
  return JSON.parse(JSON.stringify(DEFAULT_DB));
}

function uid(prefix) {
  return prefix + '_' + Math.random().toString(36).slice(2, 9);
}
