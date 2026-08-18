import React, { useState } from 'react';
import { Post, UserProfile } from '../types';
import { PostTimerBadge } from './PostTimerBadge';
import {
  Heart,
  MessageCircle,
  PhoneCall,
  Search,
  Flame,
  Utensils,
  Car,
  ShoppingBag,
  SearchCode,
  Tag,
  CheckCircle2,
  Sparkles,
  ArrowRight,
} from 'lucide-react';

interface CampusBuzzFeedProps {
  posts: Post[];
  currentUser: UserProfile;
  selectedHashtag: string;
  onSelectHashtag: (tag: string) => void;
  onOpenChatRoom: (roomId: string, post: Post) => void;
  onOpenLostFoundContact: (post: Post) => void;
  onLikePost: (postId: string) => void;
  onClosePost: (postId: string) => void;
  onDeletePost: (postId: string) => void;
  onOpenNewPost: () => void;
  searchQuery?: string;
  onSearchChange?: (q: string) => void;
}

export const CampusBuzzFeed: React.FC<CampusBuzzFeedProps> = ({
  posts,
  currentUser,
  selectedHashtag,
  onSelectHashtag,
  onOpenChatRoom,
  onOpenLostFoundContact,
  onLikePost,
  onClosePost,
  onDeletePost,
  onOpenNewPost,
  searchQuery: externalSearchQuery,
  onSearchChange,
}) => {
  const [internalSearchQuery, setInternalSearchQuery] = useState('');
  const [filterSort, setFilterSort] = useState<'latest' | 'urgent' | 'popular'>('latest');

  const query = externalSearchQuery !== undefined ? externalSearchQuery : internalSearchQuery;
  const setQuery = onSearchChange || setInternalSearchQuery;

  // Intent hashtag pill definitions with Geometric Balance colors
  const hashtagPills = [
    { tag: 'all', label: 'All Buzz', icon: Flame, count: posts.length, colorDot: 'bg-indigo-500' },
    { tag: '#foodsplit', label: '#foodsplit', icon: Utensils, count: posts.filter(p => p.primaryHashtag === '#foodsplit').length, colorDot: 'bg-orange-400' },
    { tag: '#cabsplit', label: '#cabsplit', icon: Car, count: posts.filter(p => p.primaryHashtag === '#cabsplit').length, colorDot: 'bg-blue-400' },
    { tag: '#resell', label: '#resell', icon: ShoppingBag, count: posts.filter(p => p.primaryHashtag === '#resell').length, colorDot: 'bg-green-400' },
    { tag: '#lost', label: '#lost', icon: SearchCode, count: posts.filter(p => p.primaryHashtag === '#lost').length, colorDot: 'bg-purple-400' },
    { tag: '#found', label: '#found', icon: Tag, count: posts.filter(p => p.primaryHashtag === '#found').length, colorDot: 'bg-teal-400' },
  ];

  // Filtering & Sorting
  let displayedPosts = posts.filter((p) => {
    const matchesTag =
      selectedHashtag === 'all' ||
      p.primaryHashtag.toLowerCase() === selectedHashtag.toLowerCase() ||
      p.hashtags.some((h) => h.toLowerCase() === selectedHashtag.toLowerCase());

    const matchesQuery =
      query.trim() === '' ||
      p.title.toLowerCase().includes(query.toLowerCase()) ||
      p.description.toLowerCase().includes(query.toLowerCase()) ||
      p.author.name.toLowerCase().includes(query.toLowerCase()) ||
      p.hashtags.some((h) => h.toLowerCase().includes(query.toLowerCase()));

    return matchesTag && matchesQuery;
  });

  if (filterSort === 'urgent') {
    displayedPosts.sort((a, b) => {
      if (!a.expiresAt) return 1;
      if (!b.expiresAt) return -1;
      return a.expiresAt - b.expiresAt;
    });
  } else if (filterSort === 'popular') {
    displayedPosts.sort((a, b) => b.likesCount - a.likesCount);
  } else {
    displayedPosts.sort((a, b) => b.createdAt - a.createdAt);
  }

  const handlePostAction = (post: Post) => {
    if (post.primaryHashtag === '#lost' || post.primaryHashtag === '#found') {
      onOpenLostFoundContact(post);
    } else if (post.chatRoomId) {
      onOpenChatRoom(post.chatRoomId, post);
    }
  };

  const getTagBadgeStyle = (tag: string) => {
    switch (tag) {
      case '#foodsplit':
        return 'bg-orange-500 text-white';
      case '#cabsplit':
        return 'bg-blue-500 text-white';
      case '#resell':
        return 'bg-green-500 text-white';
      case '#lost':
        return 'bg-purple-500 text-white';
      case '#found':
        return 'bg-teal-500 text-white';
      default:
        return 'bg-indigo-600 text-white';
    }
  };

  return (
    <div className="p-6 lg:p-8 space-y-6">
      {/* Top Controls Bar: Hashtag Filter Pills & Sort */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
        {/* Filter Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0 scrollbar-none">
          {hashtagPills.map((pill) => {
            const isSelected = selectedHashtag.toLowerCase() === pill.tag.toLowerCase();
            return (
              <button
                key={pill.tag}
                onClick={() => onSelectHashtag(pill.tag)}
                className={`flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all border ${
                  isSelected
                    ? 'bg-slate-900 text-white border-slate-900 shadow-sm'
                    : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                }`}
              >
                <span className={`w-2 h-2 ${pill.colorDot} rounded-full`}></span>
                <span>{pill.label}</span>
                <span
                  className={`text-[10px] px-1.5 py-0.2 rounded-full ${
                    isSelected ? 'bg-slate-700 text-slate-200' : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {pill.count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Sort dropdown */}
        <div className="flex items-center gap-2 shrink-0 self-end sm:self-auto">
          <select
            value={filterSort}
            onChange={(e) => setFilterSort(e.target.value as any)}
            aria-label="Sort buzz posts"
            className="text-xs font-medium bg-white border border-slate-200 rounded-full px-3 py-1.5 text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            <option value="latest">⏱️ Latest First</option>
            <option value="urgent">⏳ Expiring Soonest</option>
            <option value="popular">🔥 Most Liked</option>
          </select>
        </div>
      </div>

      {/* Grid of Post Cards (Geometric Balance 3-column / 2-column aesthetic) */}
      {displayedPosts.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-2xl border border-slate-200 p-8 shadow-sm max-w-2xl mx-auto">
          <div className="w-14 h-14 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center mx-auto mb-4 border border-indigo-100 shadow-xs">
            <Sparkles className="w-7 h-7" />
          </div>
          <h3 className="text-lg font-bold text-slate-900 mb-1 font-heading">
            {selectedHashtag === 'all' ? 'Feed is Clean & Ready' : `No posts in ${selectedHashtag}`}
          </h3>
          <p className="text-xs text-slate-500 max-w-md mx-auto mb-6 leading-relaxed">
            There are currently no active posts in this channel. Be the first verified student to upload a photo and start a food order split, cab pool, or campus listing!
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              onClick={onOpenNewPost}
              className="px-6 py-2.5 rounded-full bg-indigo-600 hover:bg-indigo-700 active:scale-98 text-white font-bold text-xs shadow-md shadow-indigo-200 transition-all flex items-center gap-2 cursor-pointer"
            >
              <span>+ Create First Campus Post</span>
            </button>
            {selectedHashtag !== 'all' && (
              <button
                onClick={() => onSelectHashtag('all')}
                className="px-4 py-2.5 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs transition-colors cursor-pointer"
              >
                View All Channels
              </button>
            )}
          </div>
        </div>
      ) : (
        <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {displayedPosts.map((post) => {
            const isAuthor = currentUser.id === post.author.id;
            const isLiked = post.likedBy?.includes(currentUser.id);
            const isLostFound = post.primaryHashtag === '#lost' || post.primaryHashtag === '#found';

            return (
              <div
                key={post.id}
                id={`post-card-${post.id}`}
                className={`bg-white rounded-2xl shadow-sm border border-slate-200 flex flex-col overflow-hidden relative group hover:border-slate-300 transition-all duration-200 ${
                  post.isClosed ? 'opacity-70' : ''
                }`}
              >
                {/* Expired / Closed Overlay */}
                {post.isClosed && (
                  <div className="absolute inset-0 bg-slate-100/60 backdrop-blur-[1px] flex items-center justify-center z-20 pointer-events-none">
                    <span className="bg-slate-900 text-white text-xs font-bold font-mono px-3 py-1 rounded-full uppercase tracking-wider shadow-md">
                      Completed / Closed
                    </span>
                  </div>
                )}

                {/* Intent Tag Badge at Top-Left */}
                <div
                  className={`absolute top-3 left-3 ${getTagBadgeStyle(
                    post.primaryHashtag
                  )} text-[10px] font-black px-2.5 py-1 rounded-md uppercase z-10 shadow-sm tracking-wide`}
                >
                  {post.primaryHashtag}
                </div>

                {/* Post Banner / Image */}
                <div
                  className="h-36 bg-slate-100 flex items-center justify-center text-slate-400 font-bold overflow-hidden cursor-pointer relative"
                  onClick={() => handlePostAction(post)}
                >
                  <img
                    src={post.imageUrl}
                    alt={post.title}
                    className="w-full h-full object-cover group-hover:scale-103 transition-transform duration-300"
                    loading="lazy"
                  />

                  {/* Resell Price Tag Overlay */}
                  {post.resellMeta && (
                    <div className="absolute bottom-2.5 right-2.5 bg-slate-900/90 text-white px-2.5 py-1 rounded-md text-xs font-bold font-mono flex items-center gap-1 shadow-md">
                      <span>${post.resellMeta.price}</span>
                      {post.resellMeta.originalPrice && (
                        <span className="text-[10px] text-slate-400 line-through">
                          ${post.resellMeta.originalPrice}
                        </span>
                      )}
                    </div>
                  )}

                  {/* Cab Seats Badge Overlay */}
                  {post.cabMeta && (
                    <div className="absolute bottom-2.5 right-2.5 bg-blue-900/90 text-white px-2.5 py-1 rounded-md text-xs font-semibold font-mono flex items-center gap-1 shadow-md">
                      <Car className="w-3.5 h-3.5 text-blue-300" />
                      <span>{post.cabMeta.totalSeats - post.cabMeta.filledSeats} seats left</span>
                    </div>
                  )}
                </div>

                {/* Post Card Content */}
                <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                  <div>
                    {/* Header: Title + Font-mono Timer */}
                    <div className="flex justify-between items-start gap-2 mb-2">
                      <h4
                        onClick={() => handlePostAction(post)}
                        className="font-bold text-slate-900 text-base leading-snug line-clamp-1 hover:text-indigo-600 transition-colors cursor-pointer"
                      >
                        {post.title}
                      </h4>
                      <div className="shrink-0">
                        <PostTimerBadge
                          expiresAt={post.expiresAt}
                          durationMinutes={post.durationMinutes}
                          isClosed={post.isClosed}
                        />
                      </div>
                    </div>

                    {/* Description */}
                    <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed mb-3">
                      {post.description}
                    </p>

                    {/* Context Details (Food Cart / Cab Route / Lost Details) */}
                    {post.foodMeta && (
                      <div className="p-2 bg-orange-50/70 rounded-lg border border-orange-100 text-xs mb-2">
                        <div className="flex justify-between text-[11px] font-semibold text-orange-950">
                          <span>📍 {post.foodMeta.restaurantName}</span>
                          <span>Delivery: {post.foodMeta.deliveryLocation}</span>
                        </div>
                        {post.foodMeta.targetAmount && (
                          <div className="mt-1.5">
                            <div className="flex justify-between text-[10px] text-orange-800 font-medium mb-0.5">
                              <span>Cart: ${post.foodMeta.currentAmount || 0}</span>
                              <span>Target: ${post.foodMeta.targetAmount}</span>
                            </div>
                            <div className="w-full bg-orange-200/80 rounded-full h-1.5 overflow-hidden">
                              <div
                                className="bg-orange-500 h-full rounded-full transition-all"
                                style={{
                                  width: `${Math.min(
                                    100,
                                    ((post.foodMeta.currentAmount || 0) / post.foodMeta.targetAmount) * 100
                                  )}%`,
                                }}
                              />
                            </div>
                          </div>
                        )}
                      </div>
                    )}

                    {post.cabMeta && (
                      <div className="p-2 bg-blue-50/70 rounded-lg border border-blue-100 text-xs mb-2">
                        <div className="flex justify-between text-[11px] font-semibold text-blue-950">
                          <span>🛣️ {post.cabMeta.source} → {post.cabMeta.destination}</span>
                        </div>
                        <div className="flex justify-between text-[10px] text-blue-800 mt-1">
                          <span>🕒 {post.cabMeta.departureTime}</span>
                          <span>Split: ~${Math.round(post.cabMeta.fareEstimate / post.cabMeta.totalSeats)}/seat</span>
                        </div>
                      </div>
                    )}

                    {post.lostFoundMeta && (
                      <div className="p-2 bg-purple-50/70 rounded-lg border border-purple-100 text-xs mb-2">
                        <span className="text-[11px] font-semibold text-purple-950">
                          📍 {post.lostFoundMeta.locationDetails}
                        </span>
                        {post.lostFoundMeta.reward && (
                          <span className="ml-2 text-[10px] font-bold text-purple-700 bg-purple-100 px-1.5 py-0.5 rounded">
                            🏆 {post.lostFoundMeta.reward}
                          </span>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Card Footer: Author + Action Link */}
                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <img
                        src={post.author.avatar}
                        alt={post.author.name}
                        className="w-5 h-5 rounded-full object-cover shrink-0 ring-1 ring-slate-200"
                      />
                      <span className="text-xs text-slate-400 font-medium truncate">
                        @{post.author.name.toLowerCase().replace(/\s+/g, '_')}
                      </span>
                    </div>

                    <div className="flex items-center gap-3">
                      {/* Like button */}
                      <button
                        onClick={() => onLikePost(post.id)}
                        className={`flex items-center gap-1 text-xs transition-colors ${
                          isLiked ? 'text-rose-500 font-bold' : 'text-slate-400 hover:text-rose-500'
                        }`}
                        title="Like"
                      >
                        <Heart className={`w-3.5 h-3.5 ${isLiked ? 'fill-rose-500' : ''}`} />
                        <span>{post.likesCount}</span>
                      </button>

                      {/* Primary Intent Action */}
                      <button
                        onClick={() => handlePostAction(post)}
                        className="text-indigo-600 text-xs font-bold hover:underline flex items-center gap-1 cursor-pointer shrink-0"
                      >
                        <span>
                          {isLostFound
                            ? 'Contact'
                            : post.primaryHashtag === '#foodsplit'
                            ? 'Join Split'
                            : post.primaryHashtag === '#cabsplit'
                            ? 'Join Pool'
                            : 'Negotiate'}
                        </span>
                        <ArrowRight className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </section>
      )}
    </div>
  );
};
