import React, { useState } from 'react';
import { MainHashtag, UserProfile } from '../types';
import { ImageUploader } from './ImageUploader';
import {
  X,
  Sparkles,
  Utensils,
  Car,
  ShoppingBag,
  SearchCode,
  Tag,
  Clock,
  CheckCircle2,
  AlertTriangle,
  Info,
  DollarSign,
  MapPin,
  Calendar,
} from 'lucide-react';

interface NewPostModalProps {
  currentUser: UserProfile;
  onClose: () => void;
  onSubmitPost: (postData: any) => Promise<boolean>;
}

export const NewPostModal: React.FC<NewPostModalProps> = ({
  currentUser,
  onClose,
  onSubmitPost,
}) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [primaryHashtag, setPrimaryHashtag] = useState<MainHashtag>('#foodsplit');
  const [customHashtags, setCustomHashtags] = useState('');
  
  // Timer options (Mandatory for #foodsplit & #cabsplit)
  // Default is 24 hours (1440 minutes)
  const [durationMinutes, setDurationMinutes] = useState<number>(1440);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Hashtag specific metadata states
  // Foodsplit
  const [restaurantName, setRestaurantName] = useState('');
  const [targetAmount, setTargetAmount] = useState('');
  const [deliveryLocation, setDeliveryLocation] = useState('');
  const [minOrderTime, setMinOrderTime] = useState('');

  // Cabsplit
  const [cabSource, setCabSource] = useState('');
  const [cabDestination, setCabDestination] = useState('');
  const [departureTime, setDepartureTime] = useState('');
  const [totalSeats, setTotalSeats] = useState('3');
  const [fareEstimate, setFareEstimate] = useState('');

  // Resell
  const [resellPrice, setResellPrice] = useState('');
  const [resellCondition, setResellCondition] = useState<'Brand New' | 'Like New' | 'Good' | 'Fair'>('Good');
  const [pickupSpot, setPickupSpot] = useState('');

  // Lost & Found
  const [lostFoundType, setLostFoundType] = useState<'lost' | 'found'>('lost');
  const [itemCategory, setItemCategory] = useState('Personal Belongings');
  const [locationDetails, setLocationDetails] = useState('');
  const [reward, setReward] = useState('');

  const isTimerMandatory = primaryHashtag === '#foodsplit' || primaryHashtag === '#cabsplit';

  const handleSelectHashtag = (tag: MainHashtag) => {
    setPrimaryHashtag(tag);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!title.trim()) {
      setErrorMsg('Please provide a descriptive title for your post.');
      return;
    }
    if (!description.trim()) {
      setErrorMsg('Please include post details or coordination instructions.');
      return;
    }
    if (!imageUrl.trim()) {
      setErrorMsg('An image is mandatory for every Campus Buzz post.');
      return;
    }
    if (!primaryHashtag) {
      setErrorMsg('At least one intent hashtag is mandatory.');
      return;
    }

    // Build hashtag list
    const parsedHashtags = [
      primaryHashtag,
      ...customHashtags
        .split(' ')
        .map((t) => t.trim())
        .filter((t) => t.length > 0)
        .map((t) => (t.startsWith('#') ? t : `#${t}`)),
    ];

    // Build intent metadata
    let foodMeta: any = undefined;
    let cabMeta: any = undefined;
    let resellMeta: any = undefined;
    let lostFoundMeta: any = undefined;

    if (primaryHashtag === '#foodsplit') {
      foodMeta = {
        restaurantName: restaurantName || 'Campus Food Point',
        targetAmount: Number(targetAmount) || 30,
        currentAmount: 0,
        deliveryLocation: deliveryLocation || 'Hostel Lounge',
        minOrderTime: minOrderTime || 'Soon',
        splitItems: [],
      };
    } else if (primaryHashtag === '#cabsplit') {
      cabMeta = {
        source: cabSource || 'Main Gate',
        destination: cabDestination || 'Airport / Metro',
        departureTime: departureTime || 'Tomorrow morning',
        totalSeats: Number(totalSeats) || 4,
        filledSeats: 1,
        fareEstimate: Number(fareEstimate) || 30,
        passengers: [
          {
            id: currentUser.id,
            name: `${currentUser.name} (Host)`,
            avatar: currentUser.avatar,
            seatNumber: 1,
          },
        ],
      };
    } else if (primaryHashtag === '#resell') {
      resellMeta = {
        price: Number(resellPrice) || 20,
        condition: resellCondition,
        isSold: false,
        category: 'Student Gear',
        pickupLocation: pickupSpot || 'Campus Center',
      };
    } else if (primaryHashtag === '#lost' || primaryHashtag === '#found') {
      lostFoundMeta = {
        type: primaryHashtag === '#lost' ? 'lost' : 'found',
        itemCategory: itemCategory || 'General Item',
        locationDetails: locationDetails || 'Campus Grounds',
        dateObserved: 'Today',
        contactPhone: currentUser.phone,
        contactEmail: currentUser.email,
        contactDorm: currentUser.dorm,
        reward: reward || undefined,
      };
    }

    const payload = {
      title: title.trim(),
      description: description.trim(),
      imageUrl,
      hashtags: Array.from(new Set(parsedHashtags)),
      primaryHashtag,
      author: {
        id: currentUser.id,
        name: currentUser.name,
        handle: currentUser.handle,
        role: currentUser.role,
        avatar: currentUser.avatar,
        department: currentUser.department,
        verified: currentUser.verified,
        phone: currentUser.phone,
        email: currentUser.email,
        dorm: currentUser.dorm,
      },
      durationMinutes: isTimerMandatory ? durationMinutes : null,
      foodMeta,
      cabMeta,
      resellMeta,
      lostFoundMeta,
    };

    setIsSubmitting(true);
    const success = await onSubmitPost(payload);
    setIsSubmitting(false);

    if (success) {
      onClose();
    } else {
      setErrorMsg('Failed to publish post. Please check mandatory fields.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 animate-in fade-in duration-150">
      <div className="bg-white w-full max-w-2xl rounded-2xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[92vh]">
        
        {/* Header */}
        <div className="p-4 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-amber-500 text-white">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900 font-heading">
                Create Campus Coordination Post
              </h3>
              <p className="text-xs text-slate-500">
                Verified student post with intent-driven action triggers
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-600 rounded-xl hover:bg-slate-200/80 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-5 overflow-y-auto space-y-5 flex-1">
          {errorMsg && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* 1. Mandatory Intent Hashtag Selection */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                <span>1. Select Intent Hashtag</span>
                <span className="text-[10px] text-rose-500 font-bold">*Mandatory</span>
              </label>
              <span className="text-[11px] text-slate-500">Dictates viewer tap action</span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {[
                { tag: '#foodsplit', label: 'Food Split', icon: Utensils, desc: 'Opens Live Order Cart Room' },
                { tag: '#cabsplit', label: 'Cab Pool', icon: Car, desc: 'Opens Live Seat Split Room' },
                { tag: '#resell', label: 'Resell Item', icon: ShoppingBag, desc: 'Opens Buyer Chat Room' },
                { tag: '#lost', label: 'Lost Item', icon: SearchCode, desc: 'Direct Contact Card' },
                { tag: '#found', label: 'Found Item', icon: Tag, desc: 'Direct Contact Card' },
                { tag: '#study', label: 'Study / Collab', icon: Sparkles, desc: 'Opens Study Room' },
              ].map((item) => {
                const isSelected = primaryHashtag === item.tag;
                const Icon = item.icon;
                return (
                  <button
                    type="button"
                    key={item.tag}
                    onClick={() => handleSelectHashtag(item.tag as MainHashtag)}
                    className={`text-left p-3 rounded-xl border transition-all ${
                      isSelected
                        ? 'bg-amber-50 border-amber-500 text-amber-950 ring-2 ring-amber-500/20 shadow-xs'
                        : 'bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-700'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <div className="flex items-center gap-1.5 font-bold text-xs">
                        <Icon className={`w-3.5 h-3.5 ${isSelected ? 'text-amber-600' : 'text-slate-500'}`} />
                        <span>{item.tag}</span>
                      </div>
                      {isSelected && <CheckCircle2 className="w-3.5 h-3.5 text-amber-600" />}
                    </div>
                    <p className="text-[10px] text-slate-500 leading-tight">{item.desc}</p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 2. Mandatory Post Expiry Timer (Mandatory for #foodsplit & #cabsplit) */}
          {isTimerMandatory && (
            <div className="p-3.5 rounded-2xl bg-amber-50/80 border border-amber-200 space-y-2.5">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-amber-950 flex items-center gap-1.5">
                  <Clock className="w-4 h-4 text-amber-600" />
                  <span>Mandatory Post Lifespan Timer</span>
                </label>
                <span className="text-[10px] font-bold px-2 py-0.5 bg-amber-200 text-amber-900 rounded-full">
                  Auto-deletes via background job
                </span>
              </div>
              <p className="text-xs text-amber-800 leading-relaxed">
                Posts tagged with <strong>{primaryHashtag}</strong> automatically expire and are pruned from the live feed by our background worker.
              </p>

              {/* Quick Presets */}
              <div className="flex flex-wrap gap-1.5 pt-1">
                {[
                  { label: '10 Mins (Quick Run)', mins: 10 },
                  { label: '30 Mins (Order Now)', mins: 30 },
                  { label: '2 Hours (Lunch Pool)', mins: 120 },
                  { label: '12 Hours (Tonight/Morning)', mins: 720 },
                  { label: '24 Hours (Default)', mins: 1440 },
                  { label: '2 Days (Max Lifespan)', mins: 2880 },
                ].map((preset) => (
                  <button
                    type="button"
                    key={preset.mins}
                    onClick={() => setDurationMinutes(preset.mins)}
                    className={`px-3 py-1 text-xs font-semibold rounded-lg border transition-all ${
                      durationMinutes === preset.mins
                        ? 'bg-slate-900 text-white border-slate-900 shadow-xs'
                        : 'bg-white text-slate-700 border-amber-200 hover:bg-amber-100/50'
                    }`}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* 3. Direct Photo / Gallery Image Upload */}
          <div className="space-y-2">
            <ImageUploader
              value={imageUrl}
              onChange={(url) => setImageUrl(url)}
              label="Upload Post Photo (Device Gallery / Files)"
              helperText="Upload photos directly from your device storage, gallery, or camera"
              required={true}
              aspectRatio="video"
            />
          </div>

          {/* 4. Title & Description */}
          <div className="space-y-3">
            <div>
              <label className="block text-xs font-bold text-slate-800 mb-1">
                Post Title <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                placeholder="e.g. Dominos 50% Off — Need $8 more to checkout"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full text-xs font-semibold px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-800 mb-1">
                Description & Instructions <span className="text-rose-500">*</span>
              </label>
              <textarea
                rows={3}
                placeholder="Describe your offer, meetup place, timing, or details..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full text-xs px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Additional Hashtags (separated by space)
              </label>
              <input
                type="text"
                placeholder="e.g. #midnightcravings #cedarhall #dominos"
                value={customHashtags}
                onChange={(e) => setCustomHashtags(e.target.value)}
                className="w-full text-xs px-3.5 py-1.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500/20"
              />
            </div>
          </div>

          {/* 5. Intent-Specific Metadata Sub-forms */}
          {primaryHashtag === '#foodsplit' && (
            <div className="p-3.5 rounded-xl bg-orange-50/70 border border-orange-200 space-y-3">
              <p className="text-xs font-bold text-orange-950">🍕 Food Split Details</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                <div>
                  <label className="block text-[11px] text-orange-900 mb-1">Restaurant / App</label>
                  <input
                    type="text"
                    value={restaurantName}
                    onChange={(e) => setRestaurantName(e.target.value)}
                    className="w-full px-2.5 py-1.5 bg-white border border-orange-200 rounded-lg text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-orange-900 mb-1">Target Minimum Order ($)</label>
                  <input
                    type="number"
                    value={targetAmount}
                    onChange={(e) => setTargetAmount(e.target.value)}
                    className="w-full px-2.5 py-1.5 bg-white border border-orange-200 rounded-lg text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-orange-900 mb-1">Delivery Drop Spot</label>
                  <input
                    type="text"
                    value={deliveryLocation}
                    onChange={(e) => setDeliveryLocation(e.target.value)}
                    className="w-full px-2.5 py-1.5 bg-white border border-orange-200 rounded-lg text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-orange-900 mb-1">Order Cutoff Time</label>
                  <input
                    type="text"
                    value={minOrderTime}
                    onChange={(e) => setMinOrderTime(e.target.value)}
                    className="w-full px-2.5 py-1.5 bg-white border border-orange-200 rounded-lg text-xs"
                  />
                </div>
              </div>
            </div>
          )}

          {primaryHashtag === '#cabsplit' && (
            <div className="p-3.5 rounded-xl bg-sky-50/70 border border-sky-200 space-y-3">
              <p className="text-xs font-bold text-sky-950">🚖 Cab Pool Details</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                <div>
                  <label className="block text-[11px] text-sky-900 mb-1">Pickup Location</label>
                  <input
                    type="text"
                    value={cabSource}
                    onChange={(e) => setCabSource(e.target.value)}
                    className="w-full px-2.5 py-1.5 bg-white border border-sky-200 rounded-lg text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-sky-900 mb-1">Destination</label>
                  <input
                    type="text"
                    value={cabDestination}
                    onChange={(e) => setCabDestination(e.target.value)}
                    className="w-full px-2.5 py-1.5 bg-white border border-sky-200 rounded-lg text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-sky-900 mb-1">Departure Time</label>
                  <input
                    type="text"
                    value={departureTime}
                    onChange={(e) => setDepartureTime(e.target.value)}
                    className="w-full px-2.5 py-1.5 bg-white border border-sky-200 rounded-lg text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-sky-900 mb-1">Total Fare Estimate ($)</label>
                  <input
                    type="number"
                    value={fareEstimate}
                    onChange={(e) => setFareEstimate(e.target.value)}
                    className="w-full px-2.5 py-1.5 bg-white border border-sky-200 rounded-lg text-xs"
                  />
                </div>
              </div>
            </div>
          )}

          {primaryHashtag === '#resell' && (
            <div className="p-3.5 rounded-xl bg-emerald-50/70 border border-emerald-200 space-y-3">
              <p className="text-xs font-bold text-emerald-950">🛍️ Resell Price & Item Condition</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                <div>
                  <label className="block text-[11px] text-emerald-900 mb-1">Asking Price ($)</label>
                  <input
                    type="number"
                    value={resellPrice}
                    onChange={(e) => setResellPrice(e.target.value)}
                    className="w-full px-2.5 py-1.5 bg-white border border-emerald-200 rounded-lg text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-emerald-900 mb-1">Condition</label>
                  <select
                    value={resellCondition}
                    onChange={(e) => setResellCondition(e.target.value as any)}
                    className="w-full px-2.5 py-1.5 bg-white border border-emerald-200 rounded-lg text-xs"
                  >
                    <option value="Brand New">Brand New (Unopened)</option>
                    <option value="Like New">Like New (Mint)</option>
                    <option value="Good">Used - Good</option>
                    <option value="Fair">Fair (Functional)</option>
                  </select>
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-[11px] text-emerald-900 mb-1">Preferred Campus Hand-off Spot</label>
                  <input
                    type="text"
                    value={pickupSpot}
                    onChange={(e) => setPickupSpot(e.target.value)}
                    className="w-full px-2.5 py-1.5 bg-white border border-emerald-200 rounded-lg text-xs"
                  />
                </div>
              </div>
            </div>
          )}

          {(primaryHashtag === '#lost' || primaryHashtag === '#found') && (
            <div className="p-3.5 rounded-xl bg-rose-50/70 border border-rose-200 space-y-3">
              <p className="text-xs font-bold text-rose-950">📍 Lost / Found Location & Reward Details</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                <div>
                  <label className="block text-[11px] text-rose-900 mb-1">Campus Location Details</label>
                  <input
                    type="text"
                    value={locationDetails}
                    onChange={(e) => setLocationDetails(e.target.value)}
                    className="w-full px-2.5 py-1.5 bg-white border border-rose-200 rounded-lg text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-rose-900 mb-1">Reward (Optional)</label>
                  <input
                    type="text"
                    value={reward}
                    onChange={(e) => setReward(e.target.value)}
                    className="w-full px-2.5 py-1.5 bg-white border border-rose-200 rounded-lg text-xs"
                  />
                </div>
              </div>
            </div>
          )}
        </form>

        {/* Footer */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <span>Posting as: <strong>{currentUser.name}</strong></span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-200/80 rounded-xl transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleSubmit}
              disabled={isSubmitting}
              className="px-5 py-2 text-xs font-bold bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white rounded-full transition-all shadow-md shadow-indigo-200 cursor-pointer"
            >
              {isSubmitting ? 'Publishing...' : 'Publish to Feed'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
