// Localization - Tamil + English
export type Language = 'en' | 'ta';

const translations = {
  // Common
  appName: { en: 'NammaWorker', ta: 'நம்மாWorker' },
  tagline: { en: 'Find Skilled Workers for Your Projects', ta: 'உங்கள் திட்டங்களுக்கு திறமையான தொழிலாளர்களை கண்டறியுங்கள்' },

  // Auth
  login: { en: 'Login', ta: 'உள்நுழைய' },
  register: { en: 'Register', ta: 'பதிவு செய்ய' },
  email: { en: 'Email', ta: 'மின்னஞ்சல்' },
  password: { en: 'Password', ta: 'கடவுச்சொல்' },
  confirmPassword: { en: 'Confirm Password', ta: 'கடவுச்சொல்லை உறுதிப்படுத்து' },
  name: { en: 'Name', ta: 'பெயர்' },
  phone: { en: 'Phone', ta: 'தொலைபேசி' },
  location: { en: 'Location', ta: 'இடம்' },
  role: { en: 'Role', ta: 'பங்கு' },
  vendor: { en: 'Vendor / Contractor', ta: 'விற்பனையாளர் / ஒப்பந்ததாரர்' },
  worker: { en: 'Worker / Job Seeker', ta: 'தொழிலாளி / வேலை தேடுபவர்' },
  forgotPassword: { en: 'Forgot Password?', ta: 'கடவுச்சொல் மறந்துவிட்டீர்களா?' },
  noAccount: { en: "Don't have an account?", ta: 'கணக்கு இல்லையா?' },
  hasAccount: { en: 'Already have an account?', ta: 'ஏற்கனவே கணக்கு உள்ளதா?' },

  // Jobs
  jobs: { en: 'Jobs', ta: 'வேலைகள்' },
  postJob: { en: 'Post Job', ta: 'வேலை வெளியிடு' },
  searchJobs: { en: 'Search Jobs...', ta: 'வேலைகளைத் தேடு...' },
  apply: { en: 'Apply', ta: 'விண்ணப்பிக்க' },
  save: { en: 'Save', ta: 'சேமிக்க' },
  savedJobs: { en: 'Saved Jobs', ta: 'சேமித்த வேலைகள்' },
  salary: { en: 'Salary', ta: 'சம்பளம்' },
  perDay: { en: 'per day', ta: 'ஒரு நாளைக்கு' },
  workersNeeded: { en: 'Workers Needed', ta: 'தேவையான தொழிலாளர்கள்' },
  duration: { en: 'Duration', ta: 'காலம்' },
  startDate: { en: 'Start Date', ta: 'தொடக்க தேதி' },
  description: { en: 'Description', ta: 'விவரிப்பு' },
  requirements: { en: 'Requirements', ta: 'தேவைகள்' },
  benefits: { en: 'Benefits', ta: 'நன்மைகள்' },
  category: { en: 'Category', ta: 'வகை' },

  // Worker Categories
  buildingHelper: { en: 'Building Helper', ta: 'கட்டிட உதவியாளர்' },
  mason: { en: 'Mason', ta: 'கொத்தனார்' },
  electrician: { en: 'Electrician', ta: 'மின்சாரணர்' },
  plumber: { en: 'Plumber', ta: 'குழாய் வேலை செய்பவர்' },
  painter: { en: 'Painter', ta: 'ஓவியர்' },
  carpenter: { en: 'Carpenter', ta: 'தச்சர்' },
  welder: { en: 'Welder', ta: 'வெல்டர்' },
  cleaner: { en: 'Cleaner', ta: 'சுத்தம் செய்பவர்' },
  driver: { en: 'Driver', ta: 'ஓட்டுநர்' },

  // Applications
  applications: { en: 'Applications', ta: 'விண்ணப்பங்கள்' },
  pending: { en: 'Pending', ta: 'நிலுவையில்' },
  accepted: { en: 'Accepted', ta: 'ஏற்றுக்கொள்ளப்பட்டது' },
  rejected: { en: 'Rejected', ta: 'நிராகரிக்கப்பட்டது' },
  withdraw: { en: 'Withdraw', ta: 'திரும்பப்பெறு' },
  message: { en: 'Message', ta: 'செய்தி' },

  // Chat
  chat: { en: 'Chat', ta: 'உரையாடல்' },
  typeMessage: { en: 'Type a message...', ta: 'செய்தியை தட்டச்சு செய்ய...' },
  online: { en: 'Online', ta: 'ஆன்லைன்' },
  offline: { en: 'Offline', ta: 'ஆஃப்லைன்' },
  typing: { en: 'typing...', ta: 'தட்டச்சு செய்கிறார்...' },

  // Notifications
  notifications: { en: 'Notifications', ta: 'அறிவிப்புகள்' },
  markAllRead: { en: 'Mark all as read', ta: 'அனைத்தையும் படித்ததாக குறி' },
  noNotifications: { en: 'No notifications', ta: 'அறிவிப்புகள் இல்லை' },

  // Actions
  submit: { en: 'Submit', ta: 'சமர்ப்பிக்க' },
  cancel: { en: 'Cancel', ta: 'ரத்து செய்ய' },
  edit: { en: 'Edit', ta: 'திருத்து' },
  delete: { en: 'Delete', ta: 'நீக்கு' },
  view: { en: 'View', ta: 'காண்க' },
  contact: { en: 'Contact', ta: 'தொடர்பு கொள்ள' },
  call: { en: 'Call Now', ta: 'இப்போதே அழைக்க' },
  whatsapp: { en: 'WhatsApp', ta: 'வாட்ஸ்அப்' },
  share: { en: 'Share', ta: 'பகிர்' },

  // Dashboard
  dashboard: { en: 'Dashboard', ta: 'டாஷ்போர்டு' },
  totalJobs: { en: 'Total Jobs', ta: 'மொத்த வேலைகள்' },
  activeJobs: { en: 'Active Jobs', ta: 'செயலில் உள்ள வேலைகள்' },
  completedJobs: { en: 'Completed Jobs', ta: 'முடிந்த வேலைகள்' },
  totalApplications: { en: 'Total Applications', ta: 'மொத்த விண்ணப்பங்கள்' },
  recentChats: { en: 'Recent Chats', ta: 'சமீபத்திய உரையாடல்கள்' },

  // Profile
  profile: { en: 'Profile', ta: 'சுயவிவரம்' },
  settings: { en: 'Settings', ta: 'அமைப்புகள்' },
  logout: { en: 'Logout', ta: 'வெளியேறு' },
  experience: { en: 'Experience', ta: 'அனுபவம்' },
  skills: { en: 'Skills', ta: 'திறன்கள்' },
  rating: { en: 'Rating', ta: 'மதிப்பீடு' },

  // Status
  open: { en: 'Open', ta: 'திறந்த' },
  inProgress: { en: 'In Progress', ta: 'முன்னேற்றத்தில்' },
  completed: { en: 'Completed', ta: 'முடிந்தது' },
  closed: { en: 'Closed', ta: 'மூடப்பட்டது' },

  // Errors
  somethingWentWrong: { en: 'Something went wrong', ta: 'ஏதோ தவறு ஏற்பட்டது' },
  notFound: { en: 'Not found', ta: 'கிடைக்கவில்லை' },
  unauthorized: { en: 'Unauthorized', ta: 'அனுமதி இல்லை' },
};

export function t(key: keyof typeof translations, lang: Language = 'en'): string {
  return translations[key]?.[lang] || key;
}

export function getWorkerCategoryLabel(category: string, lang: Language = 'en'): string {
  const categoryKey = category.toLowerCase().replace('_', '') as keyof typeof translations;
  return translations[categoryKey]?.[lang] || category;
}

export const locations = [
  'Madurai', 'Chennai', 'Trichy', 'Coimbatore', 'Salem',
  'Tirunelveli', 'Vellore', 'Dindigul', 'Thanjavur', 'Erode',
];

export const workerCategories = [
  { value: 'BUILDING_HELPER', label: { en: 'Building Helper', ta: 'கட்டிட உதவியாளர்' } },
  { value: 'MASON', label: { en: 'Mason', ta: 'கொத்தனார்' } },
  { value: 'ELECTRICIAN', label: { en: 'Electrician', ta: 'மின்சாரணர்' } },
  { value: 'PLUMBER', label: { en: 'Plumber', ta: 'குழாய் வேலை செய்பவர்' } },
  { value: 'PAINTER', label: { en: 'Painter', ta: 'ஓவியர்' } },
  { value: 'CARPENTER', label: { en: 'Carpenter', ta: 'தச்சர்' } },
  { value: 'WELDER', label: { en: 'Welder', ta: 'வெல்டர்' } },
  { value: 'CLEANER', label: { en: 'Cleaner', ta: 'சுத்தம் செய்பவர்' } },
  { value: 'DRIVER', label: { en: 'Driver', ta: 'ஓட்டுநர்' } },
  { value: 'OTHER', label: { en: 'Other', ta: 'மற்றவை' } },
];
