import {
  LayoutDashboard,
  Briefcase,
  Users,
  FileSearch,
  Sparkles,
  Settings,
} from 'lucide-react';

export const SIDEBAR_NAV_ITEMS = [
  {
    label: 'Overview',
    to: '/dashboard',
    icon: LayoutDashboard,
    badge: null,
  },
  {
    label: 'Jobs',
    to: '/jobs',
    icon: Briefcase,
    badge: null,
  },
  {
    label: 'Candidates',
    to: '/candidates',
    icon: Users,
    badge: 'Soon',
  },
  {
    label: 'Resume Screening',
    to: '/screening',
    icon: FileSearch,
    badge: 'Soon',
  },
  {
    label: 'AI Job Generator',
    to: '/generator',
    icon: Sparkles,
    badge: 'Soon',
  },
  {
    label: 'Settings',
    to: '/settings',
    icon: Settings,
    badge: null,
  },
];
