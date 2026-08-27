import React, { useState } from 'react';
import { Users, MessageSquare, CheckCircle, Search, PlusCircle, ArrowUpRight, Shield } from 'lucide-react';
import { FORUM_TOPICS } from '../data/islamicData';
import { ForumTopic } from '../types';
import { sereneAudio } from '../utils/audioPlayer';

export const CommunityForumsSection: React.FC = () => {
  const [topics, setTopics] = useState<ForumTopic[]>(FORUM_TOPICS);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedForumCategory, setSelectedForumCategory] = useState<string>('All');
  const [showNewTopicModal, setShowNewTopicModal] = useState<boolean>(false);
  const [newTitle, setNewTitle] = useState<string>('');
  const [newCategory, setNewCategory] = useState<string>('Spiritual Habits & Discipline');
  const [newContent, setNewContent] = useState<string>('');

  const forumCategories = ['All', 'Spiritual Habits & Discipline', 'Halal Living & Finance', 'Quran & Memorization', 'New Muslims Welcome'];

  const filteredTopics = topics.filter((t) => {
    const matchesCat = selectedForumCategory === 'All' || t.category === selectedForumCategory;
    const matchesSearch = t.title.toLowerCase().includes(searchQuery.toLowerCase()) || t.preview.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCat && matchesSearch;
  });

  const handleCreateTopic = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    sereneAudio.playClickSound();
    const created: ForumTopic = {
      id: `forum-${Date.now()}`,
      title: newTitle.trim(),
      category: newCategory,
      author: 'You (Ummah Circle)',
      authorAvatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80',
      responses: 1,
      views: 12,
      lastActive: 'Just now',
      preview: newContent.trim() || 'Excited to discuss with the community!',
      solved: false,
    };

    setTopics([created, ...topics]);
    setNewTitle('');
    setNewContent('');
    setShowNewTopicModal(false);
  };

  return (
    <section id="community-forums" className="py-20 bg-[#0b1512] relative overflow-hidden border-t border-[#1a352a]">
      {/* Subtle glow */}
      <div className="absolute top-1/2 left-1/4 w-80 h-80 bg-[#1e4836]/20 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Header */}
        <div className="text-center max-w-2xl mx-auto mb-8">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#142c21] border border-[#24523e] text-xs font-semibold text-[#85e3b3] mb-3">
            <Users className="w-3.5 h-3.5" />
            <span>COMMUNITY FORUMS</span>
          </div>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#f5f8f6] tracking-tight mb-2">
            Ummah Knowledge Exchange
          </h2>
          <p className="text-xs sm:text-sm text-[#9cb5a8]">
            Discuss Islamic knowledge, spiritual habits, and questions with verified members.
          </p>
        </div>

        {/* Search & Category Filter Bar */}
        <div className="bg-[#0e1e17] rounded-2xl border border-[#234b39] p-4 sm:p-5 mb-8 shadow-xl flex flex-wrap items-center justify-between gap-4">
          <div className="relative flex-1 min-w-[260px]">
            <Search className="w-4 h-4 text-[#8fa89b] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search topics, questions, or guidance..."
              className="w-full bg-[#091511] border border-[#1e3e30] rounded-xl pl-9 pr-3 py-2.5 text-xs sm:text-sm text-[#e8eee9] focus:outline-none focus:border-[#34d399]"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={selectedForumCategory}
              onChange={(e) => setSelectedForumCategory(e.target.value)}
              className="bg-[#091511] border border-[#1e3e30] rounded-xl px-3 py-2.5 text-xs text-[#e8eee9] focus:outline-none focus:border-[#34d399]"
            >
              {forumCategories.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>

            <button
              id="start-forum-discussion-btn"
              onClick={() => setShowNewTopicModal(true)}
              className="px-4 py-2.5 rounded-xl bg-[#1b4332] hover:bg-[#255e46] text-xs font-semibold text-[#85e3b3] border border-[#34d399]/40 flex items-center gap-2 transition-colors shadow-sm"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Start Discussion</span>
            </button>
          </div>
        </div>

        {/* Topics List */}
        <div className="space-y-4">
          {filteredTopics.map((topic) => (
            <div
              key={topic.id}
              id={`forum-topic-${topic.id}`}
              className="p-5 rounded-2xl bg-[#0e1d17] border border-[#224738] hover:border-[#32644d] transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4 group"
            >
              <div className="flex items-start gap-4 flex-1">
                <img
                  src={topic.authorAvatar}
                  alt={topic.author}
                  referrerPolicy="no-referrer"
                  className="w-10 h-10 rounded-full object-cover border border-[#2d5f49] flex-shrink-0 mt-0.5"
                />
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-2 py-0.5 rounded-md bg-[#163124] text-[#85e3b3] text-[10px] font-semibold border border-[#25523d]">
                      {topic.category}
                    </span>
                    {topic.solved && (
                      <span className="px-2 py-0.5 rounded-md bg-[#18392b] text-[#34d399] text-[10px] font-bold flex items-center gap-1">
                        <CheckCircle className="w-3 h-3" />
                        Verified Answer
                      </span>
                    )}
                  </div>

                  <h4 className="text-sm sm:text-base font-bold text-[#f5f8f6] group-hover:text-[#d4af37] transition-colors">
                    {topic.title}
                  </h4>

                  <p className="text-xs text-[#9cb5a8] line-clamp-1">
                    {topic.preview}
                  </p>

                  <div className="text-[11px] text-[#6a8779] flex items-center gap-2 pt-1">
                    <span>Started by <strong className="text-[#a3bdae]">{topic.author}</strong></span>
                    <span>•</span>
                    <span>Active {topic.lastActive}</span>
                  </div>
                </div>
              </div>

              {/* Stats & Action */}
              <div className="flex items-center justify-between sm:justify-end gap-6 sm:flex-shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-[#1a382c]">
                <div className="text-center">
                  <div className="font-mono text-sm font-bold text-[#85e3b3]">{topic.responses}</div>
                  <div className="text-[10px] text-[#6a8779]">Replies</div>
                </div>
                <div className="text-center">
                  <div className="font-mono text-sm font-bold text-[#8fa89b]">{topic.views}</div>
                  <div className="text-[10px] text-[#6a8779]">Views</div>
                </div>
                <button
                  onClick={() => sereneAudio.playClickSound()}
                  className="p-2 rounded-xl bg-[#142820] group-hover:bg-[#1d3d2f] text-[#85e3b3] border border-[#244b3a] transition-colors"
                >
                  <ArrowUpRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Modal for creating a new discussion topic */}
        {showNewTopicModal && (
          <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-[#0e1e17] rounded-3xl border border-[#2c5f49] max-w-lg w-full p-6 shadow-2xl animate-in zoom-in-95 duration-200">
              <div className="flex items-center justify-between pb-4 border-b border-[#1b3b2e] mb-4">
                <h3 className="font-bold text-base text-[#f5f8f6] flex items-center gap-2">
                  <MessageSquare className="w-4 h-4 text-[#34d399]" />
                  <span>Start New Forum Discussion</span>
                </h3>
                <button
                  onClick={() => setShowNewTopicModal(false)}
                  className="text-xs text-[#8fa89b] hover:text-[#e8eee9]"
                >
                  ✕ Close
                </button>
              </div>

              <form onSubmit={handleCreateTopic} className="space-y-4">
                <div>
                  <label className="text-xs font-semibold text-[#8fa89b] block mb-1">
                    Discussion Category
                  </label>
                  <select
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value)}
                    className="w-full bg-[#091511] border border-[#1e3e30] rounded-xl px-3 py-2.5 text-xs text-[#e8eee9] focus:outline-none focus:border-[#34d399]"
                  >
                    {forumCategories.filter((c) => c !== 'All').map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-xs font-semibold text-[#8fa89b] block mb-1">
                    Question or Topic Title
                  </label>
                  <input
                    type="text"
                    required
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    placeholder="e.g. How to maintain focus (Khushu) in prayer while working busy hours?"
                    className="w-full bg-[#091511] border border-[#1e3e30] rounded-xl px-3 py-2.5 text-xs text-[#e8eee9] focus:outline-none focus:border-[#34d399]"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-[#8fa89b] block mb-1">
                    Context & Details
                  </label>
                  <textarea
                    rows={4}
                    value={newContent}
                    onChange={(e) => setNewContent(e.target.value)}
                    placeholder="Provide relevant details, book references, or your current thoughts..."
                    className="w-full bg-[#091511] border border-[#1e3e30] rounded-xl p-3 text-xs text-[#e8eee9] placeholder-[#5a7668] focus:outline-none focus:border-[#34d399] resize-none"
                  />
                </div>

                <div className="flex justify-end gap-2 pt-2 border-t border-[#1b3b2e]">
                  <button
                    type="button"
                    onClick={() => setShowNewTopicModal(false)}
                    className="px-4 py-2 rounded-xl text-xs font-medium text-[#8fa89b] hover:bg-[#152a20]"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 rounded-xl text-xs font-bold text-[#0b1411] bg-gradient-to-r from-[#edd382] to-[#d4af37] shadow-md shadow-[#d4af37]/30 hover:from-[#fce09b]"
                  >
                    Post Topic
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
