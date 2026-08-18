import { UserProfile } from '../types';

export const MOCK_USERS: UserProfile[] = [
  {
    id: 'user_dharmateja',
    name: 'Dharma Teja Kunchi',
    handle: '@dharmateja',
    role: 'admin',
    department: 'Super Admin & Campus Lead (B.Tech Computer Science & AI)',
    avatar: 'https://api.dicebear.com/7.x/initials/svg?seed=Dharma+Teja&backgroundColor=4f46e5&textColor=ffffff',
    email: 'dharmatejakunchi@gmail.com',
    phone: '+1 (555) 438-9201',
    dorm: 'Silver Oak Residences, Room 512',
    verified: true,
    isGoogleVerified: true,
    gmailVerifiedAt: Date.now() - 3600 * 1000,
    studentIdNumber: 'CAMPUS-SUPERADMIN-001',
    joinedDate: 'Fall 2023',
  },
  {
    id: 'user_dharmateja_3014',
    name: 'Dharma Teja',
    handle: '@dharmateja3014',
    role: 'admin',
    department: 'Campus Lead & Admin (B.Tech CS & AI)',
    avatar: 'https://api.dicebear.com/7.x/initials/svg?seed=Teja+Kunchi&backgroundColor=0284c7&textColor=ffffff',
    email: 'kunchidharmateja3014@gmail.com',
    phone: '+1 (555) 438-9201',
    dorm: 'Silver Oak Residences, Room 512',
    verified: true,
    isGoogleVerified: true,
    gmailVerifiedAt: Date.now() - 3600 * 1000,
    studentIdNumber: 'CAMPUS-SUPERADMIN-002',
    joinedDate: 'Fall 2023',
  },
];

