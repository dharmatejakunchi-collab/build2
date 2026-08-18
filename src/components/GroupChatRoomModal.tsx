import React, { useState, useEffect, useRef } from 'react';
import { Post, ChatMessage, UserProfile } from '../types';
import {
  X,
  Send,
  Lock,
  Utensils,
  Car,
  ShoppingBag,
  Plus,
  CheckCircle2,
  Users,
  Clock,
  Sparkles,
  AlertCircle,
  Share2,
} from 'lucide-react';
import confetti from 'canvas-confetti';

interface GroupChatRoomModalProps {
  roomId: string;
  post: Post;
  currentUser: UserProfile;
  onClose: () => void;
  onClosePost: (postId: string) => void;
}

export const GroupChatRoomModal: React.FC<GroupChatRoomModalProps> = ({
  roomId,
  post,
  currentUser,
  onClose,
  onClosePost,
}) => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [currentPost, setCurrentPost] = useState<Post>(post);
  const [showAddDish, setShowAddDish] = useState(false);
  const [dishName, setDishName] = useState('');
  const [dishPrice, setDishPrice] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const isHost = currentUser.id === currentPost.author.id;
  const isFood = currentPost.primaryHashtag === '#foodsplit';
  const isCab = currentPost.primaryHashtag === '#cabsplit';
  const isResell = currentPost.primaryHashtag === '#resell';

  const fetchRoomData = async () => {
    try {
      const res = await fetch(`/api/chats/${roomId}`);
      const data = await res.json();
      if (data.messages) setMessages(data.messages);
      if (data.postInfo) {
        setCurrentPost((prev) => ({
          ...prev,
          ...data.postInfo,
        }));
      }
    } catch (e) {
      console.error('Error fetching chat messages:', e);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchRoomData();
    const interval = setInterval(fetchRoomData, 3000); // Polling for real-time live sync
    return () => clearInterval(interval);
  }, [roomId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendMessage = async (
    textToSend?: string,
    messageType: 'text' | 'action_split' | 'action_seat' | 'action_sold' | 'system' = 'text',
    actionPayload?: any
  ) => {
    const text = textToSend !== undefined ? textToSend : inputText;
    if (!text.trim() && !actionPayload) return;

    try {
      const res = await fetch(`/api/chats/${roomId}/messages`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          senderId: currentUser.id,
          senderName: `${currentUser.name}${isHost ? ' (Host)' : ''}`,
          senderAvatar: currentUser.avatar,
          senderRole: currentUser.role,
          text,
          messageType,
          actionPayload,
        }),
      });

      const data = await res.json();
      if (data.success && data.message) {
        setMessages((prev) => [...prev, data.message]);
        if (data.updatedPost) {
          setCurrentPost(data.updatedPost);
        }
        setInputText('');
      }
    } catch (e) {
      console.error('Error sending message:', e);
    }
  };

  // Add Item to Food Cart Action
  const handleAddDish = () => {
    if (!dishName.trim() || !dishPrice || isNaN(Number(dishPrice))) return;
    const priceNum = Number(dishPrice);
    const item = {
      id: `item_${Date.now()}`,
      itemName: dishName.trim(),
      price: priceNum,
      orderedBy: currentUser.name,
      userAvatar: currentUser.avatar,
    };

    handleSendMessage(
      `🍕 Added "${dishName}" ($${priceNum}) to group cart`,
      'action_split',
      { item }
    );
    setDishName('');
    setDishPrice('');
    setShowAddDish(false);
    confetti({ particleCount: 25, spread: 45, origin: { y: 0.8 } });
  };

  // Claim Seat in Cab Pool Action
  const handleClaimSeat = () => {
    if (!currentPost.cabMeta) return;
    const existingIndex = currentPost.cabMeta.passengers.findIndex((p) => p.id === currentUser.id);
    if (existingIndex !== -1) return;

    const nextSeat = currentPost.cabMeta.passengers.length + 1;
    const passenger = {
      id: currentUser.id,
      name: currentUser.name,
      avatar: currentUser.avatar,
      seatNumber: nextSeat,
    };

    handleSendMessage(
      `🚖 Claimed Seat #${nextSeat}! Total passengers now: ${nextSeat}/${currentPost.cabMeta.totalSeats}`,
      'action_seat',
      { passenger }
    );
    confetti({ particleCount: 30, spread: 60, origin: { y: 0.7 } });
  };

  // Quick Preset Replies
  const quickReplies = isFood
    ? ['I want to add an item!', 'How much is delivery fee?', 'Sent my portion via Venmo', 'Where are we meeting to collect?']
    : isCab
    ? ['I am coming with 1 bag', 'Can you pick up at North Gate?', 'Ready for tomorrow 6:30 AM', 'Sent split fare!']
    : ['Is $50 acceptable?', 'Can we meet at the Library?', 'Does it come with original box?', 'Sold! Meet in 10 mins'];

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 animate-in fade-in duration-150">
      <div className="bg-white w-full max-w-2xl rounded-2xl shadow-2xl border border-slate-200 flex flex-col h-[90vh] max-h-[750px] overflow-hidden">
        
        {/* Modal Header */}
        <div className="p-4 border-b border-slate-200 bg-slate-50 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className={`p-2.5 rounded-xl text-white ${
              isFood ? 'bg-orange-500' : isCab ? 'bg-sky-600' : 'bg-emerald-600'
            }`}>
              {isFood ? <Utensils className="w-5 h-5" /> : isCab ? <Car className="w-5 h-5" /> : <ShoppingBag className="w-5 h-5" />}
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-bold text-slate-900 truncate font-heading">
                  {currentPost.title}
                </h3>
                <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-slate-200 text-slate-700">
                  {currentPost.primaryHashtag}
                </span>
              </div>
              <p className="text-xs text-slate-500 truncate">
                Host: <strong>{currentPost.author.name}</strong> • {currentPost.author.department}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {isHost && !currentPost.isClosed && (
              <button
                onClick={() => {
                  onClosePost(currentPost.id);
                  handleSendMessage('🔒 Host has finalized and closed this coordination room.', 'system');
                  setCurrentPost(p => ({ ...p, isClosed: true }));
                }}
                className="px-3 py-1.5 rounded-xl text-xs font-bold bg-amber-500 hover:bg-amber-600 text-white transition-colors shadow-xs"
                title="Poster closes the room once order/ride/sale is complete"
              >
                Close Room (Done)
              </button>
            )}
            <button
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-200/80 rounded-xl transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Live Intent Coordination Widget Top Banner */}
        <div className="bg-slate-900 text-white p-3.5 border-b border-slate-800">
          {isFood && currentPost.foodMeta && (
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span>📍 Restaurant: <strong>{currentPost.foodMeta.restaurantName}</strong></span>
                <span>Delivery: <strong>{currentPost.foodMeta.deliveryLocation}</strong></span>
              </div>
              <div className="flex items-center justify-between text-xs pt-1 border-t border-slate-800">
                <span>
                  Group Cart Total: <strong className="text-amber-400 font-bold">${currentPost.foodMeta.currentAmount || 0}</strong>
                  {currentPost.foodMeta.targetAmount && ` / $${currentPost.foodMeta.targetAmount}`}
                </span>
                <button
                  onClick={() => setShowAddDish(!showAddDish)}
                  className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-orange-500 hover:bg-orange-600 text-xs font-bold text-white transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" /> Add My Dish
                </button>
              </div>

              {/* Add Dish Subform */}
              {showAddDish && (
                <div className="mt-2 p-3 bg-slate-800 rounded-xl border border-slate-700 space-y-2 animate-in fade-in duration-150">
                  <p className="text-[11px] font-semibold text-amber-300">Add Item to Shared Order</p>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="e.g. Veggie Supreme Pizza"
                      value={dishName}
                      onChange={(e) => setDishName(e.target.value)}
                      className="flex-1 px-2.5 py-1 text-xs bg-slate-900 border border-slate-700 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:border-amber-400"
                    />
                    <input
                      type="number"
                      placeholder="Price ($)"
                      value={dishPrice}
                      onChange={(e) => setDishPrice(e.target.value)}
                      className="w-24 px-2.5 py-1 text-xs bg-slate-900 border border-slate-700 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:border-amber-400"
                    />
                    <button
                      onClick={handleAddDish}
                      className="px-3 py-1 bg-amber-500 hover:bg-amber-600 text-white rounded-lg text-xs font-bold transition-colors"
                    >
                      Add
                    </button>
                  </div>
                </div>
              )}

              {/* Items Claimed List */}
              {currentPost.foodMeta.splitItems && currentPost.foodMeta.splitItems.length > 0 && (
                <div className="flex items-center gap-2 overflow-x-auto pt-1 scrollbar-none text-[11px]">
                  <span className="text-slate-400 text-[10px]">Cart Items:</span>
                  {currentPost.foodMeta.splitItems.map((item: any, i: number) => (
                    <span key={i} className="inline-flex items-center gap-1 bg-slate-800 text-slate-200 px-2 py-0.5 rounded-md border border-slate-700 whitespace-nowrap">
                      <span>{item.itemName} (${item.price})</span>
                      <span className="text-[9px] text-amber-400">by {item.orderedBy}</span>
                    </span>
                  ))}
                </div>
              )}
            </div>
          )}

          {isCab && currentPost.cabMeta && (
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span>Route: <strong>{currentPost.cabMeta.source} → {currentPost.cabMeta.destination}</strong></span>
                <span>Departure: <strong>{currentPost.cabMeta.departureTime}</strong></span>
              </div>
              <div className="flex items-center justify-between text-xs pt-1 border-t border-slate-800">
                <div className="flex items-center gap-2">
                  <span>Seats: <strong>{currentPost.cabMeta.passengers.length} / {currentPost.cabMeta.totalSeats} Filled</strong></span>
                  <span className="text-sky-300">
                    (~${Math.round(currentPost.cabMeta.fareEstimate / Math.max(1, currentPost.cabMeta.passengers.length))}/person)
                  </span>
                </div>

                {currentPost.cabMeta.passengers.length < currentPost.cabMeta.totalSeats && (
                  <button
                    onClick={handleClaimSeat}
                    className="flex items-center gap-1 px-3 py-1 rounded-lg bg-sky-500 hover:bg-sky-600 text-xs font-bold text-white transition-colors"
                  >
                    <Car className="w-3.5 h-3.5" /> Claim a Seat
                  </button>
                )}
              </div>

              {/* Passengers Pill List */}
              <div className="flex items-center gap-2 overflow-x-auto pt-1 scrollbar-none text-[11px]">
                {currentPost.cabMeta.passengers.map((pass: any, i: number) => (
                  <div key={i} className="flex items-center gap-1.5 bg-slate-800 px-2 py-0.5 rounded-md border border-slate-700">
                    <img src={pass.avatar} alt={pass.name} className="w-4 h-4 rounded-full" />
                    <span>Seat #{i + 1}: {pass.name}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {isResell && currentPost.resellMeta && (
            <div className="flex items-center justify-between text-xs">
              <div>
                <span>Asking Price: <strong className="text-emerald-400 text-sm font-bold">${currentPost.resellMeta.price}</strong></span>
                <span className="ml-2 text-slate-400">Condition: {currentPost.resellMeta.condition}</span>
              </div>
              <span className="text-[11px] text-slate-300">
                📍 Meetup: {currentPost.resellMeta.pickupLocation}
              </span>
            </div>
          )}
        </div>

        {/* Closed Room Banner */}
        {currentPost.isClosed && (
          <div className="bg-amber-50 border-b border-amber-200 px-4 py-2 text-xs text-amber-900 flex items-center justify-between font-medium">
            <span className="flex items-center gap-1.5">
              <Lock className="w-3.5 h-3.5 text-amber-700" />
              This coordination room has been closed by the host.
            </span>
            <span className="text-[11px] text-amber-700">Archived</span>
          </div>
        )}

        {/* Messages Stream */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-slate-50/50">
          {isLoading ? (
            <div className="text-center py-10 text-xs text-slate-400">Loading coordination room...</div>
          ) : messages.length === 0 ? (
            <div className="text-center py-12 text-xs text-slate-500">
              <Users className="w-8 h-8 mx-auto text-slate-400 mb-2" />
              <p className="font-semibold">Room created! No messages yet.</p>
              <p className="text-[11px] text-slate-400">Coordinate timing, order split, and meetup location right here.</p>
            </div>
          ) : (
            messages.map((msg) => {
              const isMe = msg.senderId === currentUser.id;
              const isSystem = msg.messageType === 'system';

              if (isSystem) {
                return (
                  <div key={msg.id} className="text-center my-2">
                    <span className="inline-block px-3 py-1 rounded-full text-[11px] bg-slate-200/80 text-slate-700 font-medium">
                      {msg.text}
                    </span>
                  </div>
                );
              }

              return (
                <div
                  key={msg.id}
                  className={`flex gap-2.5 ${isMe ? 'justify-end' : 'justify-start'}`}
                >
                  {!isMe && (
                    <img
                      src={msg.senderAvatar}
                      alt={msg.senderName}
                      className="w-7 h-7 rounded-full object-cover shrink-0 ring-1 ring-slate-200"
                    />
                  )}
                  <div className={`max-w-[78%] space-y-1 ${isMe ? 'items-end' : 'items-start'}`}>
                    <div className="flex items-center gap-1.5 text-[10px] text-slate-400 px-1">
                      <span className="font-bold text-slate-700">{msg.senderName}</span>
                      <span>•</span>
                      <span>
                        {new Date(msg.timestamp).toLocaleTimeString([], {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </span>
                    </div>
                    <div
                      className={`p-3 rounded-2xl text-xs leading-relaxed ${
                        isMe
                          ? 'bg-slate-900 text-white rounded-tr-xs shadow-xs'
                          : 'bg-white text-slate-800 border border-slate-200 rounded-tl-xs shadow-xs'
                      }`}
                    >
                      <p>{msg.text}</p>
                    </div>
                  </div>
                </div>
              );
            })
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Quick Suggestion Chips */}
        {!currentPost.isClosed && (
          <div className="px-4 py-1.5 bg-slate-100/90 border-t border-slate-200 flex items-center gap-1.5 overflow-x-auto scrollbar-none">
            <span className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider shrink-0">
              Quick:
            </span>
            {quickReplies.map((reply, i) => (
              <button
                key={i}
                onClick={() => handleSendMessage(reply)}
                className="text-[11px] whitespace-nowrap bg-white hover:bg-slate-200 text-slate-700 px-2.5 py-1 rounded-full border border-slate-200 transition-colors shadow-2xs"
              >
                {reply}
              </button>
            ))}
          </div>
        )}

        {/* Message Input Footer */}
        <div className="p-3 bg-white border-t border-slate-200">
          {currentPost.isClosed ? (
            <div className="text-center py-2 text-xs text-slate-500">
              This coordination room has been finalized and closed by the poster.
            </div>
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSendMessage();
              }}
              className="flex items-center gap-2"
            >
              <input
                type="text"
                placeholder="Type coordination message or ask a question..."
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                className="flex-1 px-3.5 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500"
              />
              <button
                type="submit"
                disabled={!inputText.trim()}
                className="p-2 rounded-xl bg-slate-900 hover:bg-slate-800 disabled:opacity-40 text-white transition-colors shadow-xs"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
