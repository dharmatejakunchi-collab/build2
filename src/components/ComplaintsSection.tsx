import React, { useState } from 'react';
import { Complaint, UserProfile } from '../types';
import { ImageUploader } from './ImageUploader';
import {
  MessageSquareWarning,
  ShieldCheck,
  Plus,
  ThumbsUp,
  CheckCircle2,
  AlertTriangle,
  MapPin,
  Clock,
  Eye,
  EyeOff,
  UserX,
  Lock,
  Sparkles,
  X,
  Send,
  MessageCircle,
} from 'lucide-react';
import confetti from 'canvas-confetti';

interface ComplaintsSectionProps {
  complaints: Complaint[];
  currentUser: UserProfile;
  isAdminView: boolean;
  onUpvoteComplaint: (complaintId: string) => void;
  onResolveComplaint: (complaintId: string) => void;
  onCreateComplaint: (complaintData: any) => Promise<boolean>;
  onAdminRespond: (complaintId: string, response: string) => Promise<boolean>;
}

export const ComplaintsSection: React.FC<ComplaintsSectionProps> = ({
  complaints,
  currentUser,
  isAdminView,
  onUpvoteComplaint,
  onResolveComplaint,
  onCreateComplaint,
  onAdminRespond,
}) => {
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [showResolved, setShowResolved] = useState(true);

  // New complaint states
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<'Infrastructure' | 'Hostel & Mess' | 'Academics & Exam' | 'Security & Transport' | 'Campus Life'>('Infrastructure');
  const [location, setLocation] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Admin response states
  const [adminResponseInputs, setAdminResponseInputs] = useState<{ [key: string]: string }>({});

  const categories = [
    { id: 'all', label: 'All Issues' },
    { id: 'Infrastructure', label: '🏗️ Infrastructure & AC' },
    { id: 'Hostel & Mess', label: '🍲 Hostel & Mess' },
    { id: 'Academics & Exam', label: '📚 Academics & Labs' },
    { id: 'Security & Transport', label: '🛡️ Security & Shuttle' },
    { id: 'Campus Life', label: '🌿 Campus Life' },
  ];

  const filtered = complaints.filter((c) => {
    const matchCat = selectedCategory === 'all' || c.category === selectedCategory;
    const matchResolved = showResolved ? true : !c.isResolved;
    return matchCat && matchResolved;
  });

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !description.trim() || !location.trim()) return;

    setIsSubmitting(true);
    const ok = await onCreateComplaint({
      title: title.trim(),
      description: description.trim(),
      category,
      location: location.trim(),
      imageUrl: imageUrl.trim() || undefined,
      authorInfo: {
        id: currentUser.id,
        name: currentUser.name,
        email: currentUser.email,
        role: currentUser.role,
      },
    });
    setIsSubmitting(false);

    if (ok) {
      setShowCreateModal(false);
      setTitle('');
      setDescription('');
      confetti({ particleCount: 25, spread: 45 });
    }
  };

  const handleAdminReply = async (complaintId: string) => {
    const reply = adminResponseInputs[complaintId];
    if (!reply || !reply.trim()) return;

    await onAdminRespond(complaintId, reply.trim());
    setAdminResponseInputs({ ...adminResponseInputs, [complaintId]: '' });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      
      {/* Anonymous Voice Banner */}
      <div className="bg-gradient-to-r from-rose-950 via-slate-900 to-rose-950 text-white rounded-2xl p-5 sm:p-6 shadow-md border border-rose-900/40">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              <span className="p-1.5 rounded-lg bg-rose-500 text-white">
                <UserX className="w-5 h-5" />
              </span>
              <h2 className="text-lg font-bold font-heading">
                Campus Voice & Anonymous Issues
              </h2>
            </div>
            <p className="text-xs text-slate-300 max-w-3xl leading-relaxed">
              Raise campus concerns with verified community visibility. The public feed strictly preserves 
              <strong> total student anonymity</strong>. The original student or campus administrators can mark issues as resolved once fixed.
            </p>
            <div className="pt-1 flex items-center gap-2 text-xs">
              {isAdminView ? (
                <span className="inline-flex items-center gap-1 font-bold text-amber-400 bg-amber-950/70 px-2 py-0.5 rounded-md border border-amber-800">
                  <ShieldCheck className="w-3.5 h-3.5" /> Admin Moderation Active (Revealing Author Identities)
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 text-slate-300 bg-slate-800 px-2 py-0.5 rounded-md border border-slate-700">
                  <EyeOff className="w-3.5 h-3.5 text-emerald-400" /> Public Student Privacy Enforced (Anonymous)
                </span>
              )}
            </div>
          </div>

          <button
            onClick={() => setShowCreateModal(true)}
            className="shrink-0 flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold bg-rose-500 hover:bg-rose-600 text-white shadow-md shadow-rose-500/20 transition-all font-semibold"
          >
            <Plus className="w-4 h-4" /> Raise Anonymous Issue
          </button>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-white p-3 rounded-2xl border border-slate-200 shadow-xs">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 scrollbar-none">
          {categories.map((cat) => {
            const isSelected = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all border ${
                  isSelected
                    ? 'bg-slate-900 text-white border-slate-900 shadow-xs'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                }`}
              >
                {cat.label}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2 text-xs">
          <label className="flex items-center gap-1.5 cursor-pointer text-slate-600 font-medium">
            <input
              type="checkbox"
              checked={showResolved}
              onChange={(e) => setShowResolved(e.target.checked)}
              className="w-4 h-4 text-rose-600 rounded"
            />
            <span>Show Resolved Issues</span>
          </label>
        </div>
      </div>

      {/* Complaints Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {filtered.length === 0 ? (
          <div className="col-span-full text-center py-16 bg-white rounded-2xl border border-dashed border-slate-300 p-8">
            <CheckCircle2 className="w-10 h-10 text-emerald-500 mx-auto mb-2" />
            <h3 className="text-sm font-bold text-slate-800">No active complaints found</h3>
            <p className="text-xs text-slate-500">All campus issues in this category are clear or resolved.</p>
          </div>
        ) : (
          filtered.map((comp) => {
            const isUpvoted = comp.upvotedBy?.includes(currentUser.id);
            const isMyComplaint = comp.realAuthorId === currentUser.id;

            return (
              <div
                key={comp.id}
                id={`complaint-card-${comp.id}`}
                className={`bg-white rounded-2xl border transition-all duration-200 overflow-hidden flex flex-col shadow-xs hover:shadow-md ${
                  comp.isResolved ? 'border-emerald-200 bg-emerald-50/20' : 'border-slate-200'
                }`}
              >
                {/* Header */}
                <div className="p-4 pb-3 flex items-center justify-between gap-2 border-b border-slate-100">
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-full bg-slate-200 flex items-center justify-center text-slate-600">
                      <UserX className="w-4 h-4" />
                    </div>
                    <div>
                      {/* Identity: Masked for public, Revealed for Admin */}
                      <div className="flex items-center gap-1.5">
                        {isAdminView && comp.realAuthorName ? (
                          <span className="text-xs font-bold text-rose-900 bg-rose-100 px-2 py-0.5 rounded-md">
                            🔍 {comp.realAuthorName} ({comp.realAuthorEmail})
                          </span>
                        ) : (
                          <span className="text-xs font-bold text-slate-800">
                            Anonymous Verified Student
                          </span>
                        )}
                        {isMyComplaint && (
                          <span className="text-[10px] font-bold text-amber-800 bg-amber-100 px-1.5 py-0.2 rounded">
                            (Your Post)
                          </span>
                        )}
                      </div>
                      <span className="text-[10px] text-slate-400">
                        Raised {Math.round((Date.now() - comp.createdAt) / (3600 * 1000))}h ago
                      </span>
                    </div>
                  </div>

                  {/* Status Badge */}
                  <span
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold ${
                      comp.isResolved
                        ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                        : 'bg-rose-100 text-rose-800 border border-rose-300'
                    }`}
                  >
                    {comp.isResolved ? (
                      <>
                        <CheckCircle2 className="w-3.5 h-3.5" /> Resolved
                      </>
                    ) : (
                      <>
                        <AlertTriangle className="w-3.5 h-3.5" /> Open Issue
                      </>
                    )}
                  </span>
                </div>

                {/* Body */}
                <div className="p-4 sm:p-5 flex-1 space-y-3">
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-500">
                      <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700">
                        {comp.category}
                      </span>
                      <span>•</span>
                      <span className="flex items-center gap-1 text-slate-600 truncate">
                        <MapPin className="w-3 h-3 text-rose-500" /> {comp.location}
                      </span>
                    </div>
                    <h3 className="font-heading text-sm sm:text-base font-bold text-slate-900">
                      {comp.title}
                    </h3>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      {comp.description}
                    </p>
                  </div>

                  {comp.imageUrl && (
                    <div className="rounded-xl overflow-hidden aspect-video max-h-48 bg-slate-100 border border-slate-200">
                      <img src={comp.imageUrl} alt={comp.title} className="w-full h-full object-cover" />
                    </div>
                  )}

                  {/* Official Admin Response */}
                  {comp.officialResponse && (
                    <div className="p-3 rounded-xl bg-slate-900 text-slate-100 text-xs space-y-1">
                      <div className="flex items-center gap-1.5 text-amber-400 font-bold text-[11px]">
                        <ShieldCheck className="w-3.5 h-3.5" /> Official Campus Response
                      </div>
                      <p className="text-slate-300 text-[11px] leading-relaxed">
                        {comp.officialResponse}
                      </p>
                    </div>
                  )}

                  {/* Admin Reply Box for Campus Admin */}
                  {isAdminView && !comp.officialResponse && (
                    <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 space-y-2">
                      <p className="text-[11px] font-bold text-amber-950">Add Official Admin Response</p>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          placeholder="e.g. Maintenance dispatched ticket #ENG-402..."
                          value={adminResponseInputs[comp.id] || ''}
                          onChange={(e) =>
                            setAdminResponseInputs({ ...adminResponseInputs, [comp.id]: e.target.value })
                          }
                          className="flex-1 text-xs px-2.5 py-1.5 bg-white border border-amber-300 rounded-lg"
                        />
                        <button
                          onClick={() => handleAdminReply(comp.id)}
                          className="px-3 py-1.5 bg-amber-600 hover:bg-amber-700 text-white rounded-lg text-xs font-bold"
                        >
                          Respond
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                {/* Footer Controls */}
                <div className="p-4 pt-3 border-t border-slate-100 bg-slate-50 flex items-center justify-between gap-2">
                  <button
                    onClick={() => onUpvoteComplaint(comp.id)}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                      isUpvoted
                        ? 'bg-rose-500 text-white shadow-xs'
                        : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    <ThumbsUp className={`w-3.5 h-3.5 ${isUpvoted ? 'fill-white' : ''}`} />
                    <span>Me Too ({comp.upvotes})</span>
                  </button>

                  {/* Resolve control: original student poster or admin can mark resolved */}
                  {(isMyComplaint || isAdminView) && (
                    <button
                      onClick={() => onResolveComplaint(comp.id)}
                      className={`text-xs font-bold px-3 py-1.5 rounded-xl transition-colors ${
                        comp.isResolved
                          ? 'bg-slate-200 text-slate-700 hover:bg-slate-300'
                          : 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs'
                      }`}
                    >
                      {comp.isResolved ? 'Re-open Issue' : 'Mark as Resolved'}
                    </button>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Raise Anonymous Issue Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 animate-in fade-in duration-150">
          <div className="bg-white w-full max-w-lg rounded-2xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[90vh]">
            <div className="p-4 border-b border-slate-200 bg-rose-50 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <UserX className="w-5 h-5 text-rose-700" />
                <h3 className="text-sm font-bold text-rose-950 font-heading">
                  Raise Anonymous Campus Issue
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
              <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 space-y-1">
                <span className="font-bold flex items-center gap-1 text-emerald-800">
                  <ShieldCheck className="w-3.5 h-3.5" /> Anonymous In Public View
                </span>
                <p>Your real name is hidden from peers and public students to protect candid campus reporting.</p>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-800 mb-1">Issue Title *</label>
                <input
                  type="text"
                  placeholder="e.g. Science Block Water Cooler Filter Expired & Brown Water"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full text-xs font-semibold px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-1">Category</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as any)}
                    className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-xl"
                  >
                    <option value="Infrastructure">Infrastructure</option>
                    <option value="Hostel & Mess">Hostel & Mess</option>
                    <option value="Academics & Exam">Academics & Exam</option>
                    <option value="Security & Transport">Security & Transport</option>
                    <option value="Campus Life">Campus Life</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-1">Exact Campus Location</label>
                  <input
                    type="text"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-xl"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-800 mb-1">Detailed Description *</label>
                <textarea
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe the issue, frequency, and impact on students..."
                  className="w-full text-xs px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl"
                  required
                />
              </div>

              <div>
                <ImageUploader
                  value={imageUrl}
                  onChange={(url) => setImageUrl(url)}
                  label="Attach Photo Evidence (Gallery & Files Access)"
                  helperText="Upload a photo from your gallery or take a picture of the issue"
                  required={false}
                  aspectRatio="video"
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
                className="px-5 py-2 text-xs font-bold bg-rose-600 hover:bg-rose-700 text-white rounded-xl shadow-xs"
              >
                Post Anonymously
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
