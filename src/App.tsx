import React, { useState, useEffect } from 'react';
import { Post, ClubPost, CampusEvent, EventRequest, Complaint, UserProfile, NotificationItem } from './types';
import { MOCK_USERS } from './data/mockUsers';
import { Sidebar } from './components/Sidebar';
import { Header } from './components/Header';
import { CampusBuzzFeed } from './components/CampusBuzzFeed';
import { ClubAdminSection } from './components/ClubAdminSection';
import { EventCalendarView } from './components/EventCalendarView';
import { ComplaintsSection } from './components/ComplaintsSection';
import { AdminUserManagement } from './components/AdminUserManagement';
import { GroupChatRoomModal } from './components/GroupChatRoomModal';
import { LostFoundContactModal } from './components/LostFoundContactModal';
import { NewPostModal } from './components/NewPostModal';
import { NotificationCenter } from './components/NotificationCenter';
import { AuthModal } from './components/AuthModal';

const TOKEN_KEY = 'campus_buzz_auth_token';
const USER_KEY = 'campus_buzz_user_profile';

export default function App() {
  // Auth & User State (Default Admin: dharmatejakunchi@gmail.com)
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(() => {
    try {
      const savedUser = localStorage.getItem(USER_KEY);
      if (savedUser) {
        const parsed = JSON.parse(savedUser);
        if (parsed && parsed.email) {
          // Always ensure dharmatejakunchi is admin
          if (parsed.email === 'dharmatejakunchi@gmail.com' || parsed.email === 'kunchidharmateja3014@gmail.com') {
            parsed.role = 'admin';
          }
          return parsed;
        }
      }
    } catch (e) {
      console.error('Failed to parse cached user', e);
    }
    // Default to Super Admin Dharma Teja Kunchi
    return MOCK_USERS[0];
  });
  const [authToken, setAuthToken] = useState<string | null>(() => {
    return localStorage.getItem(TOKEN_KEY) || 'session_user_dharmateja_seed';
  });

  const [activeTab, setActiveTab] = useState<'feed' | 'club' | 'calendar' | 'complaints' | 'admin'>('feed');
  const [selectedHashtag, setSelectedHashtag] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Main Datasets
  const [posts, setPosts] = useState<Post[]>([]);
  const [clubPosts, setClubPosts] = useState<ClubPost[]>([]);
  const [events, setEvents] = useState<CampusEvent[]>([]);
  const [eventRequests, setEventRequests] = useState<EventRequest[]>([]);
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [isAdminView, setIsAdminView] = useState<boolean>(false);
  const [highlightedEventId, setHighlightedEventId] = useState<string | undefined>(undefined);

  // Stats
  const [stats, setStats] = useState({
    activeFoodSplits: 0,
    activeCabSplits: 0,
    activeResell: 0,
    openComplaints: 0,
    upcomingEventsCount: 0,
    autoDeletedCount: 0,
  });

  // Modal States
  const [activeChatRoom, setActiveChatRoom] = useState<{ roomId: string; post: Post } | null>(null);
  const [activeLostFoundPost, setActiveLostFoundPost] = useState<Post | null>(null);
  const [showNewPostModal, setShowNewPostModal] = useState<boolean>(false);
  const [showNotifications, setShowNotifications] = useState<boolean>(false);
  const [showAuthModal, setShowAuthModal] = useState<boolean>(() => !currentUser);
  const [authModalTab, setAuthModalTab] = useState<'login' | 'register' | 'profile'>('login');

  // Notifications
  const [notifications, setNotifications] = useState<NotificationItem[]>([
    {
      id: 'notif_1',
      title: '⏳ Expiry Alert: Dominos Split',
      message: 'Alex Rivera\'s pizza pool expires soon. Join before the room closes.',
      type: 'expiry',
      timestamp: Date.now() - 15 * 60 * 1000,
      read: false,
    },
    {
      id: 'notif_2',
      title: '🚖 Cab Split Activity',
      message: 'New passenger seat claimed in Airport Uber XL room.',
      type: 'chat',
      timestamp: Date.now() - 35 * 60 * 1000,
      read: false,
    },
    {
      id: 'notif_3',
      title: '📢 Official Hackathon Live',
      message: 'Robotics & AI Society opened registrations with $5,000 in prizes!',
      type: 'club_broadcast',
      timestamp: Date.now() - 2 * 3600 * 1000,
      read: true,
    },
  ]);

  // Auth Operations
  const handleLoginSuccess = (user: UserProfile, token: string) => {
    setCurrentUser(user);
    setAuthToken(token);
    try {
      localStorage.setItem(USER_KEY, JSON.stringify(user));
      localStorage.setItem(TOKEN_KEY, token);
    } catch (e) {
      console.error('Storage error:', e);
    }
    fetchData();
  };

  const handleLogout = async () => {
    try {
      if (authToken) {
        await fetch('/api/auth/logout', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${authToken}`,
          },
        });
      }
    } catch (e) {
      console.error('Error logging out:', e);
    }
    setCurrentUser(null);
    setAuthToken(null);
    localStorage.removeItem(USER_KEY);
    localStorage.removeItem(TOKEN_KEY);
    setIsAdminView(false);
  };

  const handleUpdateProfile = async (updated: Partial<UserProfile>): Promise<boolean> => {
    if (!currentUser) return false;
    try {
      const res = await fetch('/api/auth/profile', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'x-user-id': currentUser.id,
          'Authorization': `Bearer ${authToken}`,
        },
        body: JSON.stringify(updated),
      });
      const data = await res.json();
      if (data.success && data.user) {
        setCurrentUser(data.user);
        localStorage.setItem(USER_KEY, JSON.stringify(data.user));
        return true;
      }
      return false;
    } catch (e) {
      console.error('Error updating profile:', e);
      return false;
    }
  };

  const handleOpenAuth = (tab: 'login' | 'register' | 'profile' = 'login') => {
    setAuthModalTab(tab);
    setShowAuthModal(true);
  };

  // Require Auth Guard
  const requireAuth = (callback: () => void) => {
    if (!currentUser) {
      handleOpenAuth('login');
      return;
    }
    callback();
  };

  // Safe JSON fetch helper
  const safeFetchJson = async (url: string, options?: RequestInit) => {
    try {
      const res = await fetch(url, options);
      const contentType = res.headers.get('content-type');
      if (contentType && contentType.includes('application/json')) {
        return await res.json();
      }
      return null;
    } catch {
      return null;
    }
  };

  // Fetch all live data
  const fetchData = async () => {
    try {
      // 1. Posts
      const postsData = await safeFetchJson('/api/posts');
      if (postsData?.posts) setPosts(postsData.posts);

      // 2. Club Posts
      const clubData = await safeFetchJson('/api/club-posts');
      if (clubData?.clubPosts) setClubPosts(clubData.clubPosts);

      // 3. Events
      const eventsData = await safeFetchJson('/api/events');
      if (eventsData?.events) setEvents(eventsData.events);

      // 4. Event Requests
      const reqData = await safeFetchJson('/api/event-requests');
      if (reqData?.requests) setEventRequests(reqData.requests);

      // 5. Complaints (Send header for Admin RBAC check)
      const userRole = currentUser?.role || 'student';
      const compData = await safeFetchJson('/api/complaints', {
        headers: { 'x-user-role': userRole },
      });
      if (compData?.complaints) {
        setComplaints(compData.complaints);
        setIsAdminView(compData.isAdminView);
      }

      // 6. Stats
      const statsData = await safeFetchJson('/api/stats');
      if (statsData) setStats(statsData);
    } catch (e) {
      console.warn('Silent data sync retry:', e);
    }
  };

  // Check auth session on startup
  useEffect(() => {
    const checkSession = async () => {
      const storedToken = localStorage.getItem(TOKEN_KEY);
      if (storedToken) {
        try {
          const data = await safeFetchJson('/api/auth/me', {
            headers: {
              'Authorization': `Bearer ${storedToken}`,
            },
          });
          if (data?.authenticated && data?.user) {
            setCurrentUser(data.user);
          }
        } catch {
          // Ignore invalid session check
        }
      }
    };
    checkSession();
  }, []);

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 6000);
    return () => clearInterval(interval);
  }, [currentUser]);

  // Buzz Feed Actions
  const handleLikePost = async (postId: string) => {
    if (!currentUser) {
      handleOpenAuth('login');
      return;
    }
    try {
      const res = await fetch(`/api/posts/${postId}/like`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: currentUser.id }),
      });
      const data = await res.json();
      setPosts((prev) =>
        prev.map((p) =>
          p.id === postId
            ? { ...p, likesCount: data.likesCount, likedBy: data.likedBy }
            : p
        )
      );
    } catch (e) {
      console.error('Error liking post:', e);
    }
  };

  const handleClosePost = async (postId: string) => {
    if (!currentUser) return;
    try {
      const res = await fetch(`/api/posts/${postId}/close`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: currentUser.id }),
      });
      const data = await res.json();
      if (data.success && data.post) {
        setPosts((prev) =>
          prev.map((p) => (p.id === postId ? data.post : p))
        );
        fetchData();
      }
    } catch (e) {
      console.error('Error closing post:', e);
    }
  };

  const handleDeletePost = async (postId: string) => {
    if (!currentUser) return;
    try {
      const res = await fetch(`/api/posts/${postId}`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: currentUser.id, userRole: currentUser.role }),
      });
      const data = await res.json();
      if (data.success) {
        setPosts((prev) => prev.filter((p) => p.id !== postId));
        fetchData();
      }
    } catch (e) {
      console.error('Error deleting post:', e);
    }
  };

  const handleCreateBuzzPost = async (postData: any) => {
    if (!currentUser) {
      handleOpenAuth('login');
      return { success: false, error: 'Please sign in first.' };
    }
    try {
      const res = await fetch('/api/posts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...postData,
          author: {
            id: currentUser.id,
            name: currentUser.name,
            avatar: currentUser.avatar,
            department: currentUser.department,
            role: currentUser.role,
            verified: currentUser.verified,
          },
        }),
      });
      const data = await res.json();
      if (data.success && data.post) {
        setPosts((prev) => [data.post, ...prev]);
        setShowNewPostModal(false);
        fetchData();
        return { success: true };
      }
      return { success: false, error: data.error || 'Could not create post' };
    } catch (e: any) {
      return { success: false, error: e.message };
    }
  };

  // Club Broadcast Actions
  const handleLikeClubPost = async (postId: string) => {
    if (!currentUser) {
      handleOpenAuth('login');
      return;
    }
    try {
      const res = await fetch(`/api/club-posts/${postId}/like`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: currentUser.id }),
      });
      const data = await res.json();
      setClubPosts((prev) =>
        prev.map((p) =>
          p.id === postId
            ? { ...p, likesCount: data.likesCount, likedBy: data.likedBy }
            : p
        )
      );
    } catch (e) {
      console.error('Error liking club post:', e);
    }
  };

  const handleCreateClubPost = async (postData: any) => {
    if (!currentUser) {
      handleOpenAuth('login');
      return { success: false, error: 'Sign in with a Club Representative profile.' };
    }
    try {
      const res = await fetch('/api/club-posts', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-role': currentUser.role,
        },
        body: JSON.stringify(postData),
      });
      const data = await res.json();
      if (data.success && data.clubPost) {
        setClubPosts((prev) => [data.clubPost, ...prev]);
        fetchData();
        return { success: true };
      }
      return { success: false, error: data.error || 'Failed to create broadcast' };
    } catch (e: any) {
      return { success: false, error: e.message };
    }
  };

  // Event Calendar Actions
  const handleRsvpEvent = async (eventId: string) => {
    if (!currentUser) {
      handleOpenAuth('login');
      return;
    }
    try {
      const res = await fetch(`/api/events/${eventId}/rsvp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: currentUser.id }),
      });
      const data = await res.json();
      if (data.success && data.event) {
        setEvents((prev) =>
          prev.map((e) => (e.id === eventId ? data.event : e))
        );
      }
    } catch (e) {
      console.error('Error RSVPing to event:', e);
    }
  };

  const handleCreateEvent = async (eventData: any) => {
    if (!currentUser) {
      handleOpenAuth('login');
      return { success: false, error: 'Please sign in to create events.' };
    }
    try {
      const res = await fetch('/api/events', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-role': currentUser.role,
        },
        body: JSON.stringify({
          ...eventData,
          organizerId: currentUser.id,
          organizerName: currentUser.clubAffiliation || currentUser.name,
          organizerRole: currentUser.role,
        }),
      });
      const data = await res.json();
      if (data.success && data.event) {
        setEvents((prev) => [data.event, ...prev]);
        fetchData();
        return { success: true };
      }
      return { success: false, error: data.error || 'Failed to create event' };
    } catch (e: any) {
      return { success: false, error: e.message };
    }
  };

  const handleRequestEvent = async (reqData: any) => {
    if (!currentUser) {
      handleOpenAuth('login');
      return { success: false, error: 'Please sign in to request an event proposal.' };
    }
    try {
      const res = await fetch('/api/event-requests', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...reqData,
          requestedBy: {
            id: currentUser.id,
            name: currentUser.name,
            email: currentUser.email,
            department: currentUser.department,
          },
        }),
      });
      const data = await res.json();
      if (data.success && data.request) {
        setEventRequests((prev) => [data.request, ...prev]);
        return { success: true };
      }
      return { success: false, error: data.error || 'Failed to send event proposal' };
    } catch (e: any) {
      return { success: false, error: e.message };
    }
  };

  const handleReviewEventRequest = async (requestId: string, action: 'approve' | 'reject', feedback?: string) => {
    if (!currentUser) return false;
    try {
      const res = await fetch(`/api/event-requests/${requestId}/review`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-role': currentUser.role,
        },
        body: JSON.stringify({ action, adminFeedback: feedback }),
      });
      const data = await res.json();
      if (data.success) {
        fetchData();
        return true;
      }
      return false;
    } catch (e) {
      return false;
    }
  };

  // Complaint Actions
  const handleUpvoteComplaint = async (complaintId: string) => {
    if (!currentUser) {
      handleOpenAuth('login');
      return;
    }
    try {
      const res = await fetch(`/api/complaints/${complaintId}/upvote`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: currentUser.id }),
      });
      const data = await res.json();
      if (data.success && data.complaint) {
        setComplaints((prev) =>
          prev.map((c) => (c.id === complaintId ? data.complaint : c))
        );
      }
    } catch (e) {
      console.error('Error upvoting issue:', e);
    }
  };

  const handleResolveComplaint = async (complaintId: string) => {
    if (!currentUser) return false;
    try {
      const res = await fetch(`/api/complaints/${complaintId}/resolve`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-role': currentUser.role,
        },
        body: JSON.stringify({ userId: currentUser.id }),
      });
      const data = await res.json();
      if (data.success && data.complaint) {
        setComplaints((prev) =>
          prev.map((c) => (c.id === complaintId ? data.complaint : c))
        );
        fetchData();
        return true;
      }
      return false;
    } catch (e) {
      return false;
    }
  };

  const handleCreateComplaint = async (compData: any) => {
    if (!currentUser) {
      handleOpenAuth('login');
      return { success: false, error: 'Please sign in to raise a community issue.' };
    }
    try {
      const res = await fetch('/api/complaints', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...compData,
          authorInfo: {
            id: currentUser.id,
            name: currentUser.name,
            email: currentUser.email,
            role: currentUser.role,
          },
        }),
      });
      const data = await res.json();
      if (data.success && data.complaint) {
        setComplaints((prev) => [data.complaint, ...prev]);
        fetchData();
        return { success: true };
      }
      return { success: false, error: data.error || 'Failed to submit complaint' };
    } catch (e: any) {
      return { success: false, error: e.message };
    }
  };

  const handleAdminRespondComplaint = async (complaintId: string, response: string) => {
    if (!currentUser) return false;
    try {
      const res = await fetch(`/api/complaints/${complaintId}/admin-response`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-role': currentUser.role,
        },
        body: JSON.stringify({ officialResponse: response }),
      });
      const data = await res.json();
      if (data.success && data.complaint) {
        setComplaints((prev) =>
          prev.map((c) => (c.id === complaintId ? data.complaint : c))
        );
        return true;
      }
      return false;
    } catch (e) {
      return false;
    }
  };

  const unreadNotifications = notifications.filter((n) => !n.read).length;

  return (
    <div className="h-screen w-full bg-[#F8FAFC] flex font-sans overflow-hidden">
      {/* Geometric Balance Sidebar (Visible on Desktop) */}
      <div className="hidden md:flex h-full">
        <Sidebar
          currentUser={currentUser}
          onSwitchUser={(user) => {
            handleLoginSuccess(user, `token_${user.id}`);
          }}
          activeTab={activeTab}
          onTabChange={(tab) => {
            setActiveTab(tab);
            setHighlightedEventId(undefined);
          }}
          selectedHashtag={selectedHashtag}
          onSelectHashtag={(tag) => setSelectedHashtag(tag)}
          onOpenAuth={handleOpenAuth}
          onLogout={handleLogout}
          stats={stats}
        />
      </div>

      {/* Main Workspace Area */}
      <div className="flex-1 flex flex-col min-w-0 h-full overflow-hidden">
        {/* Top Header */}
        <Header
          currentUser={currentUser}
          onSwitchUser={(user) => {
            handleLoginSuccess(user, `token_${user.id}`);
          }}
          activeTab={activeTab}
          onTabChange={(tab) => {
            setActiveTab(tab);
            setHighlightedEventId(undefined);
          }}
          onOpenNewPost={() => requireAuth(() => setShowNewPostModal(true))}
          onOpenNotifications={() => setShowNotifications(true)}
          onOpenAuth={handleOpenAuth}
          onLogout={handleLogout}
          unreadCount={unreadNotifications}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          stats={stats}
        />

        {/* Scrollable View Area */}
        <main className="flex-1 overflow-y-auto">
          {activeTab === 'feed' && (
            <CampusBuzzFeed
              posts={posts}
              currentUser={currentUser || MOCK_USERS[0]}
              selectedHashtag={selectedHashtag}
              onSelectHashtag={(tag) => setSelectedHashtag(tag)}
              onOpenChatRoom={(roomId, post) =>
                requireAuth(() => setActiveChatRoom({ roomId, post }))
              }
              onOpenLostFoundContact={(post) => setActiveLostFoundPost(post)}
              onLikePost={handleLikePost}
              onClosePost={handleClosePost}
              onDeletePost={handleDeletePost}
              onOpenNewPost={() => requireAuth(() => setShowNewPostModal(true))}
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
            />
          )}

          {activeTab === 'club' && (
            <ClubAdminSection
              clubPosts={clubPosts}
              events={events}
              currentUser={currentUser || MOCK_USERS[0]}
              onLikeClubPost={handleLikeClubPost}
              onCreateClubPost={handleCreateClubPost}
              onNavigateToCalendar={(eventId) => {
                setHighlightedEventId(eventId);
                setActiveTab('calendar');
              }}
            />
          )}

          {activeTab === 'calendar' && (
            <EventCalendarView
              events={events}
              eventRequests={eventRequests}
              currentUser={currentUser || MOCK_USERS[0]}
              onRsvp={handleRsvpEvent}
              onCreateEvent={handleCreateEvent}
              onRequestEvent={handleRequestEvent}
              onReviewRequest={handleReviewEventRequest}
              initialHighlightId={highlightedEventId}
            />
          )}

          {activeTab === 'complaints' && (
            <ComplaintsSection
              complaints={complaints}
              currentUser={currentUser || MOCK_USERS[0]}
              isAdminView={isAdminView}
              onUpvoteComplaint={handleUpvoteComplaint}
              onResolveComplaint={handleResolveComplaint}
              onCreateComplaint={handleCreateComplaint}
              onAdminRespond={handleAdminRespondComplaint}
            />
          )}

          {activeTab === 'admin' && currentUser && currentUser.role === 'admin' && (
            <div className="p-4 md:p-6 lg:p-8 max-w-7xl mx-auto">
              <AdminUserManagement
                currentUser={currentUser}
                authToken={authToken}
              />
            </div>
          )}
        </main>
      </div>

      {/* Live Group Chat Room Modal */}
      {activeChatRoom && currentUser && (
        <GroupChatRoomModal
          roomId={activeChatRoom.roomId}
          post={activeChatRoom.post}
          currentUser={currentUser}
          onClose={() => setActiveChatRoom(null)}
          onClosePost={handleClosePost}
        />
      )}

      {/* Lost / Found Direct Contact Modal */}
      {activeLostFoundPost && (
        <LostFoundContactModal
          post={activeLostFoundPost}
          onClose={() => setActiveLostFoundPost(null)}
        />
      )}

      {/* New Campus Post Modal */}
      {showNewPostModal && currentUser && (
        <NewPostModal
          currentUser={currentUser}
          onClose={() => setShowNewPostModal(false)}
          onSubmitPost={handleCreateBuzzPost}
        />
      )}

      {/* Notification Center Drawer */}
      {showNotifications && (
        <NotificationCenter
          notifications={notifications}
          onClose={() => setShowNotifications(false)}
          onSelectNotification={(item) => {
            setNotifications((prev) =>
              prev.map((n) => (n.id === item.id ? { ...n, read: true } : n))
            );
            setShowNotifications(false);
          }}
          onClearAll={() => setNotifications([])}
        />
      )}

      {/* Authentication & Profile Modal */}
      <AuthModal
        isOpen={showAuthModal}
        onClose={() => setShowAuthModal(false)}
        currentUser={currentUser}
        onLoginSuccess={handleLoginSuccess}
        onLogout={handleLogout}
        onUpdateProfile={handleUpdateProfile}
        initialTab={authModalTab}
      />
    </div>
  );
}
