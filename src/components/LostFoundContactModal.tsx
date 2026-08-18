import React, { useState } from 'react';
import { Post } from '../types';
import {
  X,
  Phone,
  Mail,
  Home,
  MessageSquare,
  ShieldCheck,
  MapPin,
  Clock,
  Award,
  Copy,
  Check,
  ExternalLink,
  SearchCode,
  Tag,
} from 'lucide-react';

interface LostFoundContactModalProps {
  post: Post;
  onClose: () => void;
}

export const LostFoundContactModal: React.FC<LostFoundContactModalProps> = ({
  post,
  onClose,
}) => {
  const [copiedField, setCopiedField] = useState<string | null>(null);

  const isLost = post.primaryHashtag === '#lost';
  const meta = post.lostFoundMeta;

  const copyToClipboard = (text: string, fieldName: string) => {
    navigator.clipboard.writeText(text);
    setCopiedField(fieldName);
    setTimeout(() => setCopiedField(null), 2000);
  };

  const contactPhone = meta?.contactPhone || post.author.phone || '+1 (555) 234-8901';
  const contactEmail = meta?.contactEmail || post.author.email || 'student@campus.edu';
  const contactDorm = meta?.contactDorm || post.author.dorm || 'Campus Residential Hall';

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 animate-in fade-in duration-150">
      <div className="bg-white w-full max-w-lg rounded-2xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col">
        
        {/* Header */}
        <div className={`p-4 text-white flex items-center justify-between ${
          isLost ? 'bg-gradient-to-r from-rose-600 to-red-600' : 'bg-gradient-to-r from-teal-600 to-emerald-600'
        }`}>
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-white/10 backdrop-blur-xs">
              {isLost ? <SearchCode className="w-5 h-5" /> : <Tag className="w-5 h-5" />}
            </div>
            <div>
              <span className="text-[10px] uppercase font-bold tracking-widest px-2 py-0.5 rounded-full bg-white/20">
                {isLost ? 'Lost Item Notice' : 'Found Item Notice'}
              </span>
              <h3 className="text-sm font-bold mt-1 font-heading">
                Direct Student Contact Card
              </h3>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl hover:bg-white/20 transition-colors text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-5 space-y-4 max-h-[80vh] overflow-y-auto">
          
          {/* Item Preview Card */}
          <div className="flex items-start gap-3.5 p-3.5 bg-slate-50 rounded-2xl border border-slate-200">
            <img
              src={post.imageUrl}
              alt={post.title}
              className="w-20 h-20 rounded-xl object-cover ring-1 ring-slate-200 shrink-0"
            />
            <div className="min-w-0 space-y-1">
              <h4 className="text-xs font-bold text-slate-900 line-clamp-1">{post.title}</h4>
              <p className="text-[11px] text-slate-600 line-clamp-2">{post.description}</p>
              {meta?.reward && (
                <span className="inline-flex items-center gap-1 text-[10px] font-bold text-amber-800 bg-amber-100 px-2 py-0.5 rounded-full">
                  <Award className="w-3 h-3 text-amber-600" /> Reward: {meta.reward}
                </span>
              )}
            </div>
          </div>

          {/* Location & Time Pinpoint */}
          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className="p-2.5 bg-slate-100/70 rounded-xl border border-slate-200/80 space-y-0.5">
              <span className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider flex items-center gap-1">
                <MapPin className="w-3 h-3 text-rose-500" /> Reported Spot
              </span>
              <p className="font-semibold text-slate-800 text-[11px] truncate">
                {meta?.locationDetails || 'Campus Ground'}
              </p>
            </div>
            <div className="p-2.5 bg-slate-100/70 rounded-xl border border-slate-200/80 space-y-0.5">
              <span className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider flex items-center gap-1">
                <Clock className="w-3 h-3 text-blue-500" /> Observed
              </span>
              <p className="font-semibold text-slate-800 text-[11px] truncate">
                {meta?.dateObserved || 'Recently'}
              </p>
            </div>
          </div>

          {/* Poster Verification Badge */}
          <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-200 flex items-center gap-3">
            <img
              src={post.author.avatar}
              alt={post.author.name}
              className="w-10 h-10 rounded-full object-cover ring-2 ring-emerald-300 shrink-0"
            />
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5">
                <span className="text-xs font-bold text-emerald-950 truncate">{post.author.name}</span>
                <span className="inline-flex items-center gap-0.5 text-[9px] font-bold bg-emerald-200/80 text-emerald-900 px-1.5 py-0.2 rounded-full">
                  <ShieldCheck className="w-3 h-3 text-emerald-700" /> Verified Student
                </span>
              </div>
              <p className="text-[11px] text-emerald-800 truncate">{post.author.department}</p>
            </div>
          </div>

          {/* Contact Direct Channels */}
          <div className="space-y-2">
            <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
              Direct Private Coordination Channels
            </p>

            {/* Phone & SMS */}
            <div className="flex items-center justify-between p-3 bg-white rounded-xl border border-slate-200 hover:border-slate-300 transition-colors shadow-2xs">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="p-2 rounded-lg bg-slate-100 text-slate-700">
                  <Phone className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <p className="text-[10px] text-slate-400 uppercase font-semibold">Phone / WhatsApp</p>
                  <p className="text-xs font-bold text-slate-900 truncate">{contactPhone}</p>
                </div>
              </div>
              <div className="flex items-center gap-1.5">
                <a
                  href={`tel:${contactPhone}`}
                  className="px-2.5 py-1 text-[11px] font-bold bg-slate-900 hover:bg-slate-800 text-white rounded-lg transition-colors"
                >
                  Call
                </a>
                <button
                  onClick={() => copyToClipboard(contactPhone, 'phone')}
                  className="p-1.5 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-lg transition-colors"
                  title="Copy Phone"
                >
                  {copiedField === 'phone' ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Campus Email */}
            <div className="flex items-center justify-between p-3 bg-white rounded-xl border border-slate-200 hover:border-slate-300 transition-colors shadow-2xs">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="p-2 rounded-lg bg-slate-100 text-slate-700">
                  <Mail className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <p className="text-[10px] text-slate-400 uppercase font-semibold">University Email</p>
                  <p className="text-xs font-bold text-slate-900 truncate">{contactEmail}</p>
                </div>
              </div>
              <div className="flex items-center gap-1.5">
                <a
                  href={`mailto:${contactEmail}?subject=Regarding ${encodeURIComponent(post.title)}`}
                  className="px-2.5 py-1 text-[11px] font-bold bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-lg transition-colors flex items-center gap-1"
                >
                  <ExternalLink className="w-3 h-3" /> Email
                </a>
                <button
                  onClick={() => copyToClipboard(contactEmail, 'email')}
                  className="p-1.5 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-lg transition-colors"
                  title="Copy Email"
                >
                  {copiedField === 'email' ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Hostel / Dorm Location */}
            <div className="flex items-center justify-between p-3 bg-white rounded-xl border border-slate-200 hover:border-slate-300 transition-colors shadow-2xs">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="p-2 rounded-lg bg-slate-100 text-slate-700">
                  <Home className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <p className="text-[10px] text-slate-400 uppercase font-semibold">Hostel & Room Address</p>
                  <p className="text-xs font-bold text-slate-900 truncate">{contactDorm}</p>
                </div>
              </div>
              <button
                onClick={() => copyToClipboard(contactDorm, 'dorm')}
                className="p-1.5 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-lg transition-colors"
                title="Copy Dorm"
              >
                {copiedField === 'dorm' ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* Safety Reminder */}
          <div className="p-3 bg-slate-100 rounded-xl text-[11px] text-slate-600 space-y-1">
            <span className="font-semibold text-slate-800">🛡️ Campus Safety Tip:</span>
            <p>Always arrange handoffs in well-lit public campus zones like the Central Library Lawn, Student Activity Center, or Quad Pavilion.</p>
          </div>
        </div>

        {/* Footer */}
        <div className="p-3 bg-slate-50 border-t border-slate-200 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 text-xs font-bold bg-slate-900 hover:bg-slate-800 text-white rounded-xl transition-colors shadow-xs"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
