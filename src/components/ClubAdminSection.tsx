import React, { useState } from 'react';
import { ClubPost, CampusEvent, UserProfile } from '../types';
import { ImageUploader } from './ImageUploader';
import {
  Building2,
  ShieldCheck,
  Plus,
  Pin,
  ExternalLink,
  Calendar,
  Heart,
  FileText,
  Lock,
  Sparkles,
  AlertCircle,
  X,
  Link,
  CheckCircle2,
} from 'lucide-react';

interface ClubAdminSectionProps {
  clubPosts: ClubPost[];
  events: CampusEvent[];
  currentUser: UserProfile;
  onLikeClubPost: (postId: string) => void;
  onCreateClubPost: (postData: any) => Promise<{ success: boolean; error?: string }>;
  onNavigateToCalendar: (eventId?: string) => void;
}

export const ClubAdminSection: React.FC<ClubAdminSectionProps> = ({
  clubPosts,
  events,
  currentUser,
  onLikeClubPost,
  onCreateClubPost,
  onNavigateToCalendar,
}) => {
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [activeFormPreview, setActiveFormPreview] = useState<{ title: string; url: string } | null>(null);

  // Form states
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [clubName, setClubName] = useState(currentUser.clubAffiliation || currentUser.name);
  const [clubCategory, setClubCategory] = useState(currentUser.role === 'admin' ? 'University Administration' : 'Technical & Engineering');
  const [formUrl, setFormUrl] = useState('');
  const [formTitle, setFormTitle] = useState('');
  const [linkUrl, setLinkUrl] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [linkedEventId, setLinkedEventId] = useState('');
  const [pinned, setPinned] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState('');

  const isAuthorized = currentUser.role === 'club' || currentUser.role === 'admin';

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (!title.trim() || !content.trim()) {
      setFormError('Title and announcement content are required.');
      return;
    }

    setIsSubmitting(true);
    const result = await onCreateClubPost({
      title: title.trim(),
      content: content.trim(),
      clubName: clubName.trim(),
      clubCategory,
      clubLogo: currentUser.avatar,
      authorId: currentUser.id,
      authorName: currentUser.name,
      formUrl: formUrl.trim() || undefined,
      formTitle: formTitle.trim() || undefined,
      linkUrl: linkUrl.trim() || undefined,
      imageUrl: imageUrl.trim() || undefined,
      linkedEventId: linkedEventId || undefined,
      pinned,
      tags: ['#Official', '#CampusBroadcast'],
    });
    setIsSubmitting(false);

    if (result.success) {
      setShowCreateModal(false);
      setTitle('');
      setContent('');
      setFormUrl('');
      setLinkUrl('');
    } else {
      setFormError(result.error || 'Failed to publish broadcast. Ensure role authorization.');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      
      {/* Official Broadcast Header Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white rounded-2xl p-5 sm:p-6 shadow-md border border-indigo-900/50">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              <span className="p-1.5 rounded-lg bg-indigo-500 text-white">
                <Building2 className="w-5 h-5" />
              </span>
              <h2 className="text-lg font-bold font-heading">
                Club, Committee & Administration Official Feed
              </h2>
            </div>
            <p className="text-xs text-slate-300 max-w-3xl leading-relaxed">
              A distinct, role-restricted space for official university communications. 
              Supports free-form updates, embedded Google Forms/surveys, and direct integration with the Event Calendar.
            </p>
            <div className="pt-1 flex items-center gap-2 text-xs">
              <span className="text-slate-400">Your Current Status:</span>
              {isAuthorized ? (
                <span className="inline-flex items-center gap-1 font-bold text-emerald-400 bg-emerald-950/60 px-2 py-0.5 rounded-md border border-emerald-800">
                  <ShieldCheck className="w-3.5 h-3.5" /> Authorized to Broadcast ({currentUser.role.toUpperCase()})
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 text-slate-300 bg-slate-800 px-2 py-0.5 rounded-md border border-slate-700">
                  <Lock className="w-3.5 h-3.5 text-amber-400" /> Student View (Read-Only Official Announcements)
                </span>
              )}
            </div>
          </div>

          <div className="shrink-0">
            {isAuthorized ? (
              <button
                onClick={() => setShowCreateModal(true)}
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold bg-indigo-500 hover:bg-indigo-600 text-white shadow-md shadow-indigo-500/20 transition-all"
              >
                <Plus className="w-4 h-4" /> Publish Official Broadcast
              </button>
            ) : (
              <div className="p-2.5 bg-slate-800/80 rounded-xl border border-slate-700 text-[11px] text-slate-300 text-center max-w-xs">
                <Lock className="w-4 h-4 text-amber-400 mx-auto mb-1" />
                Posting restricted to verified Club & Admin accounts. Use role switcher above to test broadcasting.
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Posts Stream */}
      <div className="space-y-5">
        {clubPosts.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-2xl border border-slate-200 p-8 shadow-xs max-w-xl mx-auto">
            <div className="w-14 h-14 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center mx-auto mb-3 border border-indigo-100 shadow-2xs">
              <Building2 className="w-7 h-7" />
            </div>
            <h3 className="text-base font-bold text-slate-900 mb-1 font-heading">No official broadcasts yet</h3>
            <p className="text-xs text-slate-500 max-w-md mx-auto mb-5 leading-relaxed">
              Official announcements, committee circulars, recruitment drives, and Google Form links from verified campus clubs and administrative offices will be published here.
            </p>
            {isAuthorized ? (
              <button
                onClick={() => setShowCreateModal(true)}
                className="px-5 py-2.5 rounded-full bg-indigo-600 hover:bg-indigo-700 active:scale-98 text-white font-bold text-xs shadow-md shadow-indigo-200 transition-all inline-flex items-center gap-2 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Publish First Official Broadcast</span>
              </button>
            ) : (
              <div className="inline-flex items-center gap-1.5 text-xs text-slate-500 bg-slate-50 px-3 py-1.5 rounded-xl border border-slate-200">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                <span>Waiting for official broadcasts from verified club leads & campus admin.</span>
              </div>
            )}
          </div>
        ) : (
          clubPosts.map((post) => {
            const isLiked = post.likedBy?.includes(currentUser.id);
            const linkedEvent = events.find((e) => e.id === post.linkedEventId);

            return (
              <div
                key={post.id}
                id={`club-post-${post.id}`}
                className={`bg-white rounded-2xl border transition-all duration-200 overflow-hidden shadow-xs hover:shadow-md ${
                  post.pinned ? 'border-indigo-200 ring-1 ring-indigo-100' : 'border-slate-200'
                }`}
              >
                {/* Pinned Marker */}
                {post.pinned && (
                  <div className="bg-gradient-to-r from-indigo-600 to-indigo-700 text-white px-4 py-1 text-[11px] font-bold flex items-center gap-1.5">
                    <Pin className="w-3 h-3 fill-white" />
                    <span>PINNED OFFICIAL ANNOUNCEMENT</span>
                  </div>
                )}

                <div className="p-5 sm:p-6 space-y-4">
                  {/* Author Header */}
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <img
                        src={post.clubLogo}
                        alt={post.clubName}
                        className="w-11 h-11 rounded-xl object-cover ring-1 ring-slate-200 shadow-2xs"
                      />
                      <div>
                        <div className="flex items-center gap-1.5">
                          <h3 className="text-sm font-bold text-slate-900 font-heading">{post.clubName}</h3>
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200">
                            {post.clubCategory}
                          </span>
                        </div>
                        <p className="text-xs text-slate-500">
                          Published by {post.authorName} • {new Date(post.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                        </p>
                      </div>
                    </div>

                    {/* Linked Event Shortcut */}
                    {post.linkedEventId && (
                      <button
                        onClick={() => onNavigateToCalendar(post.linkedEventId)}
                        className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200 hover:bg-emerald-100 transition-colors"
                      >
                        <Calendar className="w-3.5 h-3.5 text-emerald-600" />
                        <span>View on Calendar</span>
                      </button>
                    )}
                  </div>

                  {/* Title & Body */}
                  <div className="space-y-2">
                    <h2 className="text-base sm:text-lg font-bold text-slate-900 font-heading leading-snug">
                      {post.title}
                    </h2>
                    <p className="text-xs sm:text-sm text-slate-700 leading-relaxed whitespace-pre-line">
                      {post.content}
                    </p>
                  </div>

                  {/* Media Attachment */}
                  {post.imageUrl && (
                    <div className="rounded-xl overflow-hidden aspect-video sm:aspect-21/9 max-h-80 bg-slate-100 border border-slate-200">
                      <img src={post.imageUrl} alt={post.title} className="w-full h-full object-cover" />
                    </div>
                  )}

                  {/* Google Forms / Registration Embed Block */}
                  {post.formUrl && (
                    <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div className="p-2.5 rounded-xl bg-purple-100 text-purple-700 shrink-0">
                          <FileText className="w-5 h-5" />
                        </div>
                        <div>
                          <p className="text-xs font-bold text-slate-900">
                            {post.formTitle || 'Google Form / Official Registration'}
                          </p>
                          <p className="text-[11px] text-slate-500">
                            Fill out the required sign-up form directly.
                          </p>
                        </div>
                      </div>
                      <button
                        onClick={() => setActiveFormPreview({ title: post.formTitle || post.title, url: post.formUrl! })}
                        className="flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-purple-600 hover:bg-purple-700 text-white transition-colors shadow-xs"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                        <span>Open Embedded Form</span>
                      </button>
                    </div>
                  )}

                  {/* Linked Event Card Banner */}
                  {linkedEvent && (
                    <div className="p-3.5 rounded-xl bg-emerald-50/70 border border-emerald-200 flex items-center justify-between gap-3 text-xs">
                      <div className="flex items-center gap-2.5">
                        <Calendar className="w-5 h-5 text-emerald-700 shrink-0" />
                        <div>
                          <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-800">Connected Event</span>
                          <p className="font-bold text-emerald-950">{linkedEvent.title}</p>
                          <p className="text-[11px] text-emerald-800">
                            📅 {linkedEvent.date} at {linkedEvent.time} • 📍 {linkedEvent.venue}
                          </p>
                        </div>
                      </div>
                      <button
                        onClick={() => onNavigateToCalendar(linkedEvent.id)}
                        className="px-3 py-1.5 rounded-lg text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white transition-colors shadow-2xs"
                      >
                        RSVP
                      </button>
                    </div>
                  )}

                  {/* Footer Stats & Tags */}
                  <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3 text-xs">
                    <div className="flex flex-wrap gap-1.5">
                      {post.tags.map((tag, i) => (
                        <span key={i} className="text-[10px] font-medium px-2 py-0.5 rounded-md bg-slate-100 text-slate-600">
                          {tag}
                        </span>
                      ))}
                    </div>

                    <button
                      onClick={() => onLikeClubPost(post.id)}
                      className={`flex items-center gap-1.5 px-3 py-1 rounded-lg transition-colors ${
                        isLiked ? 'text-rose-600 bg-rose-50 font-bold' : 'text-slate-500 hover:text-rose-600 hover:bg-slate-100'
                      }`}
                    >
                      <Heart className={`w-3.5 h-3.5 ${isLiked ? 'fill-rose-600' : ''}`} />
                      <span>{post.likesCount} Campus Likes</span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Embedded Form Preview Modal */}
      {activeFormPreview && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 animate-in fade-in duration-150">
          <div className="bg-white w-full max-w-2xl rounded-2xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col h-[85vh]">
            <div className="p-4 border-b border-slate-200 bg-purple-50 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <FileText className="w-5 h-5 text-purple-700" />
                <h3 className="text-sm font-bold text-purple-950 truncate font-heading">
                  {activeFormPreview.title}
                </h3>
              </div>
              <button
                onClick={() => setActiveFormPreview(null)}
                className="p-1 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-200"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 p-6 flex flex-col items-center justify-center text-center space-y-4 bg-slate-50">
              <div className="w-16 h-16 rounded-2xl bg-purple-100 text-purple-700 flex items-center justify-center">
                <FileText className="w-8 h-8" />
              </div>
              <div className="space-y-1 max-w-md">
                <h4 className="text-base font-bold text-slate-900">Campus Form Integration</h4>
                <p className="text-xs text-slate-600">
                  Ready to collect submissions for team registrations, feedback surveys, or audition slots.
                </p>
                <p className="text-[11px] text-purple-700 font-mono bg-purple-100/70 p-2 rounded-lg break-all">
                  {activeFormPreview.url}
                </p>
              </div>

              <div className="flex items-center gap-2 pt-2">
                <button
                  onClick={() => {
                    alert('Submission received! Your student ID has been registered.');
                    setActiveFormPreview(null);
                  }}
                  className="px-5 py-2 text-xs font-bold bg-purple-600 hover:bg-purple-700 text-white rounded-xl shadow-md"
                >
                  Simulate Fast Submission
                </button>
                <button
                  onClick={() => setActiveFormPreview(null)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-200 rounded-xl"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Create Official Post Modal (Club & Admin Only) */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 animate-in fade-in duration-150">
          <div className="bg-white w-full max-w-xl rounded-2xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[90vh]">
            <div className="p-4 border-b border-slate-200 bg-indigo-50 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Building2 className="w-5 h-5 text-indigo-700" />
                <h3 className="text-sm font-bold text-indigo-950 font-heading">
                  Publish Official Campus Announcement
                </h3>
              </div>
              <button
                onClick={() => setShowCreateModal(false)}
                className="p-1 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-200"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateSubmit} className="p-5 overflow-y-auto space-y-4 flex-1">
              {formError && (
                <div className="p-3 bg-rose-50 border border-rose-200 text-rose-800 text-xs rounded-xl flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                  <span>{formError}</span>
                </div>
              )}

              <div>
                <label className="block text-xs font-bold text-slate-800 mb-1">Organization / Club Name</label>
                <input
                  type="text"
                  value={clubName}
                  onChange={(e) => setClubName(e.target.value)}
                  className="w-full text-xs px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-800 mb-1">Announcement Title *</label>
                <input
                  type="text"
                  placeholder="e.g. Robotics Workshop & Drone Racing Tournament"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full text-xs font-semibold px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-800 mb-1">Content / Free-form Details *</label>
                <textarea
                  rows={4}
                  placeholder="Provide complete announcements, guidelines, eligibility..."
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  className="w-full text-xs px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-1">Google Form URL (Optional)</label>
                  <input
                    type="url"
                    placeholder="https://forms.google.com/..."
                    value={formUrl}
                    onChange={(e) => setFormUrl(e.target.value)}
                    className="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-1">Form Title</label>
                  <input
                    type="text"
                    placeholder="e.g. Official Registration Form"
                    value={formTitle}
                    onChange={(e) => setFormTitle(e.target.value)}
                    className="w-full px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl"
                  />
                </div>
              </div>

              <div>
                <ImageUploader
                  value={imageUrl}
                  onChange={(url) => setImageUrl(url)}
                  label="Official Broadcast Banner / Poster (Direct Upload)"
                  helperText="Upload event poster or flyer directly from device photos or files"
                  aspectRatio="banner"
                />
              </div>

              {/* Event Calendar Linker */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Connect to Event on Calendar (Optional)
                </label>
                <select
                  value={linkedEventId}
                  onChange={(e) => setLinkedEventId(e.target.value)}
                  className="w-full text-xs px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl"
                >
                  <option value="">-- No connected calendar event --</option>
                  {events.map((ev) => (
                    <option key={ev.id} value={ev.id}>
                      📅 {ev.title} ({ev.date})
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center gap-2 pt-2">
                <input
                  type="checkbox"
                  id="pin-post-checkbox"
                  checked={pinned}
                  onChange={(e) => setPinned(e.target.checked)}
                  className="w-4 h-4 text-indigo-600 rounded"
                />
                <label htmlFor="pin-post-checkbox" className="text-xs font-semibold text-slate-800">
                  Pin to top of Official Section
                </label>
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
                className="px-5 py-2 text-xs font-bold bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl shadow-xs"
              >
                {isSubmitting ? 'Publishing...' : 'Publish Announcement'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
