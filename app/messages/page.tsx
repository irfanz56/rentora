'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  MessageSquare,
  Send,
  UserCheck,
  Package,
  Calendar,
  ShieldCheck,
  Search,
  ArrowRight,
} from 'lucide-react';
import { useRentPulseStore } from '@/lib/store';
import { mockUsers } from '@/lib/mock-data';

export default function MessagesPage() {
  const { currentUser, messages, bookings, listings, addMessage } = useRentPulseStore();

  // Find all conversation partner IDs (users with whom messages exist)
  const conversationPartnerIds = Array.from(
    new Set(
      messages
        .filter((m) => m.senderId === currentUser.id || m.receiverId === currentUser.id)
        .map((m) => (m.senderId === currentUser.id ? m.receiverId : m.senderId))
    )
  );

  // If no partners, fallback to Alex Rivera or Maya Lin
  const defaultPartnerId =
    conversationPartnerIds[0] || (currentUser.id === 'user_alex' ? 'user_maya' : 'user_alex');

  const [activePartnerId, setActivePartnerId] = useState(defaultPartnerId);
  const [inputText, setInputText] = useState('');

  const activePartner = mockUsers.find((u) => u.id === activePartnerId) || mockUsers[0];

  // Active thread messages
  const activeThread = messages.filter(
    (m) =>
      (m.senderId === currentUser.id && m.receiverId === activePartnerId) ||
      (m.senderId === activePartnerId && m.receiverId === currentUser.id)
  );

  // Relevant active booking between these two users
  const relatedBooking = bookings.find((b) => {
    const item = listings.find((l) => l.id === b.listingId);
    return (
      (b.renterId === currentUser.id && item?.ownerId === activePartnerId) ||
      (b.renterId === activePartnerId && item?.ownerId === currentUser.id)
    );
  });

  const relatedItem = listings.find((l) => l.id === relatedBooking?.listingId);

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;

    addMessage(relatedBooking ? relatedBooking.id : null, activePartnerId, inputText.trim());
    setInputText('');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="border-b border-slate-200 pb-4 mb-6">
        <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
          In-App Messages & Coordination
        </h1>
        <p className="text-xs text-slate-500 mt-0.5">
          Contextual chat tied directly to equipment bookings, pickups, and return handovers.
        </p>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden grid grid-cols-1 md:grid-cols-12 min-h-[640px]">
        {/* Left Side: Conversations List (4 cols) */}
        <div className="md:col-span-4 border-r border-slate-200 flex flex-col bg-slate-50/50">
          <div className="p-4 border-b border-slate-200 bg-white">
            <span className="text-xs font-bold text-slate-800 uppercase tracking-wider block mb-2">
              Conversations
            </span>
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Filter messages..."
                className="w-full pl-8 pr-3 py-1.5 rounded-lg border border-slate-200 text-xs bg-slate-50 focus:outline-none focus:bg-white"
              />
            </div>
          </div>

          <div className="flex-1 overflow-y-auto divide-y divide-slate-100">
            {mockUsers
              .filter((u) => u.id !== currentUser.id && u.role !== 'ADMIN')
              .map((user) => {
                const isActive = activePartnerId === user.id;
                const lastMsg = messages
                  .filter(
                    (m) =>
                      (m.senderId === user.id && m.receiverId === currentUser.id) ||
                      (m.senderId === currentUser.id && m.receiverId === user.id)
                  )
                  .pop();

                return (
                  <button
                    key={user.id}
                    onClick={() => setActivePartnerId(user.id)}
                    className={`w-full text-left p-3.5 flex items-start gap-3 transition ${
                      isActive ? 'bg-sky-50/80 border-l-4 border-sky-600' : 'hover:bg-slate-100/60'
                    }`}
                  >
                    <img
                      src={user.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100'}
                      alt={user.name}
                      className="w-10 h-10 rounded-full object-cover shrink-0 border border-slate-200"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-1">
                          <span className="font-bold text-slate-900 text-xs truncate">
                            {user.name}
                          </span>
                          {user.identityVerified && (
                            <ShieldCheck className="w-3 h-3 text-emerald-500 shrink-0" />
                          )}
                        </div>
                        <span className="text-[10px] text-slate-400">
                          {lastMsg ? new Date(lastMsg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500 truncate mt-0.5">
                        {lastMsg ? lastMsg.content : 'No messages yet'}
                      </p>
                    </div>
                  </button>
                );
              })}
          </div>
        </div>

        {/* Right Side: Active Chat Thread (8 cols) */}
        <div className="md:col-span-8 flex flex-col bg-white">
          {/* Thread Header with Related Booking Banner */}
          <div className="p-4 border-b border-slate-200 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <img
                src={activePartner.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100'}
                alt={activePartner.name}
                className="w-10 h-10 rounded-full object-cover border border-slate-200"
              />
              <div>
                <div className="flex items-center gap-1.5">
                  <h3 className="font-bold text-slate-900 text-sm">{activePartner.name}</h3>
                  {activePartner.identityVerified && (
                    <span className="px-1.5 py-0.2 rounded text-[10px] bg-emerald-50 text-emerald-700 font-semibold border border-emerald-200">
                      ID Verified
                    </span>
                  )}
                </div>
                <div className="text-[11px] text-slate-500">
                  Reputation: {activePartner.rating} ★ • {activePartner.role}
                </div>
              </div>
            </div>

            {relatedBooking && (
              <Link
                href={`/bookings/${relatedBooking.id}`}
                className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-sky-50 text-sky-700 text-xs font-semibold hover:bg-sky-100 transition border border-sky-200"
              >
                <Package className="w-3.5 h-3.5" />
                <span>View Booking #{relatedBooking.id.substring(0, 8)}</span>
              </Link>
            )}
          </div>

          {/* Context Card: Connected Equipment Listing */}
          {relatedItem && (
            <div className="bg-slate-50 px-4 py-2.5 border-b border-slate-200 flex items-center justify-between text-xs">
              <div className="flex items-center gap-2">
                <span className="font-bold text-slate-700">Booking Context:</span>
                <span className="text-slate-900 font-medium truncate max-w-xs">{relatedItem.title}</span>
              </div>
              <span className="px-2 py-0.5 rounded bg-white text-slate-600 font-bold border border-slate-200 text-[10px]">
                {relatedBooking?.status}
              </span>
            </div>
          )}

          {/* Messages Scroll Area */}
          <div className="flex-1 p-5 overflow-y-auto space-y-4">
            {activeThread.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center text-slate-400 py-20">
                <MessageSquare className="w-10 h-10 text-slate-300 mb-2" />
                <p className="text-xs">No message history yet. Say hello to coordinate gear handover!</p>
              </div>
            ) : (
              activeThread.map((msg) => {
                const isMe = msg.senderId === currentUser.id;
                return (
                  <div
                    key={msg.id}
                    className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}
                  >
                    <div
                      className={`max-w-[75%] rounded-2xl px-4 py-2.5 text-xs sm:text-sm leading-relaxed ${
                        isMe
                          ? 'bg-sky-600 text-white rounded-tr-none shadow-sm'
                          : 'bg-slate-100 text-slate-900 rounded-tl-none'
                      }`}
                    >
                      {msg.content}
                    </div>
                    <span className="text-[10px] text-slate-400 mt-1 px-1">
                      {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                );
              })
            )}
          </div>

          {/* Input Box */}
          <form onSubmit={handleSendMessage} className="p-4 border-t border-slate-200 flex gap-2">
            <input
              type="text"
              placeholder={`Message ${activePartner.name}...`}
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              className="flex-1 px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500/20"
            />
            <button
              type="submit"
              className="px-4 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-semibold text-xs flex items-center gap-1.5 transition active:scale-95 shadow-md shadow-sky-600/20"
            >
              <span>Send</span>
              <Send className="w-3.5 h-3.5" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
