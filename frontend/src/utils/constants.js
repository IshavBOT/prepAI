export const TOKEN_KEY = 'prepai_token';
export const USER_KEY = 'prepai_user';

export const INTERVIEW_TYPES = [
  { value: 'DSA', label: 'DSA', description: 'Data structures & algorithms focus' },
  { value: 'SYSTEM_DESIGN', label: 'System Design', description: 'Architecture & scalability focus' },
  { value: 'MIXED', label: 'Mixed', description: 'Balanced interview simulation' },
];

export const DIFFICULTY_COLORS = {
  Easy: 'bg-green-500/20 text-green-400 border-green-500/30',
  Medium: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
  Hard: 'bg-red-500/20 text-red-400 border-red-500/30',
};

export const NAV_LINKS = [
  { label: 'Dashboard', path: '/dashboard', icon: 'LayoutDashboard' },
  { label: 'Resume', path: '/resume', icon: 'FileText' },
  { label: 'Job Analysis', path: '/job-analysis', icon: 'Briefcase' },
  { label: 'Roadmap', path: '/roadmap', icon: 'Map' },
  { label: 'Interview', path: '/interview', icon: 'Mic' },
  { label: 'Analytics', path: '/analytics', icon: 'BarChart3' },
  { label: 'Settings', path: '/settings', icon: 'Settings' },
];
