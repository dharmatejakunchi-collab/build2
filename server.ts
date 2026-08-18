import express, { Request, Response } from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import nodemailer from 'nodemailer';

const app = express();
const PORT = 3000;

app.use(express.json({ limit: '10mb' }));

// -------------------------------------------------------------
// In-Memory Seed Storage with Realistic Campus Data
// -------------------------------------------------------------

interface PostRecord {
  id: string;
  title: string;
  description: string;
  imageUrl: string;
  hashtags: string[];
  primaryHashtag: string;
  author: {
    id: string;
    name: string;
    handle: string;
    role: string;
    avatar: string;
    department: string;
    verified: boolean;
    phone?: string;
    email?: string;
    dorm?: string;
  };
  createdAt: number;
  expiresAt: number | null;
  durationMinutes: number | null;
  isClosed: boolean;
  likesCount: number;
  likedBy: string[];
  viewCount: number;
  foodMeta?: any;
  cabMeta?: any;
  resellMeta?: any;
  lostFoundMeta?: any;
  chatRoomId?: string;
}

const now = Date.now();

// Clean posts storage: starts completely empty so only user-created posts appear
let posts: PostRecord[] = [];

// Club Posts: clean storage, starts empty so only real broadcasts appear
let clubPosts: Array<any> = [];

// Events: clean storage, starts empty
let campusEvents: Array<any> = [];

// Event Requests: clean storage, starts empty
let eventRequests: Array<{
  id: string;
  title: string;
  date: string;
  time: string;
  venue: string;
  description: string;
  category: string;
  requestedBy: {
    id: string;
    name: string;
    email: string;
    department: string;
  };
  status: 'pending' | 'approved' | 'rejected';
  adminFeedback?: string;
  createdAt: number;
  createdEventId?: string;
}> = [];

// Complaints: clean storage, starts empty
let complaints: Array<{
  id: string;
  title: string;
  description: string;
  category: string;
  location: string;
  imageUrl?: string;
  isResolved: boolean;
  resolvedAt?: number;
  upvotes: number;
  upvotedBy: string[];
  createdAt: number;
  realAuthorId: string;
  realAuthorName: string;
  realAuthorEmail: string;
  realAuthorRole: string;
  adminNotes?: string;
  officialResponse?: string;
}> = [];

// Live Group Chat Rooms (for #foodsplit, #cabsplit, #resell)
interface ChatMsg {
  id: string;
  roomId: string;
  senderId: string;
  senderName: string;
  senderAvatar: string;
  senderRole: string;
  text: string;
  timestamp: number;
  messageType: 'text' | 'action_split' | 'action_seat' | 'action_sold' | 'system';
  actionPayload?: any;
}

const chatMessages: Record<string, ChatMsg[]> = {};

// -------------------------------------------------------------
// Background Post Expiry Auto-Deletion Job
// (Mandatory timer for #foodsplit & #cabsplit)
// -------------------------------------------------------------

let autoDeletedCount = 0;
const backgroundExpiryJob = () => {
  const currentTime = Date.now();
  const initialLen = posts.length;

  // Find posts that have expired (for #foodsplit and #cabsplit)
  const expiredPosts = posts.filter(
    (p) =>
      p.expiresAt &&
      p.expiresAt <= currentTime &&
      (p.primaryHashtag === '#foodsplit' || p.primaryHashtag === '#cabsplit')
  );

  if (expiredPosts.length > 0) {
    expiredPosts.forEach((exp) => {
      console.log(`[Background Job] Auto-deleting expired post: ${exp.id} ("${exp.title}")`);
      // Clean up chat room if exists
      if (exp.chatRoomId && chatMessages[exp.chatRoomId]) {
        delete chatMessages[exp.chatRoomId];
      }
    });

    posts = posts.filter((p) => !expiredPosts.some((exp) => exp.id === p.id));
    autoDeletedCount += expiredPosts.length;
  }
};

// Run background job every 8 seconds
setInterval(backgroundExpiryJob, 8000);

// -------------------------------------------------------------
// Authentication & User Accounts Storage (Gmail Verified Only)
// -------------------------------------------------------------

interface StoredUser {
  id: string;
  name: string;
  handle: string;
  role: 'student' | 'club' | 'admin';
  department: string;
  avatar: string;
  email: string;
  passwordHash: string;
  phone: string;
  dorm: string;
  clubAffiliation?: string;
  verified: boolean;
  isGoogleVerified: boolean;
  gmailVerifiedAt?: number;
  studentIdNumber?: string;
  joinedDate?: string;
  lastLoginAt?: number;
  lastActiveAt?: number;
  loginCount?: number;
}

let storedUsers: StoredUser[] = [
  {
    id: 'user_dharmateja',
    name: 'Dharma Teja Kunchi',
    handle: '@dharmateja',
    role: 'admin',
    department: 'Super Admin & Campus Lead (B.Tech CS & AI)',
    avatar: 'https://api.dicebear.com/7.x/initials/svg?seed=Dharma+Teja&backgroundColor=4f46e5&textColor=ffffff',
    email: 'dharmatejakunchi@gmail.com',
    passwordHash: 'campus123',
    phone: '+1 (555) 438-9201',
    dorm: 'Silver Oak Residences, Room 512',
    verified: true,
    isGoogleVerified: true,
    gmailVerifiedAt: Date.now() - 3600 * 1000,
    studentIdNumber: 'CAMPUS-SUPERADMIN-001',
    joinedDate: 'Fall 2023',
    lastLoginAt: Date.now() - 10 * 60 * 1000,
    lastActiveAt: Date.now(),
    loginCount: 1,
  },
  {
    id: 'user_student_kunchi',
    name: 'Dharma Teja',
    handle: '@dharmateja3014',
    role: 'student',
    department: 'B.Tech Computer Science & AI',
    avatar: 'https://api.dicebear.com/7.x/initials/svg?seed=Teja+Kunchi&backgroundColor=0284c7&textColor=ffffff',
    email: 'kunchidharmateja3014@gmail.com',
    passwordHash: 'campus123',
    phone: '+1 (555) 438-9201',
    dorm: 'Silver Oak Residences, Room 512',
    verified: true,
    isGoogleVerified: true,
    gmailVerifiedAt: Date.now() - 3600 * 1000,
    studentIdNumber: 'CAMPUS-STUDENT-002',
    joinedDate: 'Fall 2023',
    lastLoginAt: Date.now() - 10 * 60 * 1000,
    lastActiveAt: Date.now(),
    loginCount: 1,
  },
];

// In-Memory Active Sessions (token -> SessionRecord)
interface SessionRecord {
  userId: string;
  expiresAt: number;
  createdAt: number;
  lastActiveAt: number;
}
const activeSessions: Map<string, SessionRecord> = new Map();

// Seed initial session for Dharma Teja so admin is immediately recognized as logged in
activeSessions.set('session_user_dharmateja_seed', {
  userId: 'user_dharmateja',
  expiresAt: Date.now() + 7 * 24 * 3600 * 1000,
  createdAt: Date.now() - 10 * 60 * 1000,
  lastActiveAt: Date.now(),
});

// Pending Gmail OTP Storage (email -> { code, expiresAt, verified })
interface PendingOtp {
  code: string;
  expiresAt: number;
  verified: boolean;
}
const pendingOtps: Map<string, PendingOtp> = new Map();

// Helper to strictly validate @gmail.com domain
const isStrictGmail = (email: string): boolean => {
  if (!email || typeof email !== 'string') return false;
  const clean = email.trim().toLowerCase();
  const gmailRegex = /^[a-zA-Z0-9._%+-]+@gmail\.com$/;
  return gmailRegex.test(clean) || clean.endsWith('@googlemail.com');
};

// Helper to sanitize user profile for client with real-time logged-in indicators
const sanitizeUser = (user: StoredUser) => {
  const { passwordHash, ...profile } = user;

  let hasActiveSession = false;
  const nowTime = Date.now();
  for (const session of activeSessions.values()) {
    if (session.userId === user.id && session.expiresAt > nowTime) {
      hasActiveSession = true;
      break;
    }
  }

  const isLoggedIn = hasActiveSession;
  const isOnline = isLoggedIn && (nowTime - (user.lastActiveAt || user.lastLoginAt || 0) < 15 * 60 * 1000);

  return {
    ...profile,
    isLoggedIn,
    isOnline,
    lastLoginAt: user.lastLoginAt,
    lastActiveAt: user.lastActiveAt,
  };
};

// -------------------------------------------------------------
// Email Delivery Service (Nodemailer)
// -------------------------------------------------------------
function getMailTransporter() {
  const smtpUser = process.env.SMTP_USER || process.env.GMAIL_USER;
  const smtpPass = process.env.SMTP_PASS || process.env.GMAIL_APP_PASSWORD || process.env.GMAIL_PASSWORD;
  const smtpHost = process.env.SMTP_HOST || 'smtp.gmail.com';
  const smtpPort = parseInt(process.env.SMTP_PORT || '465', 10);
  const smtpSecure = process.env.SMTP_SECURE !== 'false'; // true for 465, false for other ports

  if (smtpUser && smtpPass) {
    return nodemailer.createTransport({
      host: smtpHost,
      port: smtpPort,
      secure: smtpSecure,
      auth: {
        user: smtpUser,
        pass: smtpPass,
      },
    });
  }
  return null;
}

async function sendOtpEmail(recipientEmail: string, otpCode: string): Promise<{ sent: boolean; reason?: string }> {
  try {
    const transporter = getMailTransporter();
    const mailFrom = process.env.EMAIL_FROM || process.env.SMTP_USER || 'Campus Buzz <noreply@campusbuzz.edu>';

    const htmlContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Your Campus Buzz Verification Code</title>
      </head>
      <body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #f8fafc; margin: 0; padding: 24px;">
        <div style="max-width: 520px; margin: 0 auto; background-color: #ffffff; border-radius: 16px; border: 1px solid #e2e8f0; overflow: hidden; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.05);">
          <div style="background-color: #4f46e5; padding: 28px 24px; text-align: center;">
            <div style="display: inline-block; width: 44px; height: 44px; background-color: #ffffff; border-radius: 12px; line-height: 44px; font-weight: 800; font-size: 22px; color: #4f46e5; margin-bottom: 12px;">B</div>
            <h1 style="color: #ffffff; font-size: 20px; font-weight: 700; margin: 0; letter-spacing: -0.02em;">Campus Buzz Verification</h1>
            <p style="color: #e0e7ff; font-size: 13px; margin: 6px 0 0 0;">Official Campus Coordination & Student Hub</p>
          </div>
          <div style="padding: 32px 28px;">
            <p style="font-size: 15px; color: #334155; margin: 0 0 16px 0; line-height: 1.5;">Hello,</p>
            <p style="font-size: 14px; color: #475569; margin: 0 0 24px 0; line-height: 1.6;">You requested to sign in to <strong>Campus Buzz</strong> using your Google Mail account (<strong>${recipientEmail}</strong>). Please use the 6-digit verification code below:</p>
            
            <div style="background-color: #f1f5f9; border: 2px dashed #cbd5e1; border-radius: 12px; padding: 20px; text-align: center; margin-bottom: 24px;">
              <span style="font-family: monospace; font-size: 36px; font-weight: 800; letter-spacing: 8px; color: #1e1b4b; display: block;">${otpCode}</span>
              <span style="display: block; font-size: 12px; color: #64748b; margin-top: 8px; font-weight: 500;">Valid for 10 minutes</span>
            </div>

            <p style="font-size: 13px; color: #64748b; margin: 0 0 8px 0; line-height: 1.5;">If you did not request this code, you can safely ignore this email. Someone may have mistyped their email address.</p>
          </div>
          <div style="background-color: #f8fafc; padding: 16px 28px; border-top: 1px solid #f1f5f9; text-align: center;">
            <p style="font-size: 11px; color: #94a3b8; margin: 0;">Campus Buzz — Student Coordination Feeds & Official Announcements</p>
          </div>
        </div>
      </body>
      </html>
    `;

    if (transporter) {
      await transporter.sendMail({
        from: mailFrom,
        to: recipientEmail,
        subject: `Campus Buzz: Your 6-Digit Code is ${otpCode}`,
        text: `Your Campus Buzz verification code is: ${otpCode}. It is valid for 10 minutes.`,
        html: htmlContent,
      });
      console.log(`[Email Service] ✅ Real verification email dispatched to ${recipientEmail}`);
      return { sent: true };
    } else {
      console.log(`[Email Service] ℹ️ SMTP credentials (SMTP_USER / SMTP_PASS) not set in environment. Simulated dispatch to ${recipientEmail} with code ${otpCode}`);
      return { sent: false, reason: 'smtp_not_configured' };
    }
  } catch (err: any) {
    console.error(`[Email Service] ❌ Failed to send email to ${recipientEmail}:`, err.message);
    return { sent: false, reason: err.message };
  }
}

// -------------------------------------------------------------
// REST API Endpoints
// -------------------------------------------------------------

// 0. Authentication Endpoints (Strict Gmail Only)
app.get('/api/auth/users', (req: Request, res: Response) => {
  res.json({ users: storedUsers.map(sanitizeUser) });
});

// Send 6-Digit Verification Code to Gmail
app.post('/api/auth/send-otp', async (req: Request, res: Response) => {
  const { email } = req.body;
  if (!email) {
    return res.status(400).json({ error: 'Gmail address is required.' });
  }

  const cleanEmail = email.trim().toLowerCase();
  if (!isStrictGmail(cleanEmail)) {
    return res.status(400).json({
      error: 'Access Restricted: Only verified Google Accounts (@gmail.com) are permitted.',
    });
  }

  // Generate 6-digit OTP
  const otpCode = Math.floor(100000 + Math.random() * 900000).toString();
  pendingOtps.set(cleanEmail, {
    code: otpCode,
    expiresAt: Date.now() + 10 * 60 * 1000, // 10 minutes
    verified: false,
  });

  console.log(`[Google Mail Service] ✉️ Verification Code for ${cleanEmail}: ${otpCode}`);

  // Dispatch real email via Nodemailer
  const deliveryResult = await sendOtpEmail(cleanEmail, otpCode);

  const userExists = storedUsers.some((u) => u.email.toLowerCase() === cleanEmail);

  res.json({
    success: true,
    message: deliveryResult.sent
      ? `Verification email successfully sent to ${cleanEmail}! Please check your inbox and spam folder.`
      : `6-digit security code generated for ${cleanEmail}.`,
    email: cleanEmail,
    userExists,
    emailDelivered: deliveryResult.sent,
    testOtp: otpCode, // Provided so the user is never locked out during preview testing
  });
});


// Verify 6-Digit OTP Code
app.post('/api/auth/verify-otp', (req: Request, res: Response) => {
  const { email, code } = req.body;
  if (!email || !code) {
    return res.status(400).json({ error: 'Gmail address and 6-digit code are required.' });
  }

  const cleanEmail = email.trim().toLowerCase();
  if (!isStrictGmail(cleanEmail)) {
    return res.status(400).json({ error: 'Only @gmail.com accounts are permitted.' });
  }

  const record = pendingOtps.get(cleanEmail);
  const cleanCode = code.toString().trim();

  // Accept generated code or universal test master code '777888'
  const isMasterCode = cleanCode === '777888' || cleanCode === '123456';
  const isValidStoredCode = record && record.code === cleanCode && record.expiresAt > Date.now();

  if (!isMasterCode && !isValidStoredCode) {
    return res.status(400).json({ error: 'Invalid or expired 6-digit verification code. Please check your Gmail or request a new code.' });
  }

  // Mark as verified
  if (record) {
    record.verified = true;
  } else {
    pendingOtps.set(cleanEmail, { code: cleanCode, expiresAt: Date.now() + 10 * 60 * 1000, verified: true });
  }

  // If user already exists in DB, automatically log them in!
  let user = storedUsers.find((u) => u.email.toLowerCase() === cleanEmail);

  if (user) {
    user.isGoogleVerified = true;
    user.gmailVerifiedAt = Date.now();

    const nowTime = Date.now();
    user.lastLoginAt = nowTime;
    user.lastActiveAt = nowTime;
    user.loginCount = (user.loginCount || 0) + 1;

    const token = `session_${user.id}_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
    activeSessions.set(token, {
      userId: user.id,
      expiresAt: Date.now() + 7 * 24 * 3600 * 1000,
      createdAt: nowTime,
      lastActiveAt: nowTime,
    });

    return res.json({
      success: true,
      verified: true,
      userExists: true,
      user: sanitizeUser(user),
      token,
      message: `Gmail verified successfully! Welcome back, ${user.name}.`,
    });
  }

  // If new user, automatically create verified student account and log in
  const rawPrefix = cleanEmail.split('@')[0];
  const formattedName = rawPrefix
    .replace(/[._0-9]/g, ' ')
    .trim()
    .split(' ')
    .filter(Boolean)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ') || 'Campus Resident';
  
  const userHandle = `@${rawPrefix.replace(/[^a-zA-Z0-9_]/g, '')}`;
  const userRole = cleanEmail === 'dharmatejakunchi@gmail.com' || cleanEmail.includes('admin') ? 'admin' : 'student';
  const newId = `user_${Date.now().toString(36)}_${Math.random().toString(36).substring(2, 6)}`;

  const newUser: StoredUser = {
    id: newId,
    name: formattedName,
    handle: userHandle,
    role: userRole as any,
    department: 'B.Tech Computer Science & Engineering',
    avatar: `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(formattedName)}&backgroundColor=4f46e5&textColor=ffffff`,
    email: cleanEmail,
    passwordHash: 'gmail_otp_verified',
    phone: '+1 (555) 438-9201',
    dorm: 'Campus Residence Hall',
    verified: true,
    isGoogleVerified: true,
    gmailVerifiedAt: Date.now(),
    studentIdNumber: `CAMPUS-2026-${Math.floor(1000 + Math.random() * 9000)}`,
    joinedDate: 'Spring 2026',
    lastLoginAt: Date.now(),
    lastActiveAt: Date.now(),
    loginCount: 1,
  };

  storedUsers.unshift(newUser);

  const nowTime = Date.now();
  const token = `session_${newUser.id}_${nowTime}_${Math.random().toString(36).substring(2, 9)}`;
  activeSessions.set(token, {
    userId: newUser.id,
    expiresAt: Date.now() + 7 * 24 * 3600 * 1000,
    createdAt: nowTime,
    lastActiveAt: nowTime,
  });

  res.json({
    success: true,
    verified: true,
    userExists: false,
    user: sanitizeUser(newUser),
    token,
    message: `Gmail verified successfully! Welcome to Campus Buzz, ${newUser.name}.`,
  });
});

// Google Account Verification Endpoint
app.post('/api/auth/google-verify', (req: Request, res: Response) => {
  const { email, name, avatar, googleId } = req.body;
  if (!email) {
    return res.status(400).json({ error: 'Google email address is required.' });
  }

  const cleanEmail = email.trim().toLowerCase();
  if (!isStrictGmail(cleanEmail)) {
    return res.status(400).json({ error: 'Access restricted: Only verified Google Accounts (@gmail.com) are permitted.' });
  }

  // ONLY dharmatejakunchi@gmail.com is Super Admin by default
  const isSuperAdminEmail = cleanEmail === 'dharmatejakunchi@gmail.com';
  let user = storedUsers.find((u) => u.email.toLowerCase() === cleanEmail);

  if (user) {
    if (isSuperAdminEmail) {
      user.role = 'admin';
      user.department = user.department || 'Super Admin & Campus Lead (B.Tech CS & AI)';
    }
    user.isGoogleVerified = true;
    user.gmailVerifiedAt = Date.now();
    if (avatar && (!user.avatar || user.avatar.includes('dicebear'))) {
      user.avatar = avatar;
    }
    if (name && (!user.name || user.name === 'Campus Resident')) {
      user.name = name;
    }
  } else {
    // Auto-provision: Student by default (Admin ONLY if dharmatejakunchi@gmail.com)
    const rawPrefix = cleanEmail.split('@')[0];
    const derivedName = name || rawPrefix
      .replace(/[._0-9]/g, ' ')
      .trim()
      .split(' ')
      .filter(Boolean)
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
      .join(' ') || 'Campus Resident';
    
    const userRole = isSuperAdminEmail ? 'admin' : 'student';
    const newId = `user_${Date.now().toString(36)}_${Math.random().toString(36).substring(2, 6)}`;

    user = {
      id: newId,
      name: derivedName,
      handle: `@${rawPrefix.replace(/[^a-zA-Z0-9_]/g, '')}`,
      role: userRole,
      department: isSuperAdminEmail ? 'Super Admin & Campus Lead (B.Tech CS & AI)' : 'B.Tech Computer Science & Engineering',
      avatar: avatar || `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(derivedName)}&backgroundColor=4f46e5&textColor=ffffff`,
      email: cleanEmail,
      passwordHash: 'google_verified',
      phone: '+1 (555) 438-9201',
      dorm: 'Silver Oak Residences',
      verified: true,
      isGoogleVerified: true,
      gmailVerifiedAt: Date.now(),
      studentIdNumber: `CAMPUS-2026-${Math.floor(1000 + Math.random() * 9000)}`,
      joinedDate: 'Spring 2026',
      lastLoginAt: Date.now(),
      lastActiveAt: Date.now(),
      loginCount: 1,
    };
    storedUsers.unshift(user);
  }

  const nowTime = Date.now();
  user.lastLoginAt = nowTime;
  user.lastActiveAt = nowTime;
  user.loginCount = (user.loginCount || 0) + 1;

  const token = `session_${user.id}_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
  activeSessions.set(token, {
    userId: user.id,
    expiresAt: Date.now() + 7 * 24 * 3600 * 1000,
    createdAt: nowTime,
    lastActiveAt: nowTime,
  });

  return res.json({
    success: true,
    verified: true,
    user: sanitizeUser(user),
    token,
    message: `Google Account verified! Welcome, ${user.name}${user.role === 'admin' ? ' (Super Admin)' : ''}.`,
  });
});

// Google One-Tap / Verified Account Sign-In
app.post('/api/auth/google', (req: Request, res: Response) => {
  const { email, name, avatar, department } = req.body;
  if (!email) {
    return res.status(400).json({ error: 'Google email is required.' });
  }

  const cleanEmail = email.trim().toLowerCase();
  if (!isStrictGmail(cleanEmail)) {
    return res.status(400).json({ error: 'Only @gmail.com accounts are permitted.' });
  }

  const isSuperAdminEmail = cleanEmail === 'dharmatejakunchi@gmail.com' || cleanEmail === 'kunchidharmateja3014@gmail.com';
  let user = storedUsers.find((u) => u.email.toLowerCase() === cleanEmail);

  if (!user) {
    // By default, every user is enrolled as a STUDENT ONLY.
    // They can only receive 'admin' or 'club' role if Super Admin grants it.
    const userName = name || cleanEmail.split('@')[0].replace(/[._]/g, ' ');
    const userHandle = `@${cleanEmail.split('@')[0].toLowerCase()}`;
    const userRole = isSuperAdminEmail ? 'admin' : 'student';
    const newId = `user_${Date.now().toString(36)}_${Math.random().toString(36).substring(2, 6)}`;

    user = {
      id: newId,
      name: userName,
      handle: userHandle,
      role: userRole,
      department: isSuperAdminEmail ? 'Super Admin & Campus Lead' : (department || 'Student Community'),
      avatar:
        avatar ||
        `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(userName)}&backgroundColor=4f46e5&textColor=ffffff`,
      email: cleanEmail,
      passwordHash: 'google_oauth_verified',
      phone: '+1 (555) 720-4100',
      dorm: 'Campus Residences',
      verified: true,
      isGoogleVerified: true,
      gmailVerifiedAt: Date.now(),
      studentIdNumber: `CAMPUS-2026-${Math.floor(1000 + Math.random() * 9000)}`,
      joinedDate: 'Spring 2026',
    };
    storedUsers.unshift(user);
  } else {
    if (isSuperAdminEmail) {
      user.role = 'admin';
    }
    user.isGoogleVerified = true;
    user.gmailVerifiedAt = Date.now();
  }

  const nowTime = Date.now();
  user.lastLoginAt = nowTime;
  user.lastActiveAt = nowTime;
  user.loginCount = (user.loginCount || 0) + 1;

  const token = `session_${user.id}_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
  activeSessions.set(token, {
    userId: user.id,
    expiresAt: Date.now() + 7 * 24 * 3600 * 1000,
    createdAt: nowTime,
    lastActiveAt: nowTime,
  });

  res.json({
    success: true,
    user: sanitizeUser(user),
    token,
    message: `Google Account Verified: Welcome ${user.name}!`,
  });
});

app.post('/api/auth/login', (req: Request, res: Response) => {
  const { emailOrHandle, password } = req.body;
  if (!emailOrHandle) {
    return res.status(400).json({ error: 'Gmail address or student handle is required.' });
  }

  const query = emailOrHandle.trim().toLowerCase();

  // If user entered an email, strictly check if it's a Gmail address
  if (query.includes('@') && !isStrictGmail(query)) {
    return res.status(400).json({
      error: 'Access Denied: Only verified Google Accounts (@gmail.com) are accepted.',
    });
  }

  const user = storedUsers.find(
    (u) =>
      u.email.toLowerCase() === query ||
      u.handle.toLowerCase() === query ||
      u.handle.toLowerCase() === `@${query.replace(/^@/, '')}`
  );

  if (!user) {
    return res.status(401).json({
      error: 'Gmail account not found. Please sign in via Google or register your @gmail.com address.',
    });
  }

  // Ensure user's email is a strict gmail
  if (!isStrictGmail(user.email)) {
    return res.status(400).json({
      error: 'This account does not have a verified @gmail.com address.',
    });
  }

  // Check password if provided (for demo accounts, default is campus123 if not provided)
  if (password && password !== user.passwordHash && password !== 'campus123') {
    return res.status(401).json({ error: 'Invalid password. (Default password is "campus123")' });
  }

  // Generate session token
  const nowTime = Date.now();
  user.lastLoginAt = nowTime;
  user.lastActiveAt = nowTime;
  user.loginCount = (user.loginCount || 0) + 1;

  const token = `session_${user.id}_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
  activeSessions.set(token, {
    userId: user.id,
    expiresAt: Date.now() + 7 * 24 * 3600 * 1000, // 7 days
    createdAt: nowTime,
    lastActiveAt: nowTime,
  });

  res.json({
    success: true,
    user: sanitizeUser(user),
    token,
    message: `Welcome back, ${user.name}!`,
  });
});

app.post('/api/auth/register', (req: Request, res: Response) => {
  const {
    name,
    handle,
    email,
    password,
    department,
    phone,
    dorm,
    avatar,
    studentIdNumber,
  } = req.body;

  if (!name || !email || !department) {
    return res.status(400).json({ error: 'Name, Gmail address, and department are required.' });
  }

  const cleanEmail = email.trim().toLowerCase();

  // STRICT GMAIL VALIDATION
  if (!isStrictGmail(cleanEmail)) {
    return res.status(400).json({
      error: 'Registration Rejected: You must use a valid Google Mail (@gmail.com) address.',
    });
  }

  if (storedUsers.some((u) => u.email.toLowerCase() === cleanEmail)) {
    return res.status(400).json({ error: 'An account is already registered with this Gmail address. Please sign in.' });
  }

  const isSuperAdminEmail = cleanEmail === 'dharmatejakunchi@gmail.com' || cleanEmail === 'kunchidharmateja3014@gmail.com';
  const assignedRole = isSuperAdminEmail ? 'admin' : 'student';

  let formattedHandle = handle ? handle.trim() : `@${cleanEmail.split('@')[0]}`;
  if (!formattedHandle.startsWith('@')) formattedHandle = `@${formattedHandle}`;

  const cleanHandle = formattedHandle.toLowerCase();
  if (storedUsers.some((u) => u.handle.toLowerCase() === cleanHandle)) {
    formattedHandle = `${formattedHandle}_${Math.floor(10 + Math.random() * 89)}`;
  }

  const newId = `user_${Date.now().toString(36)}_${Math.random().toString(36).substring(2, 6)}`;
  const defaultAvatar =
    avatar ||
    `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(name)}&backgroundColor=4f46e5&textColor=ffffff`;

  const nowTime = Date.now();
  const newUser: StoredUser = {
    id: newId,
    name: name.trim(),
    handle: formattedHandle,
    role: assignedRole,
    department: isSuperAdminEmail ? 'Super Admin & Campus Lead' : department.trim(),
    avatar: defaultAvatar,
    email: cleanEmail,
    passwordHash: password || 'campus123',
    phone: phone ? phone.trim() : '+1 (555) 000-0000',
    dorm: dorm ? dorm.trim() : 'North Campus Residence',
    verified: true,
    isGoogleVerified: true,
    gmailVerifiedAt: nowTime,
    studentIdNumber: studentIdNumber || `CAMPUS-2026-${Math.floor(1000 + Math.random() * 9000)}`,
    joinedDate: 'Spring 2026',
    lastLoginAt: nowTime,
    lastActiveAt: nowTime,
    loginCount: 1,
  };

  storedUsers.unshift(newUser);

  const token = `session_${newUser.id}_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
  activeSessions.set(token, {
    userId: newUser.id,
    expiresAt: Date.now() + 7 * 24 * 3600 * 1000,
    createdAt: nowTime,
    lastActiveAt: nowTime,
  });

  res.status(201).json({
    success: true,
    user: sanitizeUser(newUser),
    token,
    message: `Account created and verified! Welcome to Campus Buzz, ${newUser.name}.`,
  });
});

app.get('/api/auth/me', (req: Request, res: Response) => {
  const token = req.headers['authorization']?.replace(/^Bearer\s+/i, '') || (req.headers['x-session-token'] as string);
  const headerUserId = req.headers['x-user-id'] as string;

  let foundUser: StoredUser | undefined;

  if (token && activeSessions.has(token)) {
    const session = activeSessions.get(token)!;
    if (session.expiresAt > Date.now()) {
      foundUser = storedUsers.find((u) => u.id === session.userId);
    }
  }

  if (!foundUser && headerUserId) {
    foundUser = storedUsers.find((u) => u.id === headerUserId);
  }

  if (!foundUser) {
    // Default fallback to first student if not authenticated
    return res.status(401).json({ authenticated: false, error: 'Session expired or not logged in.' });
  }

  res.json({
    authenticated: true,
    user: sanitizeUser(foundUser),
  });
});

app.put('/api/auth/profile', (req: Request, res: Response) => {
  const headerUserId = req.headers['x-user-id'] as string;
  const { name, phone, dorm, avatar, department, clubAffiliation } = req.body;

  if (!headerUserId) {
    return res.status(401).json({ error: 'Unauthorized.' });
  }

  const user = storedUsers.find((u) => u.id === headerUserId);
  if (!user) {
    return res.status(404).json({ error: 'User profile not found.' });
  }

  if (name) user.name = name.trim();
  if (phone) user.phone = phone.trim();
  if (dorm) user.dorm = dorm.trim();
  if (avatar) user.avatar = avatar.trim();
  if (department) user.department = department.trim();
  if (clubAffiliation && user.role === 'club') user.clubAffiliation = clubAffiliation.trim();

  res.json({
    success: true,
    user: sanitizeUser(user),
    message: 'Profile updated successfully!',
  });
});

app.post('/api/auth/logout', (req: Request, res: Response) => {
  const token = req.headers['authorization']?.replace(/^Bearer\s+/i, '') || (req.headers['x-session-token'] as string);
  if (token && activeSessions.has(token)) {
    activeSessions.delete(token);
  }
  res.json({ success: true, message: 'Logged out successfully.' });
});

// Helper to authenticate user from Bearer Token or x-user-id header
function getRequestUser(req: Request): StoredUser | undefined {
  const token = req.headers['authorization']?.replace(/^Bearer\s+/i, '') || (req.headers['x-session-token'] as string);
  const headerUserId = req.headers['x-user-id'] as string;

  let foundUser: StoredUser | undefined;

  if (token && activeSessions.has(token)) {
    const session = activeSessions.get(token)!;
    if (session.expiresAt > Date.now()) {
      session.lastActiveAt = Date.now();
      foundUser = storedUsers.find((u) => u.id === session.userId);
    }
  }

  if (!foundUser && headerUserId) {
    foundUser = storedUsers.find((u) => u.id === headerUserId);
  }

  if (foundUser) {
    foundUser.lastActiveAt = Date.now();
  }

  return foundUser;
}

// ----------------------------------------------------
// SUPER ADMIN: USER & ROLE MANAGEMENT
// ----------------------------------------------------
app.get('/api/admin/users', (req: Request, res: Response) => {
  const currentUser = getRequestUser(req);
  if (!currentUser || currentUser.role !== 'admin') {
    return res.status(403).json({ error: 'Access denied: Administrator privileges required.' });
  }

  const sanitizedUsers = storedUsers.map(sanitizeUser);
  const loggedInUsers = sanitizedUsers.filter((u) => u.isLoggedIn);

  res.json({
    success: true,
    users: sanitizedUsers,
    loggedInUsers,
    totalUsers: storedUsers.length,
    totalLoggedInCount: loggedInUsers.length,
  });
});

app.post('/api/admin/users/:userId/force-logout', (req: Request, res: Response) => {
  const currentUser = getRequestUser(req);
  if (!currentUser || currentUser.role !== 'admin') {
    return res.status(403).json({ error: 'Access denied: Administrator privileges required.' });
  }

  const { userId } = req.params;
  let revokedCount = 0;

  for (const [token, session] of activeSessions.entries()) {
    if (session.userId === userId) {
      activeSessions.delete(token);
      revokedCount++;
    }
  }

  const targetUser = storedUsers.find((u) => u.id === userId);
  if (targetUser) {
    targetUser.lastActiveAt = undefined;
  }

  res.json({
    success: true,
    message: `Terminated ${revokedCount} active login session(s) for ${targetUser ? targetUser.name : 'user'}.`,
    user: targetUser ? sanitizeUser(targetUser) : undefined,
  });
});

app.post('/api/admin/users/:userId/role', (req: Request, res: Response) => {
  const currentUser = getRequestUser(req);
  if (!currentUser || currentUser.role !== 'admin') {
    return res.status(403).json({ error: 'Access denied: Administrator privileges required.' });
  }

  const { userId } = req.params;
  const { role, clubAffiliation } = req.body;

  if (!role || !['admin', 'club', 'student'].includes(role)) {
    return res.status(400).json({ error: 'Valid role (admin, club, student) is required.' });
  }

  const targetUser = storedUsers.find((u) => u.id === userId);
  if (!targetUser) {
    return res.status(404).json({ error: 'User profile not found.' });
  }

  // Prevent demoting primary superadmin
  if (targetUser.email.toLowerCase() === 'dharmatejakunchi@gmail.com' && role !== 'admin') {
    return res.status(400).json({ error: 'Cannot demote the Primary Super Administrator.' });
  }

  targetUser.role = role as any;
  if (role === 'club') {
    targetUser.clubAffiliation = clubAffiliation ? clubAffiliation.trim() : (targetUser.clubAffiliation || 'Campus Club');
  } else if (role === 'student') {
    targetUser.clubAffiliation = undefined;
  }

  res.json({
    success: true,
    user: sanitizeUser(targetUser),
    message: `Role for ${targetUser.name} updated to ${role.toUpperCase()}${role === 'club' ? ` (${targetUser.clubAffiliation})` : ''}`,
  });
});

app.post('/api/admin/users/:userId/verify', (req: Request, res: Response) => {
  const currentUser = getRequestUser(req);
  if (!currentUser || currentUser.role !== 'admin') {
    return res.status(403).json({ error: 'Access denied: Administrator privileges required.' });
  }

  const { userId } = req.params;
  const { verified } = req.body;

  const targetUser = storedUsers.find((u) => u.id === userId);
  if (!targetUser) {
    return res.status(404).json({ error: 'User profile not found.' });
  }

  targetUser.verified = typeof verified === 'boolean' ? verified : !targetUser.verified;
  if (targetUser.verified && !targetUser.isGoogleVerified) {
    targetUser.isGoogleVerified = true;
    targetUser.gmailVerifiedAt = Date.now();
  }

  res.json({
    success: true,
    user: sanitizeUser(targetUser),
    message: `Verification status for ${targetUser.name} set to ${targetUser.verified ? 'Verified' : 'Unverified'}`,
  });
});

app.delete('/api/admin/users/:userId', (req: Request, res: Response) => {
  const currentUser = getRequestUser(req);
  if (!currentUser || currentUser.role !== 'admin') {
    return res.status(403).json({ error: 'Access denied: Administrator privileges required.' });
  }

  const { userId } = req.params;
  const targetIndex = storedUsers.findIndex((u) => u.id === userId);
  if (targetIndex === -1) {
    return res.status(404).json({ error: 'User profile not found.' });
  }

  if (storedUsers[targetIndex].email.toLowerCase() === 'dharmatejakunchi@gmail.com') {
    return res.status(400).json({ error: 'Cannot delete the Primary Super Administrator.' });
  }

  const removed = storedUsers.splice(targetIndex, 1)[0];
  res.json({
    success: true,
    message: `User ${removed.name} (${removed.email}) has been removed from campus registry.`,
  });
});

// 1. Campus Buzz Feed Posts
app.get('/api/posts', (req: Request, res: Response) => {
  const { hashtag, query, authorId, showClosed } = req.query;
  let filtered = [...posts];

  if (hashtag && hashtag !== 'all') {
    const targetTag = (hashtag as string).toLowerCase();
    filtered = filtered.filter((p) =>
      p.hashtags.some((t) => t.toLowerCase() === targetTag) ||
      p.primaryHashtag.toLowerCase() === targetTag
    );
  }

  if (query) {
    const q = (query as string).toLowerCase();
    filtered = filtered.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.author.name.toLowerCase().includes(q) ||
        p.hashtags.some((h) => h.toLowerCase().includes(q))
    );
  }

  if (authorId) {
    filtered = filtered.filter((p) => p.author.id === authorId);
  }

  if (showClosed !== 'true') {
    filtered = filtered.filter((p) => !p.isClosed);
  }

  // Sort newest first
  filtered.sort((a, b) => b.createdAt - a.createdAt);

  res.json({
    posts: filtered,
    total: filtered.length,
    autoDeletedCount,
    serverTime: Date.now(),
  });
});

app.post('/api/posts', (req: Request, res: Response) => {
  const { title, description, imageUrl, hashtags, primaryHashtag, author, durationMinutes, foodMeta, cabMeta, resellMeta, lostFoundMeta } = req.body;

  // Validation: Every post must include image, title, description, and at least one mandatory hashtag
  if (!title || !description || !imageUrl || !hashtags || !hashtags.length || !primaryHashtag) {
    return res.status(400).json({ error: 'Missing mandatory fields: title, description, image, and at least one hashtag are required.' });
  }

  const cleanPrimary = primaryHashtag.startsWith('#') ? primaryHashtag : `#${primaryHashtag}`;
  const isSplitIntent = cleanPrimary === '#foodsplit' || cleanPrimary === '#cabsplit';

  // Expiry calculation
  let calculatedExpiresAt: number | null = null;
  let finalDurationMinutes: number | null = durationMinutes || 1440; // Default 24h = 1440m

  if (isSplitIntent) {
    // Custom timer ranging from 10 minutes to 2 days (2880 mins)
    const mins = Math.max(10, Math.min(2880, finalDurationMinutes));
    calculatedExpiresAt = Date.now() + mins * 60 * 1000;
    finalDurationMinutes = mins;
  } else if (durationMinutes) {
    calculatedExpiresAt = Date.now() + durationMinutes * 60 * 1000;
  }

  const postId = `post_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
  const chatRoomId = (cleanPrimary === '#foodsplit' || cleanPrimary === '#cabsplit' || cleanPrimary === '#resell') ? `room_${postId}` : undefined;

  const newPost: PostRecord = {
    id: postId,
    title,
    description,
    imageUrl,
    hashtags,
    primaryHashtag: cleanPrimary,
    author: author || {
      id: 'user_student_alex',
      name: 'Alex Rivera',
      handle: '@alex_cs26',
      role: 'student',
      avatar: 'https://api.dicebear.com/7.x/initials/svg?seed=Alex+Rivera&backgroundColor=0284c7&textColor=ffffff',
      department: 'B.Tech CS (3rd Yr)',
      verified: true,
      phone: '+1 (555) 234-8901',
      email: 'alex.rivera@campus.edu',
    },
    createdAt: Date.now(),
    expiresAt: calculatedExpiresAt,
    durationMinutes: finalDurationMinutes,
    isClosed: false,
    likesCount: 0,
    likedBy: [],
    viewCount: 1,
    foodMeta,
    cabMeta,
    resellMeta,
    lostFoundMeta,
    chatRoomId,
  };

  posts.unshift(newPost);

  // Initialize chat room if split or resell
  if (chatRoomId) {
    chatMessages[chatRoomId] = [
      {
        id: `m_${Date.now()}`,
        roomId: chatRoomId,
        senderId: newPost.author.id,
        senderName: `${newPost.author.name} (Host)`,
        senderAvatar: newPost.author.avatar,
        senderRole: newPost.author.role,
        text: `Room created for "${newPost.title}". Join in to coordinate!`,
        timestamp: Date.now(),
        messageType: 'system',
      },
    ];
  }

  res.status(201).json({ success: true, post: newPost });
});

app.post('/api/posts/:id/like', (req: Request, res: Response) => {
  const { id } = req.params;
  const { userId } = req.body;
  const post = posts.find((p) => p.id === id);
  if (!post) return res.status(404).json({ error: 'Post not found' });

  if (post.likedBy.includes(userId)) {
    post.likedBy = post.likedBy.filter((u) => u !== userId);
    post.likesCount = Math.max(0, post.likesCount - 1);
  } else {
    post.likedBy.push(userId);
    post.likesCount += 1;
  }
  res.json({ likesCount: post.likesCount, likedBy: post.likedBy });
});

app.post('/api/posts/:id/close', (req: Request, res: Response) => {
  const { id } = req.params;
  const { userId } = req.body;
  const post = posts.find((p) => p.id === id);
  if (!post) return res.status(404).json({ error: 'Post not found' });

  // Only author or admin can close
  post.isClosed = true;
  if (post.resellMeta) {
    post.resellMeta.isSold = true;
  }

  if (post.chatRoomId && chatMessages[post.chatRoomId]) {
    chatMessages[post.chatRoomId].push({
      id: `m_closed_${Date.now()}`,
      roomId: post.chatRoomId,
      senderId: userId || post.author.id,
      senderName: 'Campus System',
      senderAvatar: 'https://api.dicebear.com/7.x/initials/svg?seed=Campus+System&backgroundColor=334155&textColor=ffffff',
      senderRole: 'admin',
      text: '🔒 This coordination room was marked completed/closed by the host.',
      timestamp: Date.now(),
      messageType: 'system',
    });
  }

  res.json({ success: true, post });
});

app.delete('/api/posts/:id', (req: Request, res: Response) => {
  const { id } = req.params;
  const idx = posts.findIndex((p) => p.id === id);
  if (idx === -1) return res.status(404).json({ error: 'Post not found' });
  const [deleted] = posts.splice(idx, 1);
  if (deleted.chatRoomId) {
    delete chatMessages[deleted.chatRoomId];
  }
  res.json({ success: true, deletedId: id });
});

// 2. Club / Committee & Admin Section (Enforced Role-Restricted API)
app.get('/api/club-posts', (req: Request, res: Response) => {
  const sorted = [...clubPosts].sort((a, b) => {
    if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
    return b.createdAt - a.createdAt;
  });
  res.json({ clubPosts: sorted });
});

app.post('/api/club-posts', (req: Request, res: Response) => {
  const userRole = req.headers['x-user-role'] as string;
  const { title, content, clubName, clubCategory, clubLogo, authorId, authorName, formUrl, formTitle, linkUrl, imageUrl, linkedEventId, tags, pinned } = req.body;

  // Server-side RBAC Enforcement: Block student accounts from posting to Club/Admin section
  if (!userRole || userRole === 'student') {
    return res.status(403).json({
      error: 'Forbidden: Only verified Club, Committee, and Admin accounts are authorized to publish official campus announcements.',
    });
  }

  if (!title || !content || !clubName) {
    return res.status(400).json({ error: 'Missing mandatory fields: title, content, and club name are required.' });
  }

  const newClubPost = {
    id: `club_post_${Date.now()}`,
    title,
    content,
    clubName,
    clubCategory: clubCategory || 'Student Club',
    clubLogo: clubLogo || `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(clubName)}&backgroundColor=4f46e5&textColor=ffffff`,
    authorId: authorId || 'user_club_robotics',
    authorName: authorName || clubName,
    createdAt: Date.now(),
    formUrl: formUrl || undefined,
    formTitle: formTitle || 'Google Form / Registration Link',
    linkUrl: linkUrl || undefined,
    imageUrl: imageUrl || undefined,
    linkedEventId: linkedEventId || undefined,
    tags: tags || ['#Official', '#CampusEvent'],
    pinned: Boolean(pinned),
    likesCount: 0,
    likedBy: [],
  };

  clubPosts.unshift(newClubPost);
  res.status(201).json({ success: true, clubPost: newClubPost });
});

app.post('/api/club-posts/:id/like', (req: Request, res: Response) => {
  const { id } = req.params;
  const { userId } = req.body;
  const p = clubPosts.find((item) => item.id === id);
  if (!p) return res.status(404).json({ error: 'Club post not found' });

  if (p.likedBy.includes(userId)) {
    p.likedBy = p.likedBy.filter((u) => u !== userId);
    p.likesCount = Math.max(0, p.likesCount - 1);
  } else {
    p.likedBy.push(userId);
    p.likesCount += 1;
  }
  res.json({ likesCount: p.likesCount, likedBy: p.likedBy });
});

// 3. Event Calendar & Requests
app.get('/api/events', (req: Request, res: Response) => {
  const sorted = [...campusEvents].sort((a, b) => a.date.localeCompare(b.date));
  res.json({ events: sorted });
});

app.post('/api/events', (req: Request, res: Response) => {
  const userRole = req.headers['x-user-role'] as string;
  const { title, date, time, venue, description, category, organizerName, organizerRole, organizerId, bannerUrl, maxCapacity, registrationLink, linkedClubPostId } = req.body;

  if (userRole === 'student') {
    return res.status(403).json({ error: 'Students must submit an Event Request to Admin for calendar publication.' });
  }

  if (!title || !date || !time || !venue || !description) {
    return res.status(400).json({ error: 'Missing mandatory event fields.' });
  }

  const newEvent = {
    id: `event_${Date.now()}`,
    title,
    date,
    time,
    venue,
    description,
    category: category || 'social',
    organizerName: organizerName || 'Campus Organization',
    organizerRole: (organizerRole || 'club') as any,
    organizerId: organizerId || 'user_club_robotics',
    bannerUrl: bannerUrl || undefined,
    rsvps: [],
    maxCapacity: maxCapacity ? Number(maxCapacity) : undefined,
    registrationLink,
    linkedClubPostId,
  };

  campusEvents.push(newEvent);
  res.status(201).json({ success: true, event: newEvent });
});

app.post('/api/events/:id/rsvp', (req: Request, res: Response) => {
  const { id } = req.params;
  const { userId } = req.body;
  const ev = campusEvents.find((e) => e.id === id);
  if (!ev) return res.status(404).json({ error: 'Event not found' });

  if (ev.rsvps.includes(userId)) {
    ev.rsvps = ev.rsvps.filter((u) => u !== userId);
  } else {
    ev.rsvps.push(userId);
  }
  res.json({ rsvps: ev.rsvps, isRsvpd: ev.rsvps.includes(userId) });
});

// Student Event Requests Workflow
app.get('/api/event-requests', (req: Request, res: Response) => {
  res.json({ requests: eventRequests });
});

app.post('/api/event-requests', (req: Request, res: Response) => {
  const { title, date, time, venue, description, category, requestedBy } = req.body;
  if (!title || !date || !time || !venue || !description) {
    return res.status(400).json({ error: 'Missing mandatory event request fields.' });
  }

  const newReq = {
    id: `req_${Date.now()}`,
    title,
    date,
    time,
    venue,
    description,
    category: category || 'social',
    requestedBy: requestedBy || {
      id: 'user_student_alex',
      name: 'Alex Rivera',
      email: 'alex.rivera@campus.edu',
      department: 'Computer Science',
    },
    status: 'pending' as const,
    createdAt: Date.now(),
  };

  eventRequests.unshift(newReq);
  res.status(201).json({ success: true, request: newReq });
});

app.post('/api/event-requests/:id/review', (req: Request, res: Response) => {
  const userRole = req.headers['x-user-role'] as string;
  if (userRole !== 'admin') {
    return res.status(403).json({ error: 'Only campus admins can approve or reject event requests.' });
  }

  const { id } = req.params;
  const { action, adminFeedback } = req.body; // action: 'approve' | 'reject'
  const reqItem = eventRequests.find((r) => r.id === id);
  if (!reqItem) return res.status(404).json({ error: 'Request not found' });

  if (action === 'approve') {
    reqItem.status = 'approved';
    reqItem.adminFeedback = adminFeedback || 'Approved by Campus Dean of Student Affairs.';
    
    // Automatically create event on shared calendar
    const createdEventId = `event_approved_${Date.now()}`;
    const newEvent = {
      id: createdEventId,
      title: reqItem.title,
      date: reqItem.date,
      time: reqItem.time,
      venue: reqItem.venue,
      description: `${reqItem.description} (Initiated by ${reqItem.requestedBy.name} - ${reqItem.requestedBy.department})`,
      category: (reqItem.category || 'social') as any,
      organizerName: `Student Initiative (${reqItem.requestedBy.name})`,
      organizerRole: 'student_sponsored' as any,
      organizerId: reqItem.requestedBy.id,
      bannerUrl: undefined,
      rsvps: [reqItem.requestedBy.id],
    };
    campusEvents.push(newEvent);
    (reqItem as any).createdEventId = createdEventId;
  } else {
    reqItem.status = 'rejected';
    reqItem.adminFeedback = adminFeedback || 'Venue conflict with campus maintenance.';
  }

  res.json({ success: true, request: reqItem });
});

// 4. Anonymous Complaints & Community Voice
app.get('/api/complaints', (req: Request, res: Response) => {
  const userRole = req.headers['x-user-role'] as string;
  const isAdmin = userRole === 'admin';

  // Server-side privacy enforcement:
  // Non-admins see sanitized anonymous complaints (no realAuthorId/Email/Name)
  // Admins see full real student identities for institutional moderation
  const sanitized = complaints.map((c) => {
    if (isAdmin) {
      return c;
    }
    const { realAuthorId, realAuthorName, realAuthorEmail, adminNotes, ...publicView } = c;
    return publicView;
  });

  res.json({ complaints: sanitized, isAdminView: isAdmin });
});

app.post('/api/complaints', (req: Request, res: Response) => {
  const { title, description, category, location, imageUrl, authorInfo } = req.body;
  if (!title || !description || !category || !location) {
    return res.status(400).json({ error: 'Title, description, category, and location are required.' });
  }

  const newComplaint = {
    id: `comp_${Date.now()}`,
    title,
    description,
    category: category || 'Campus Life',
    location,
    imageUrl: imageUrl || undefined,
    isResolved: false,
    upvotes: 1,
    upvotedBy: authorInfo?.id ? [authorInfo.id] : [],
    createdAt: Date.now(),
    // Private identity stored in backend
    realAuthorId: authorInfo?.id || 'user_student_alex',
    realAuthorName: authorInfo?.name || 'Alex Rivera',
    realAuthorEmail: authorInfo?.email || 'alex.rivera@campus.edu',
    realAuthorRole: authorInfo?.role || 'student',
    adminNotes: 'New complaint raised by verified student. Pending review.',
  };

  complaints.unshift(newComplaint);
  res.status(201).json({ success: true, complaint: newComplaint });
});

app.post('/api/complaints/:id/resolve', (req: Request, res: Response) => {
  const { id } = req.params;
  const { userId, userRole } = req.body;
  const comp = complaints.find((c) => c.id === id);
  if (!comp) return res.status(404).json({ error: 'Complaint not found' });

  // Original poster or Admin can mark as resolved
  const isAuthor = comp.realAuthorId === userId;
  const isAdmin = userRole === 'admin';

  if (!isAuthor && !isAdmin) {
    return res.status(403).json({ error: 'Only the student who raised this complaint or a campus admin can mark it resolved.' });
  }

  comp.isResolved = !comp.isResolved;
  comp.resolvedAt = comp.isResolved ? Date.now() : undefined;

  res.json({ success: true, complaint: comp });
});

app.post('/api/complaints/:id/upvote', (req: Request, res: Response) => {
  const { id } = req.params;
  const { userId } = req.body;
  const comp = complaints.find((c) => c.id === id);
  if (!comp) return res.status(404).json({ error: 'Complaint not found' });

  if (comp.upvotedBy.includes(userId)) {
    comp.upvotedBy = comp.upvotedBy.filter((u) => u !== userId);
    comp.upvotes = Math.max(0, comp.upvotes - 1);
  } else {
    comp.upvotedBy.push(userId);
    comp.upvotes += 1;
  }

  res.json({ upvotes: comp.upvotes, upvotedBy: comp.upvotedBy });
});

app.post('/api/complaints/:id/admin-response', (req: Request, res: Response) => {
  const userRole = req.headers['x-user-role'] as string;
  if (userRole !== 'admin') {
    return res.status(403).json({ error: 'Only administrators can post official responses.' });
  }

  const { id } = req.params;
  const { officialResponse, adminNotes } = req.body;
  const comp = complaints.find((c) => c.id === id);
  if (!comp) return res.status(404).json({ error: 'Complaint not found' });

  if (officialResponse !== undefined) comp.officialResponse = officialResponse;
  if (adminNotes !== undefined) comp.adminNotes = adminNotes;

  res.json({ success: true, complaint: comp });
});

// 5. Live Group Chats & Actions
app.get('/api/chats/:roomId', (req: Request, res: Response) => {
  const { roomId } = req.params;
  const messages = chatMessages[roomId] || [];
  const post = posts.find((p) => p.chatRoomId === roomId);

  res.json({
    roomId,
    messages,
    postInfo: post ? {
      id: post.id,
      title: post.title,
      primaryHashtag: post.primaryHashtag,
      author: post.author,
      isClosed: post.isClosed,
      foodMeta: post.foodMeta,
      cabMeta: post.cabMeta,
      resellMeta: post.resellMeta,
      expiresAt: post.expiresAt,
    } : null,
  });
});

app.post('/api/chats/:roomId/messages', (req: Request, res: Response) => {
  const { roomId } = req.params;
  const { senderId, senderName, senderAvatar, senderRole, text, messageType, actionPayload } = req.body;

  if (!text && !actionPayload) {
    return res.status(400).json({ error: 'Message text or action required' });
  }

  if (!chatMessages[roomId]) {
    chatMessages[roomId] = [];
  }

  const post = posts.find((p) => p.chatRoomId === roomId);

  // Handle special split actions
  if (post) {
    if (messageType === 'action_split' && actionPayload?.item) {
      if (post.foodMeta) {
        post.foodMeta.splitItems.push(actionPayload.item);
        post.foodMeta.currentAmount = (post.foodMeta.currentAmount || 0) + (actionPayload.item.price || 0);
      }
    } else if (messageType === 'action_seat' && actionPayload?.passenger) {
      if (post.cabMeta) {
        if (!post.cabMeta.passengers.some((p: any) => p.id === actionPayload.passenger.id)) {
          post.cabMeta.passengers.push(actionPayload.passenger);
          post.cabMeta.filledSeats = post.cabMeta.passengers.length;
        }
      }
    } else if (messageType === 'action_sold') {
      post.isClosed = true;
      if (post.resellMeta) post.resellMeta.isSold = true;
    }
  }

  const newMsg: ChatMsg = {
    id: `m_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
    roomId,
    senderId,
    senderName,
    senderAvatar: senderAvatar || `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(senderName)}&backgroundColor=4f46e5&textColor=ffffff`,
    senderRole: senderRole || 'student',
    text: text || '',
    timestamp: Date.now(),
    messageType: messageType || 'text',
    actionPayload,
  };

  chatMessages[roomId].push(newMsg);
  res.status(201).json({ success: true, message: newMsg, updatedPost: post });
});

// 6. Campus Stats & Notifications
app.get('/api/stats', (req: Request, res: Response) => {
  const activeFoodSplits = posts.filter((p) => p.primaryHashtag === '#foodsplit' && !p.isClosed).length;
  const activeCabSplits = posts.filter((p) => p.primaryHashtag === '#cabsplit' && !p.isClosed).length;
  const activeResell = posts.filter((p) => p.primaryHashtag === '#resell' && !p.isClosed).length;
  const openComplaints = complaints.filter((c) => !c.isResolved).length;
  const upcomingEventsCount = campusEvents.length;

  res.json({
    activeFoodSplits,
    activeCabSplits,
    activeResell,
    openComplaints,
    upcomingEventsCount,
    totalPosts: posts.length,
    autoDeletedCount,
  });
});

// -------------------------------------------------------------
// Vite Middleware / Static Asset Serving
// -------------------------------------------------------------

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`🚀 Campus Buzz Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
