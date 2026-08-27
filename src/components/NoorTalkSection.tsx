import React, { useState } from 'react';
import { Sparkles, Heart, MessageCircle, Share2, Send, ShieldCheck, Tag, PlusCircle, CheckCircle2 } from 'lucide-react';
import { NOOR_TALK_POSTS } from '../data/islamicData';
import { NoorTalkPost } from '../types';
import { sereneAudio } from '../utils/audioPlayer';

export const NoorTalkSection: React.FC = () => {
  const [posts, setPosts] = useState<NoorTalkPost[]>(NOOR_TALK_POSTS);
  const [newPostContent, setNewPostContent] = useState<string>('');
  const [selectedTrait, setSelectedTrait] = useState<NoorTalkPost['trait']>('Gratitude');
  const [selectedTag, setSelectedTag] = useState<string>('#SpiritualHabits');
  const [authorName, setAuthorName] = useState<string>('You (Noor Member)');
  const [isPosting, setIsPosting] = useState<boolean>(false);
  const [activeCommentPostId, setActiveCommentPostId] = useState<string | null>(null);
  const [commentInput, setCommentInput] = useState<string>('');

  const traits: NoorTalkPost['trait'][] = [
    'Gratitude',
    'Patience',
    'Mindfulness',
    'Generosity',
    'Humility',
    'Sadaqah',
    'Duas',
    'Knowledge',
  ];

  const tagOptions = [
    '#SpiritualHabits',
    '#FajrSquad',
    '#GratitudeJournal',
    '#DuaRequest',
    '#QuranReflections',
    '#SabrChallenge',
    '#HalalLiving',
  ];

  const handleLikePost = (postId: string) => {
    sereneAudio.playClickSound();
    setPosts((prev) =>
      prev.map((p) => {
        if (p.id === postId) {
          const wasLiked = p.liked;
          return {
            ...p,
            liked: !wasLiked,
            likes: wasLiked ? p.likes - 1 : p.likes + 1,
          };
        }
        return p;
      })
    );
  };

  const handleCreatePost = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPostContent.trim()) return;

    setIsPosting(true);
    sereneAudio.playClickSound();

    setTimeout(() => {
      const newPost: NoorTalkPost = {
        id: `post-${Date.now()}`,
        author: {
          name: authorName.trim() || 'Noor Pilgrim',
          handle: `@${(authorName || 'user').toLowerCase().replace(/\s+/g, '')}`,
          avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80',
          verified: true,
          location: 'Live on Noor Talk',
        },
        content: newPostContent.trim(),
        tag: selectedTag,
        trait: selectedTrait,
        timestamp: 'Just now',
        likes: 1,
        liked: true,
        repliesCount: 0,
        sharesCount: 0,
        comments: [],
      };

      setPosts([newPost, ...posts]);
      setNewPostContent('');
      setIsPosting(false);
    }, 400);
  };

  const handleAddComment = (postId: string) => {
    if (!commentInput.trim()) return;
    sereneAudio.playClickSound();

    setPosts((prev) =>
      prev.map((p) => {
        if (p.id === postId) {
          const newComments = [
            ...(p.comments || []),
            {
              id: `c-${Date.now()}`,
              author: authorName || 'You',
              text: commentInput.trim(),
              time: 'Just now',
            },
          ];
          return {
            ...p,
            repliesCount: p.repliesCount + 1,
            comments: newComments,
          };
        }
        return p;
      })
    );
    setCommentInput('');
  };

  return (
    <section id="noor-talk" className="py-20 bg-[#0b1512] relative overflow-hidden border-t border-[#1a352a]">
      {/* Glow */}
      <div className="absolute top-10 left-1/3 w-80 h-80 bg-[#34d399]/10 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Header */}
        <div className="text-center max-w-2xl mx-auto mb-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#132b20] border border-[#234f3c] text-xs font-semibold text-[#85e3b3] mb-3">
            <Sparkles className="w-3.5 h-3.5 text-[#34d399]" />
            <span>NOOR TALK</span>
          </div>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#f5f8f6] tracking-tight mb-2">
            Islamic Traits & Daily Reflections
          </h2>
          <p className="text-xs sm:text-sm text-[#9cb5a8]">
            Share spiritual habits, dua requests, and uplifting Quranic reminders with the global Ummah.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left: Compose Post Card (5 cols) */}
          <div className="lg:col-span-5 bg-[#0e1e17] rounded-2xl border border-[#244c3b] p-5 sm:p-6 shadow-xl sticky top-24">
            <div className="flex items-center justify-between pb-4 border-b border-[#1b3b2e] mb-4">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-full bg-[#1e4836] border border-[#34d399]/40 flex items-center justify-center font-bold text-xs text-[#85e3b3]">
                  ✨
                </div>
                <span className="font-bold text-sm text-[#f5f8f6]">Post to Noor Talk</span>
              </div>
              <span className="text-[10px] text-[#85e3b3] font-mono px-2 py-0.5 rounded-full bg-[#18362a]">
                Global Ummah Feed
              </span>
            </div>

            <form onSubmit={handleCreatePost} className="space-y-4">
              <div>
                <label className="text-[11px] font-semibold text-[#8fa89b] block mb-1">
                  Your Display Name
                </label>
                <input
                  type="text"
                  value={authorName}
                  onChange={(e) => setAuthorName(e.target.value)}
                  placeholder="e.g. Brother Zayd, Sister Maryam"
                  className="w-full bg-[#091511] border border-[#1e3e30] rounded-xl px-3 py-2 text-xs text-[#e8eee9] focus:outline-none focus:border-[#34d399]"
                />
              </div>

              <div>
                <label className="text-[11px] font-semibold text-[#8fa89b] block mb-1">
                  Select Core Islamic Trait / Goal
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                  {traits.map((t) => (
                    <button
                      type="button"
                      key={t}
                      onClick={() => setSelectedTrait(t)}
                      className={`px-2 py-1.5 rounded-lg text-[11px] font-medium border transition-all ${
                        selectedTrait === t
                          ? 'bg-[#1e4836] border-[#34d399]/60 text-[#85e3b3] font-semibold'
                          : 'bg-[#091511] border-[#1d3b2e] text-[#8fa89b] hover:text-[#e8eee9]'
                      }`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-[11px] font-semibold text-[#8fa89b] block mb-1">
                  Tag Category
                </label>
                <select
                  value={selectedTag}
                  onChange={(e) => setSelectedTag(e.target.value)}
                  className="w-full bg-[#091511] border border-[#1e3e30] rounded-xl px-3 py-2 text-xs text-[#e8eee9] focus:outline-none focus:border-[#34d399]"
                >
                  {tagOptions.map((tag) => (
                    <option key={tag} value={tag}>
                      {tag}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-[11px] font-semibold text-[#8fa89b] block mb-1">
                  Your Reflection, Dua Request, or Daily Habit
                </label>
                <textarea
                  rows={4}
                  value={newPostContent}
                  onChange={(e) => setNewPostContent(e.target.value)}
                  placeholder="Share a heartfelt ayah reflection, ask for duas during a trial, or document your daily dhikr milestone..."
                  className="w-full bg-[#091511] border border-[#1e3e30] rounded-xl p-3 text-xs sm:text-sm text-[#e8eee9] placeholder-[#5a7668] focus:outline-none focus:border-[#34d399] resize-none"
                />
              </div>

              <button
                id="submit-noor-post-btn"
                type="submit"
                disabled={isPosting || !newPostContent.trim()}
                className={`w-full py-3 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-all ${
                  newPostContent.trim()
                    ? 'bg-gradient-to-r from-[#2e7d5e] to-[#1e5841] hover:from-[#38916d] hover:to-[#24664c] text-[#f5f8f6] shadow-md shadow-[#2e7d5e]/30'
                    : 'bg-[#152820] text-[#5b786a] cursor-not-allowed'
                }`}
              >
                <Send className="w-3.5 h-3.5" />
                <span>{isPosting ? 'Publishing with Noor...' : 'Publish to Noor Talk'}</span>
              </button>
            </form>
          </div>

          {/* Right: Live Posts Stream (7 cols) */}
          <div className="lg:col-span-7 space-y-4">
            {posts.map((post) => {
              const isCommentOpen = activeCommentPostId === post.id;

              return (
                <div
                  key={post.id}
                  id={`noor-post-${post.id}`}
                  className="p-5 sm:p-6 rounded-2xl bg-[#0e1d17] border border-[#224738] hover:border-[#2f634c] transition-all shadow-md"
                >
                  {/* Post Author Header */}
                  <div className="flex items-start justify-between gap-3 mb-3">
                    <div className="flex items-center gap-3">
                      <img
                        src={post.author.avatar}
                        alt={post.author.name}
                        referrerPolicy="no-referrer"
                        className="w-10 h-10 rounded-full object-cover border border-[#2d5f49]"
                      />
                      <div>
                        <div className="flex items-center gap-1.5">
                          <span className="font-bold text-xs sm:text-sm text-[#f5f8f6]">
                            {post.author.name}
                          </span>
                          {post.author.verified && (
                            <ShieldCheck className="w-3.5 h-3.5 text-[#34d399]" />
                          )}
                        </div>
                        <div className="flex items-center gap-2 text-[11px] text-[#8fa89b]">
                          <span>{post.author.handle}</span>
                          <span>•</span>
                          <span>{post.timestamp}</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-col items-end gap-1">
                      <span className="px-2.5 py-0.5 rounded-full bg-[#18362a] text-[#85e3b3] text-[10px] font-bold border border-[#27533f]">
                        {post.trait}
                      </span>
                      <span className="text-[10px] text-[#dfb15b] font-mono">{post.tag}</span>
                    </div>
                  </div>

                  {/* Post Content */}
                  <p className="text-xs sm:text-sm text-[#d8e8de] leading-relaxed mb-3 select-text">
                    {post.content}
                  </p>

                  {post.arabicSnippet && (
                    <div className="p-3 rounded-xl bg-[#091511] border border-[#1b3b2d] text-right mb-3">
                      <p className="font-arabic text-lg text-[#dfb15b] leading-loose dir-rtl">
                        {post.arabicSnippet}
                      </p>
                    </div>
                  )}

                  {/* Interaction Buttons */}
                  <div className="pt-3 border-t border-[#18362a] flex items-center justify-between text-xs text-[#8fa89b]">
                    <button
                      onClick={() => handleLikePost(post.id)}
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-all ${
                        post.liked
                          ? 'bg-[#1b4332] text-[#34d399] font-bold'
                          : 'hover:bg-[#152a20] hover:text-[#e8eee9]'
                      }`}
                    >
                      <Heart className={`w-4 h-4 ${post.liked ? 'fill-current text-[#34d399]' : ''}`} />
                      <span>{post.likes}</span>
                    </button>

                    <button
                      onClick={() => setActiveCommentPostId(isCommentOpen ? null : post.id)}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg hover:bg-[#152a20] hover:text-[#e8eee9] transition-all"
                    >
                      <MessageCircle className="w-4 h-4" />
                      <span>{post.repliesCount} Reflections</span>
                    </button>

                    <button
                      onClick={() => sereneAudio.playClickSound()}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg hover:bg-[#152a20] hover:text-[#e8eee9] transition-all"
                    >
                      <Share2 className="w-4 h-4" />
                      <span>Share</span>
                    </button>
                  </div>

                  {/* Comments Thread Drawer */}
                  {isCommentOpen && (
                    <div className="mt-4 pt-4 border-t border-[#18362a] space-y-3 animate-in fade-in duration-200">
                      {post.comments && post.comments.length > 0 && (
                        <div className="space-y-2">
                          {post.comments.map((c) => (
                            <div key={c.id} className="p-2.5 rounded-xl bg-[#091511] border border-[#1b382c] text-xs">
                              <div className="flex items-center justify-between text-[11px] mb-1">
                                <span className="font-bold text-[#85e3b3]">{c.author}</span>
                                <span className="text-[#6a8779]">{c.time}</span>
                              </div>
                              <p className="text-[#c4d6cb]">{c.text}</p>
                            </div>
                          ))}
                        </div>
                      )}

                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={commentInput}
                          onChange={(e) => setCommentInput(e.target.value)}
                          onKeyDown={(e) => e.key === 'Enter' && handleAddComment(post.id)}
                          placeholder="Write a supportive reflection..."
                          className="flex-1 bg-[#091511] border border-[#1e3e30] rounded-xl px-3 py-2 text-xs text-[#e8eee9] focus:outline-none focus:border-[#34d399]"
                        />
                        <button
                          onClick={() => handleAddComment(post.id)}
                          className="px-3 py-2 rounded-xl bg-[#1e4836] hover:bg-[#285d46] text-xs font-semibold text-[#85e3b3] transition-colors"
                        >
                          Send
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
