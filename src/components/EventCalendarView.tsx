import React, { useState } from 'react';
import { CampusEvent, EventRequest, UserProfile } from '../types';
import { ImageUploader } from './ImageUploader';
import {
  Calendar as CalendarIcon,
  Clock,
  MapPin,
  Users,
  Plus,
  CheckCircle2,
  Sparkles,
  ExternalLink,
  Filter,
  Check,
  AlertCircle,
  Inbox,
  X,
  FileCheck2,
  FileX2,
} from 'lucide-react';
import confetti from 'canvas-confetti';

interface EventCalendarViewProps {
  events: CampusEvent[];
  eventRequests: EventRequest[];
  currentUser: UserProfile;
  onRsvp: (eventId: string) => void;
  onCreateEvent: (eventData: any) => Promise<boolean>;
  onRequestEvent: (requestData: any) => Promise<boolean>;
  onReviewRequest: (requestId: string, action: 'approve' | 'reject', feedback?: string) => Promise<boolean>;
  onNavigateToClubPost?: (clubPostId: string) => void;
  initialHighlightId?: string;
}

export const EventCalendarView: React.FC<EventCalendarViewProps> = ({
  events,
  eventRequests,
  currentUser,
  onRsvp,
  onCreateEvent,
  onRequestEvent,
  onReviewRequest,
  onNavigateToClubPost,
  initialHighlightId,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [activeTab, setActiveTab] = useState<'calendar' | 'requests'>('calendar');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showRequestModal, setShowRequestModal] = useState(false);

  // Event Creation state (for Clubs/Admin)
  const [eventTitle, setEventTitle] = useState('');
  const [eventDate, setEventDate] = useState('');
  const [eventTime, setEventTime] = useState('');
  const [eventVenue, setEventVenue] = useState('');
  const [eventDesc, setEventDesc] = useState('');
  const [eventCat, setEventCat] = useState<'tech' | 'cultural' | 'sports' | 'academic' | 'workshop' | 'social'>('cultural');
  const [eventCapacity, setEventCapacity] = useState('100');
  const [eventBanner, setEventBanner] = useState('');

  // Event Request state (for Students)
  const [reqTitle, setReqTitle] = useState('');
  const [reqDate, setReqDate] = useState('');
  const [reqTime, setReqTime] = useState('');
  const [reqVenue, setReqVenue] = useState('');
  const [reqDesc, setReqDesc] = useState('');
  const [reqCat, setReqCat] = useState('social');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [adminFeedbackInput, setAdminFeedbackInput] = useState<{ [key: string]: string }>({});

  const isManagementRole = currentUser.role === 'club' || currentUser.role === 'admin';
  const isAdmin = currentUser.role === 'admin';

  const categories = [
    { id: 'all', label: 'All Events' },
    { id: 'tech', label: '💻 Tech & Hackathons' },
    { id: 'cultural', label: '🎭 Cultural & Arts' },
    { id: 'sports', label: '🏆 Sports & Cups' },
    { id: 'academic', label: '📖 Academic & Townhalls' },
    { id: 'workshop', label: '🛠️ Workshops' },
    { id: 'social', label: '☕ Social & Mixers' },
  ];

  const filteredEvents = events.filter((e) =>
    selectedCategory === 'all' ? true : e.category === selectedCategory
  );

  const handleRsvpClick = (eventId: string) => {
    onRsvp(eventId);
    confetti({ particleCount: 35, spread: 60, origin: { y: 0.7 } });
  };

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!eventTitle.trim() || !eventDate || !eventVenue.trim() || !eventDesc.trim()) return;

    setIsSubmitting(true);
    const ok = await onCreateEvent({
      title: eventTitle.trim(),
      date: eventDate,
      time: eventTime,
      venue: eventVenue.trim(),
      description: eventDesc.trim(),
      category: eventCat,
      organizerName: currentUser.clubAffiliation || currentUser.name,
      organizerRole: currentUser.role,
      organizerId: currentUser.id,
      bannerUrl: eventBanner,
      maxCapacity: Number(eventCapacity) || undefined,
    });
    setIsSubmitting(false);

    if (ok) {
      setShowCreateModal(false);
      setEventTitle('');
      setEventDesc('');
    }
  };

  const handleRequestSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reqTitle.trim() || !reqDate || !reqVenue.trim() || !reqDesc.trim()) return;

    setIsSubmitting(true);
    const ok = await onRequestEvent({
      title: reqTitle.trim(),
      date: reqDate,
      time: reqTime,
      venue: reqVenue.trim(),
      description: reqDesc.trim(),
      category: reqCat,
      requestedBy: {
        id: currentUser.id,
        name: currentUser.name,
        email: currentUser.email,
        department: currentUser.department,
      },
    });
    setIsSubmitting(false);

    if (ok) {
      setShowRequestModal(false);
      setReqTitle('');
      setReqDesc('');
      alert('Event proposal sent to Campus Admin for approval!');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      
      {/* Calendar Header Banner */}
      <div className="bg-gradient-to-r from-emerald-900 via-teal-950 to-slate-900 text-white rounded-2xl p-5 sm:p-6 shadow-md border border-emerald-800/50">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              <span className="p-1.5 rounded-lg bg-emerald-500 text-white">
                <CalendarIcon className="w-5 h-5" />
              </span>
              <h2 className="text-lg font-bold font-heading">
                Campus-Wide Event Calendar
              </h2>
            </div>
            <p className="text-xs text-slate-300 max-w-3xl leading-relaxed">
              Discover official club festivals, academic townhalls, sports tournaments, and student initiatives.
              Clubs and Admins manage events directly; students can propose new campus events.
            </p>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            {isManagementRole ? (
              <button
                onClick={() => setShowCreateModal(true)}
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold bg-emerald-500 hover:bg-emerald-600 text-white shadow-md shadow-emerald-500/20 transition-all"
              >
                <Plus className="w-4 h-4" /> Create Campus Event
              </button>
            ) : (
              <button
                onClick={() => setShowRequestModal(true)}
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold bg-amber-500 hover:bg-amber-600 text-slate-950 shadow-md transition-all font-semibold"
              >
                <Sparkles className="w-4 h-4 text-slate-950" /> Propose Student Event
              </button>
            )}

            {isAdmin && (
              <button
                onClick={() => setActiveTab(activeTab === 'requests' ? 'calendar' : 'requests')}
                className={`flex items-center gap-1.5 px-3 py-2.5 rounded-xl text-xs font-bold transition-all border ${
                  activeTab === 'requests'
                    ? 'bg-amber-400 text-slate-950 border-amber-400'
                    : 'bg-slate-800 text-slate-200 border-slate-700 hover:bg-slate-700'
                }`}
              >
                <Inbox className="w-4 h-4" />
                <span>Review Requests ({eventRequests.filter((r) => r.status === 'pending').length})</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Admin Review Requests Panel */}
      {isAdmin && activeTab === 'requests' && (
        <div className="bg-amber-50/80 rounded-2xl border border-amber-200 p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Inbox className="w-5 h-5 text-amber-700" />
              <h3 className="text-sm font-bold text-amber-950 font-heading">
                Pending Student Event Requests (Admin Inbox)
              </h3>
            </div>
            <button
              onClick={() => setActiveTab('calendar')}
              className="text-xs text-amber-800 hover:underline font-semibold"
            >
              Back to Calendar View
            </button>
          </div>

          {eventRequests.length === 0 ? (
            <p className="text-xs text-slate-500 py-4 text-center">No pending student proposals.</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {eventRequests.map((req) => (
                <div key={req.id} className="bg-white rounded-xl p-4 border border-amber-200 shadow-2xs space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${
                        req.status === 'pending'
                          ? 'bg-amber-100 text-amber-800'
                          : req.status === 'approved'
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-rose-100 text-rose-800'
                      }`}>
                        {req.status}
                      </span>
                      <h4 className="text-sm font-bold text-slate-900 mt-1">{req.title}</h4>
                      <p className="text-[11px] text-slate-500">
                        Proposed by {req.requestedBy.name} ({req.requestedBy.department})
                      </p>
                    </div>
                  </div>

                  <p className="text-xs text-slate-600 leading-relaxed">{req.description}</p>

                  <div className="text-xs text-slate-500 space-y-0.5">
                    <p>📅 Proposed Date: <strong>{req.date}</strong> at <strong>{req.time}</strong></p>
                    <p>📍 Proposed Venue: <strong>{req.venue}</strong></p>
                  </div>

                  {req.status === 'pending' && (
                    <div className="pt-2 border-t border-slate-100 space-y-2">
                      <input
                        type="text"
                        placeholder="Admin feedback / venue booking confirmation notes..."
                        value={adminFeedbackInput[req.id] || ''}
                        onChange={(e) => setAdminFeedbackInput({ ...adminFeedbackInput, [req.id]: e.target.value })}
                        className="w-full text-xs px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg"
                      />
                      <div className="flex items-center gap-2">
                        <button
                          onClick={async () => {
                            await onReviewRequest(req.id, 'approve', adminFeedbackInput[req.id]);
                            confetti({ particleCount: 30, spread: 50 });
                          }}
                          className="flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded-lg text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white transition-colors"
                        >
                          <FileCheck2 className="w-3.5 h-3.5" /> Approve & Publish to Calendar
                        </button>
                        <button
                          onClick={() => onReviewRequest(req.id, 'reject', adminFeedbackInput[req.id])}
                          className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200"
                        >
                          <FileX2 className="w-3.5 h-3.5" /> Reject
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Category Pills Bar */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
        {categories.map((cat) => {
          const isSelected = selectedCategory === cat.id;
          return (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all border ${
                isSelected
                  ? 'bg-slate-900 text-white border-slate-900 shadow-xs'
                  : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
              }`}
            >
              {cat.label}
            </button>
          );
        })}
      </div>

      {/* Events Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filteredEvents.length === 0 ? (
          <div className="col-span-full text-center py-16 bg-white rounded-2xl border border-dashed border-slate-300 p-8">
            <CalendarIcon className="w-10 h-10 text-slate-400 mx-auto mb-2" />
            <h3 className="text-sm font-bold text-slate-800">No events found in this category</h3>
            <p className="text-xs text-slate-500">Check back later or propose an event to the campus admin.</p>
          </div>
        ) : (
          filteredEvents.map((ev) => {
            const isRsvpd = ev.rsvps?.includes(currentUser.id);
            const isHighlighted = initialHighlightId === ev.id;

            return (
              <div
                key={ev.id}
                id={`event-card-${ev.id}`}
                className={`bg-white rounded-2xl border transition-all duration-200 overflow-hidden flex flex-col shadow-xs hover:shadow-md ${
                  isHighlighted ? 'ring-2 ring-emerald-500 border-emerald-300' : 'border-slate-200'
                }`}
              >
                {/* Banner */}
                {ev.bannerUrl && (
                  <div className="aspect-21/9 w-full bg-slate-100 overflow-hidden relative">
                    <img src={ev.bannerUrl} alt={ev.title} className="w-full h-full object-cover" />
                    <div className="absolute top-2.5 right-2.5">
                      <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-slate-900/80 backdrop-blur-xs text-white">
                        {ev.category}
                      </span>
                    </div>
                  </div>
                )}

                {/* Content */}
                <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between space-y-4">
                  <div className="space-y-2">
                    <div className="flex items-center gap-1 text-[11px] text-emerald-700 font-bold">
                      <CalendarIcon className="w-3.5 h-3.5" />
                      <span>{ev.date}</span>
                      <span>•</span>
                      <span>{ev.time}</span>
                    </div>

                    <h3 className="font-heading text-base font-bold text-slate-900 leading-snug">
                      {ev.title}
                    </h3>
                    <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                      {ev.description}
                    </p>

                    <div className="text-xs text-slate-600 space-y-1 pt-1">
                      <div className="flex items-center gap-1.5 text-slate-700">
                        <MapPin className="w-3.5 h-3.5 text-rose-500 shrink-0" />
                        <span className="truncate">{ev.venue}</span>
                      </div>
                      <div className="flex items-center gap-1.5 text-slate-500 text-[11px]">
                        <Users className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span>Organized by <strong>{ev.organizerName}</strong></span>
                      </div>
                    </div>
                  </div>

                  {/* Footer & RSVP Action */}
                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 text-xs text-slate-500">
                      <span className="font-bold text-slate-900">{ev.rsvps?.length || 0}</span>
                      <span>Attending</span>
                    </div>

                    <button
                      onClick={() => handleRsvpClick(ev.id)}
                      className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all shadow-xs ${
                        isRsvpd
                          ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                          : 'bg-slate-900 text-white hover:bg-slate-800'
                      }`}
                    >
                      {isRsvpd ? (
                        <>
                          <Check className="w-3.5 h-3.5" /> RSVP'd (Attending)
                        </>
                      ) : (
                        'RSVP Now'
                      )}
                    </button>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Create Event Modal (Clubs & Admin) */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 animate-in fade-in duration-150">
          <div className="bg-white w-full max-w-lg rounded-2xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[90vh]">
            <div className="p-4 border-b border-slate-200 bg-emerald-50 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <CalendarIcon className="w-5 h-5 text-emerald-700" />
                <h3 className="text-sm font-bold text-emerald-950 font-heading">
                  Create Campus Event
                </h3>
              </div>
              <button
                onClick={() => setShowCreateModal(false)}
                className="p-1 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-200"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateSubmit} className="p-5 overflow-y-auto space-y-3.5 flex-1">
              <div>
                <label className="block text-xs font-bold text-slate-800 mb-1">Event Name *</label>
                <input
                  type="text"
                  placeholder="e.g. AI & Robotics Hackathon 2026"
                  value={eventTitle}
                  onChange={(e) => setEventTitle(e.target.value)}
                  className="w-full text-xs font-semibold px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-1">Event Date (YYYY-MM-DD)</label>
                  <input
                    type="date"
                    value={eventDate}
                    onChange={(e) => setEventDate(e.target.value)}
                    className="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-1">Time Range</label>
                  <input
                    type="text"
                    value={eventTime}
                    onChange={(e) => setEventTime(e.target.value)}
                    className="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-1">Campus Venue</label>
                  <input
                    type="text"
                    value={eventVenue}
                    onChange={(e) => setEventVenue(e.target.value)}
                    className="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-1">Category</label>
                  <select
                    value={eventCat}
                    onChange={(e) => setEventCat(e.target.value as any)}
                    className="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl"
                  >
                    <option value="tech">💻 Tech</option>
                    <option value="cultural">🎭 Cultural</option>
                    <option value="sports">🏆 Sports</option>
                    <option value="academic">📖 Academic</option>
                    <option value="workshop">🛠️ Workshop</option>
                    <option value="social">☕ Social</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-800 mb-1">Description & Agenda *</label>
                <textarea
                  rows={3}
                  value={eventDesc}
                  onChange={(e) => setEventDesc(e.target.value)}
                  className="w-full text-xs px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl"
                  required
                />
              </div>

              <div>
                <ImageUploader
                  value={eventBanner}
                  onChange={(url) => setEventBanner(url)}
                  label="Event Poster / Banner (Gallery & Files Access)"
                  helperText="Upload event artwork or banner directly from photos"
                  aspectRatio="banner"
                />
              </div>
            </form>

            <div className="p-4 bg-slate-50 border-t border-slate-200 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowCreateModal(false)}
                className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-200 rounded-xl"
              >
                Cancel
              </button>
              <button
                onClick={handleCreateSubmit}
                disabled={isSubmitting}
                className="px-5 py-2 text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl shadow-xs"
              >
                Publish Event
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Propose Student Event Modal (Students) */}
      {showRequestModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 animate-in fade-in duration-150">
          <div className="bg-white w-full max-w-lg rounded-2xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[90vh]">
            <div className="p-4 border-b border-slate-200 bg-amber-50 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-amber-600" />
                <h3 className="text-sm font-bold text-amber-950 font-heading">
                  Propose Student Campus Event
                </h3>
              </div>
              <button
                onClick={() => setShowRequestModal(false)}
                className="p-1 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-200"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleRequestSubmit} className="p-5 overflow-y-auto space-y-3.5 flex-1">
              <p className="text-xs text-slate-600">
                Submit an event proposal to the Campus Dean & Student Affairs. Once reviewed, it will be automatically approved and published to the university calendar.
              </p>

              <div>
                <label className="block text-xs font-bold text-slate-800 mb-1">Proposed Event Name *</label>
                <input
                  type="text"
                  placeholder="e.g. Sunset Chess & Acoustic Jamming Session"
                  value={reqTitle}
                  onChange={(e) => setReqTitle(e.target.value)}
                  className="w-full text-xs font-semibold px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-1">Target Date</label>
                  <input
                    type="date"
                    value={reqDate}
                    onChange={(e) => setReqDate(e.target.value)}
                    className="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-1">Time</label>
                  <input
                    type="text"
                    value={reqTime}
                    onChange={(e) => setReqTime(e.target.value)}
                    className="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-800 mb-1">Desired Campus Venue</label>
                <input
                  type="text"
                  value={reqVenue}
                  onChange={(e) => setReqVenue(e.target.value)}
                  className="w-full text-xs px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-800 mb-1">Purpose & Description *</label>
                <textarea
                  rows={3}
                  value={reqDesc}
                  onChange={(e) => setReqDesc(e.target.value)}
                  className="w-full text-xs px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl"
                  required
                />
              </div>
            </form>

            <div className="p-4 bg-slate-50 border-t border-slate-200 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowRequestModal(false)}
                className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-200 rounded-xl"
              >
                Cancel
              </button>
              <button
                onClick={handleRequestSubmit}
                disabled={isSubmitting}
                className="px-5 py-2 text-xs font-bold bg-amber-500 hover:bg-amber-600 text-slate-950 rounded-xl shadow-xs"
              >
                Submit Proposal to Admin
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
